class ApplicationController < ActionController::API
  include ActionController::Cookies

  FRIENDLY_INTERNAL_ERROR_MESSAGE = "しばらくしてから再試行してください。"

  rescue_from StandardError, with: :render_friendly_internal_error

  private

  def current_user
    @current_user ||= User.find_by(id: session[:user_id])
  end

  def current_user_tasks
    current_user.tasks
  end

  def current_user_projects
    current_user.projects
  end

  def authenticate_user!
    unless current_user
      render json: { error: "Unauthorized" }, status: :unauthorized
      return
    end

    return if current_user.confirmed?

    render json: { error: "Email not confirmed" }, status: :forbidden
  end

  def render_friendly_internal_error(exception)
    mapped = ActionDispatch::ExceptionWrapper.rescue_responses[exception.class.name]
    raise exception if mapped && mapped != :internal_server_error
    raise exception if Rails.application.config.consider_all_requests_local

    Rails.logger.error(
      "[friendly_internal_error] #{exception.class}: #{exception.message}\n" \
      "#{Array(exception.backtrace).first(20).join("\n")}",
    )
    render json: { error: FRIENDLY_INTERNAL_ERROR_MESSAGE }, status: :internal_server_error
  end
end
