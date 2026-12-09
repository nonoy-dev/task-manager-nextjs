# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::EmailConfirmations", type: :request do
  describe "POST /api/email_confirmation" do
    it "confirms the user and creates a session when the token is valid" do
      user = create(:user, :unconfirmed, email: "pending@example.com")
      token = user.confirmation_token

      post api_email_confirmation_path,
           params: { token: token },
           as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to eq(
        "id" => user.id,
        "email" => user.email,
      )
      expect(session[:user_id]).to eq(user.id)

      user.reload
      expect(user).to be_confirmed
      expect(user.confirmation_token).to be_nil
    end

    it "returns an error when the token is invalid" do
      post api_email_confirmation_path,
           params: { token: "missing-token" },
           as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["error"]).to eq("Invalid confirmation token")
      expect(session[:user_id]).to be_nil
    end
  end
end
