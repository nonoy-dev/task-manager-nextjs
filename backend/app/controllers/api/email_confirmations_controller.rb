module Api
  class EmailConfirmationsController < ApplicationController
    def create
      user = User.find_by(confirmation_token: params.require(:token))

      if user.nil?
        render json: { error: "Invalid confirmation token" }, status: :unprocessable_content
        return
      end

      user.confirm!
      reset_session
      session[:user_id] = user.id
      render json: { id: user.id, email: user.email }, status: :ok
    end
  end
end
