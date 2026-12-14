module Api
  class PasswordResetsController < ApplicationController
    def create
      email = params.require(:email).to_s
      user = User.find_by(email: User.normalize_value_for(:email, email))

      if user
        user.issue_password_reset_token!
        log_password_reset_url(user)
      end

      render json: { ok: true }, status: :ok
    end

    def update
      user = User.find_by(reset_password_token: params.require(:token))

      if user.nil? || user.password_reset_token_expired?
        render json: { error: "Invalid reset token" }, status: :unprocessable_content
        return
      end

      if user.reset_password!(params.require(:password))
        reset_session
        session[:user_id] = user.id
        render json: { id: user.id, email: user.email }, status: :ok
      else
        render json: { errors: user.errors }, status: :unprocessable_content
      end
    end

    private

    def log_password_reset_url(user)
      origin = ENV.fetch("FRONTEND_ORIGIN", "http://localhost:3001")
      url = "#{origin}/reset-password?token=#{user.reset_password_token}"
      Rails.logger.info("[password_reset] #{url}")
    end
  end
end
