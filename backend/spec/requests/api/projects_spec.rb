# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::Projects", type: :request do
  let!(:user) do
    create(:user, email: "projects-spec@example.com")
  end

  def login_as(user)
    post api_session_path,
         params: { email: user.email, password: "password1" },
         as: :json
  end

  describe "when not authenticated" do
    it "returns 401 for GET /api/projects" do
      get api_projects_path

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Unauthorized")
    end

    it "returns 401 for POST /api/projects" do
      post api_projects_path,
           params: { project: { name: "Nope" } },
           as: :json

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Unauthorized")
    end

    it "returns 401 for PATCH /api/projects/:id" do
      project = create(:project, user: user, name: "Work")

      patch api_project_path(project),
            params: { project: { name: "Nope" } },
            as: :json

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Unauthorized")
    end

    it "returns 401 for DELETE /api/projects/:id" do
      project = create(:project, user: user, name: "Work")

      delete api_project_path(project)

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Unauthorized")
    end
  end

  describe "when authenticated" do
    before { login_as(user) }

    describe "GET /api/projects" do
      it "returns only the current user's projects ordered by name" do
        other = create(:user, email: "projects-other@example.com")
        create(:project, user: user, name: "Beta")
        create(:project, user: user, name: "Alpha")
        create(:project, user: other, name: "Other")

        get api_projects_path

        expect(response).to have_http_status(:ok)
        names = response.parsed_body.map { |project| project["name"] }
        expect(names).to eq(%w[Alpha Beta])
      end

      it "returns an empty array when the user has no projects" do
        get api_projects_path

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq([])
      end

      it "includes description and open_tasks_count for each project" do
        alpha = create(:project, user: user, name: "Alpha", description: "Main work")
        create(:task, user: user, project: alpha, status: :todo)
        create(:task, user: user, project: alpha, status: :in_progress)
        create(:task, user: user, project: alpha, status: :done)
        create(:project, user: user, name: "Beta", description: nil)

        get api_projects_path

        expect(response).to have_http_status(:ok)
        body = response.parsed_body
        expect(body).to contain_exactly(
          a_hash_including(
            "name" => "Alpha",
            "description" => "Main work",
            "open_tasks_count" => 2,
          ),
          a_hash_including(
            "name" => "Beta",
            "description" => nil,
            "open_tasks_count" => 0,
          ),
        )
      end

      describe "list caching" do
        around do |example|
          previous_cache = Rails.cache
          Rails.cache = ActiveSupport::Cache::MemoryStore.new
          example.run
        ensure
          Rails.cache = previous_cache
        end

        it "serves the cached project list until it is invalidated" do
          create(:project, user: user, name: "Alpha")

          get api_projects_path
          expect(response).to have_http_status(:ok)
          expect(response.parsed_body.map { |project| project["name"] }).to eq(%w[Alpha])

          user.projects.find_by!(name: "Alpha").update_columns(name: "Zed")

          get api_projects_path
          expect(response.parsed_body.map { |project| project["name"] }).to eq(%w[Alpha])
        end

        it "recomputes open_tasks_count even when the project list is cached" do
          alpha = create(:project, user: user, name: "Alpha")

          get api_projects_path
          expect(response.parsed_body.first["open_tasks_count"]).to eq(0)

          create(:task, user: user, project: alpha, status: :todo)

          get api_projects_path
          expect(response.parsed_body.first["open_tasks_count"]).to eq(1)
        end

        it "invalidates the cache after create" do
          get api_projects_path
          expect(response.parsed_body).to eq([])

          post api_projects_path,
               params: { project: { name: "Work" } },
               as: :json
          expect(response).to have_http_status(:created)

          get api_projects_path
          expect(response.parsed_body.map { |project| project["name"] }).to eq(%w[Work])
        end

        it "invalidates the cache after update" do
          project = create(:project, user: user, name: "Old")

          get api_projects_path
          expect(response.parsed_body.map { |project| project["name"] }).to eq(%w[Old])

          patch api_project_path(project),
                params: { project: { name: "New" } },
                as: :json
          expect(response).to have_http_status(:ok)

          get api_projects_path
          expect(response.parsed_body.map { |project| project["name"] }).to eq(%w[New])
        end

        it "invalidates the cache after destroy" do
          project = create(:project, user: user, name: "Temp")

          get api_projects_path
          expect(response.parsed_body.map { |project| project["name"] }).to eq(%w[Temp])

          delete api_project_path(project)
          expect(response).to have_http_status(:no_content)

          get api_projects_path
          expect(response.parsed_body).to eq([])
        end

        it "does not reuse another user's cached project list" do
          create(:project, user: user, name: "Mine")
          get api_projects_path
          expect(response.parsed_body.map { |project| project["name"] }).to eq(%w[Mine])

          other = create(:user, email: "projects-cache-other@example.com")
          create(:project, user: other, name: "Theirs")
          login_as(other)

          get api_projects_path
          expect(response.parsed_body.map { |project| project["name"] }).to eq(%w[Theirs])
        end
      end
    end

    describe "POST /api/projects" do
      it "creates a project for the current user" do
        expect {
          post api_projects_path,
               params: { project: { name: "Work", description: "Day job" } },
               as: :json
        }.to change(user.projects, :count).by(1)

        expect(response).to have_http_status(:created)
        body = response.parsed_body
        expect(body["name"]).to eq("Work")
        expect(body["description"]).to eq("Day job")
        expect(body["user_id"]).to eq(user.id)
        expect(body["open_tasks_count"]).to eq(0)
      end

      it "returns 422 when name is blank" do
        post api_projects_path,
             params: { project: { name: "" } },
             as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["errors"]).to have_key("name")
      end

      it "returns 422 when name exceeds 50 characters" do
        post api_projects_path,
             params: { project: { name: "a" * 51 } },
             as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["errors"]).to have_key("name")
      end

      it "returns 422 when description exceeds 300 characters" do
        post api_projects_path,
             params: { project: { name: "Work", description: "a" * 301 } },
             as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["errors"]).to have_key("description")
      end
    end

    describe "PATCH /api/projects/:id" do
      it "updates name and description" do
        project = create(:project, user: user, name: "Old", description: "Before")

        patch api_project_path(project),
              params: { project: { name: "New", description: "After" } },
              as: :json

        expect(response).to have_http_status(:ok)
        body = response.parsed_body
        expect(body["name"]).to eq("New")
        expect(body["description"]).to eq("After")
        expect(project.reload.name).to eq("New")
        expect(project.description).to eq("After")
      end

      it "returns not found when the project belongs to another user" do
        other = create(:user, email: "projects-patch-other@example.com")
        project = create(:project, user: other, name: "Other")

        patch api_project_path(project),
              params: { project: { name: "Stolen" } },
              as: :json

        expect(response).to have_http_status(:not_found)
        expect(project.reload.name).to eq("Other")
      end

      it "returns 422 when update is invalid" do
        project = create(:project, user: user, name: "Keep")

        patch api_project_path(project),
              params: { project: { name: "" } },
              as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["errors"]).to have_key("name")
        expect(project.reload.name).to eq("Keep")
      end
    end

    describe "DELETE /api/projects/:id" do
      it "deletes a project that has no tasks" do
        project = create(:project, user: user, name: "Empty")

        expect {
          delete api_project_path(project)
        }.to change(user.projects, :count).by(-1)

        expect(response).to have_http_status(:no_content)
        expect(Project.exists?(project.id)).to be(false)
      end

      it "returns 422 when the project still has tasks" do
        project = create(:project, user: user, name: "Busy")
        create(:task, user: user, project: project, status: :todo)

        expect {
          delete api_project_path(project)
        }.not_to change(user.projects, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["error"]).to eq(
          "タスクのプロジェクトを外してから削除してください",
        )
        expect(project.reload).to be_present
        expect(project.tasks.count).to eq(1)
      end

      it "returns not found when the project belongs to another user" do
        other = create(:user, email: "projects-delete-other@example.com")
        project = create(:project, user: other, name: "Other")

        delete api_project_path(project)

        expect(response).to have_http_status(:not_found)
        expect(Project.exists?(project.id)).to be(true)
      end
    end
  end
end
