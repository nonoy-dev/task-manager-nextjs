# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::User destroy", type: :request do
  let!(:user) { create(:user, email: "delete@example.com", password: "password1") }

  def login_as(target)
    post api_session_path,
         params: { email: target.email, password: "password1" },
         as: :json
  end

  describe "DELETE /api/user" do
    it "returns 401 when not authenticated" do
      delete api_user_path,
             params: { current_password: "password1" },
             as: :json

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Unauthorized")
    end

    context "when authenticated" do
      before { login_as(user) }

      it "deletes the user, clears the session, and cascades owned data" do
        project = create(:project, user: user)
        task = create(:task, user: user, project: project)

        expect {
          delete api_user_path,
                 params: { current_password: "password1" },
                 as: :json
        }.to change(User, :count).by(-1)
          .and change(Project, :count).by(-1)
          .and change(Task, :count).by(-1)

        expect(response).to have_http_status(:no_content)
        expect(session[:user_id]).to be_nil
        expect(User.exists?(user.id)).to be(false)
        expect(Project.exists?(project.id)).to be(false)
        expect(Task.exists?(task.id)).to be(false)
      end

      it "returns an error when the current password is invalid" do
        expect {
          delete api_user_path,
                 params: { current_password: "wrong-pass" },
                 as: :json
        }.not_to change(User, :count)

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["errors"]).to include("current_password")
        expect(session[:user_id]).to eq(user.id)
      end
    end
  end
end
