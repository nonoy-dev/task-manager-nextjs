module Api
  class UsersController < ApplicationController
    before_action :authenticate_user!, only: %i[update destroy]

    def create
      user = User.new(user_params)

      if user.save
        log_confirmation_url(user)
        render json: { id: user.id, email: user.email }, status: :created
      else
        render json: { errors: user.errors }, status: :unprocessable_content
      end
    end

    def update
      unless current_user.authenticate(params.require(:current_password))
        render json: { errors: { current_password: ["is invalid"] } },
               status: :unprocessable_content
        return
      end

      if current_user.change_email!(params.require(:email))
        confirmation_required = !current_user.confirmed?
        log_confirmation_url(current_user) if confirmation_required
        payload = {
          id: current_user.id,
          email: current_user.email,
          confirmation_required: confirmation_required,
        }
        if confirmation_required
          reset_session
          request.session_options[:skip] = true
          cookies.delete("_backend_session")
        end
        render json: payload, status: :ok
      else
        render json: { errors: current_user.errors }, status: :unprocessable_content
      end
    end

    def destroy
      unless current_user.authenticate(params.require(:current_password))
        render json: { errors: { current_password: ["is invalid"] } },
               status: :unprocessable_content
        return
      end

      current_user.destroy!
      reset_session
      request.session_options[:skip] = true
      cookies.delete("_backend_session")
      head :no_content
    end

    private

    def user_params
      params.require(:user).permit(:email, :password)
    end

    def log_confirmation_url(user)
      origin = ENV.fetch("FRONTEND_ORIGIN", "http://localhost:3001")
      url = "#{origin}/confirm-email?token=#{user.confirmation_token}"
      Rails.logger.info("[email_confirmation] #{url}")
    end
  end
end
