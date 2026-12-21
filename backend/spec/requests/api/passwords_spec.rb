# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::Passwords", type: :request do
  let!(:user) { create(:user, email: "change@example.com", password: "password1") }

  def login_as(user)
    post api_session_path,
         params: { email: user.email, password: "password1" },
         as: :json
  end

  describe "PATCH /api/password" do
    it "returns 401 when not authenticated" do
      patch api_password_path,
            params: { current_password: "password1", password: "password2" },
            as: :json

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Unauthorized")
    end

    context "when authenticated" do
      before { login_as(user) }

      it "updates the password when the current password is valid" do
        patch api_password_path,
              params: { current_password: "password1", password: "password2" },
              as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to eq(
          "id" => user.id,
          "email" => user.email,
        )

        user.reload
        expect(user.authenticate("password2")).to eq(user)
        expect(user.authenticate("password1")).to be_falsey
      end

      it "clears outstanding password reset tokens" do
        user.update!(
          reset_password_token: "pending-token",
          reset_password_sent_at: Time.current,
        )

        patch api_password_path,
              params: { current_password: "password1", password: "password2" },
              as: :json

        expect(response).to have_http_status(:ok)
        user.reload
        expect(user.reset_password_token).to be_nil
        expect(user.reset_password_sent_at).to be_nil
      end

      it "returns an error when the current password is invalid" do
        patch api_password_path,
              params: { current_password: "wrong-pass", password: "password2" },
              as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["errors"]).to include("current_password")
        expect(user.reload.authenticate("password1")).to eq(user)
      end

      it "returns validation errors when the new password is too short" do
        patch api_password_path,
              params: { current_password: "password1", password: "short1" },
              as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["errors"]).to include("password")
        expect(user.reload.authenticate("password1")).to eq(user)
      end
    end
  end
end
