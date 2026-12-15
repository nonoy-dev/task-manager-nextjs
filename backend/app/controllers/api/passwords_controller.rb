module Api
  class PasswordsController < ApplicationController
    before_action :authenticate_user!

    def update
      if current_user.change_password!(
        current_password: params.require(:current_password),
        new_password: params.require(:password),
      )
        render json: { id: current_user.id, email: current_user.email }, status: :ok
      else
        render json: { errors: current_user.errors }, status: :unprocessable_content
      end
    end
  end
end
