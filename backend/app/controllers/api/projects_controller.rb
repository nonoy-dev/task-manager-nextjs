module Api
  class ProjectsController < ApplicationController
    before_action :authenticate_user!
    before_action :set_project, only: %i[update destroy]

    PROJECT_HAS_TASKS_MESSAGE = "タスクのプロジェクトを外してから削除してください"

    def index
      project_rows = cached_project_rows
      open_counts = open_task_counts_by_project_id(project_rows.map { |row| row["id"] })

      render json: project_rows.map { |row|
        row.merge("open_tasks_count" => open_counts.fetch(row["id"], 0))
      }
    end

    def create
      project = current_user_projects.build(project_params)

      if project.save
        invalidate_projects_list_cache
        render json: project_json(project, 0), status: :created
      else
        render json: { errors: project.errors }, status: :unprocessable_content
      end
    end

    def update
      if @project.update(project_params)
        invalidate_projects_list_cache
        render json: project_json(@project)
      else
        render json: { errors: @project.errors }, status: :unprocessable_content
      end
    end

    def destroy
      if @project.destroy
        invalidate_projects_list_cache
        head :no_content
      else
        render json: { error: PROJECT_HAS_TASKS_MESSAGE }, status: :unprocessable_content
      end
    end

    private

    def set_project
      @project = current_user_projects.find(params[:id])
    rescue ActiveRecord::RecordNotFound
      render json: { error: "Project not found" }, status: :not_found
    end

    def project_params
      params.require(:project).permit(:name, :description)
    end

    def project_json(project, open_tasks_count = project.open_tasks_count)
      project.as_json.merge("open_tasks_count" => open_tasks_count)
    end

    def cached_project_rows
      Rails.cache.fetch(projects_list_cache_key) do
        current_user_projects.order(:name, :id).map(&:as_json)
      end
    end

    def invalidate_projects_list_cache
      Rails.cache.delete(projects_list_cache_key)
    end

    def projects_list_cache_key
      [ "projects", "user", current_user.id, "list" ]
    end

    def open_task_counts_by_project_id(project_ids)
      return {} if project_ids.empty?

      Task.where(project_id: project_ids, status: %i[todo in_progress])
        .group(:project_id)
        .count
    end
  end
end
