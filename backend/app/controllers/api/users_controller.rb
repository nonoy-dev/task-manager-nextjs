module Api
  class UsersController < ApplicationController
    def create
      user = User.new(user_params)

      if user.save
        reset_session
        session[:user_id] = user.id
        render json: { id: user.id, email: user.email }, status: :created
      else
        render json: { errors: user.errors }, status: :unprocessable_content
      end
    end

    private

    def user_params
      params.require(:user).permit(:email, :password)
    end
  end
end
