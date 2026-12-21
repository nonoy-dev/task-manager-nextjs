# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::User", type: :request do
  let!(:user) { create(:user, email: "account@example.com", password: "password1") }

  def login_as(target)
    post api_session_path,
         params: { email: target.email, password: "password1" },
         as: :json
  end

  describe "PATCH /api/user" do
    it "returns 401 when not authenticated" do
      patch api_user_path,
            params: {
              email: "new@example.com",
              current_password: "password1",
            },
            as: :json

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Unauthorized")
    end

    context "when authenticated" do
      before { login_as(user) }

      it "updates the email, requires confirmation, and logs a confirmation URL" do
        allow(Rails.logger).to receive(:info)

        patch api_user_path,
              params: {
                email: "new@example.com",
                current_password: "password1",
              },
              as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to include(
          "id" => user.id,
          "email" => "new@example.com",
          "confirmation_required" => true,
        )

        user.reload
        expect(user.email).to eq("new@example.com")
        expect(user).not_to be_confirmed
        expect(user.confirmation_token).to be_present
        expect(session[:user_id]).to be_nil
        expect(Rails.logger).to have_received(:info).with(
          "[email_confirmation] http://localhost:3001/confirm-email?token=#{user.confirmation_token}",
        )
      end

      it "clears the session cookie when the email changes" do
        patch api_user_path,
              params: {
                email: "new@example.com",
                current_password: "password1",
              },
              as: :json

        expect(response).to have_http_status(:ok)
        expect(response.cookies["_backend_session"]).to be_blank

        get api_session_path, as: :json
        expect(response).to have_http_status(:unauthorized)
      end

      it "normalizes email before saving" do
        patch api_user_path,
              params: {
                email: "  New@Example.COM  ",
                current_password: "password1",
              },
              as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["email"]).to eq("new@example.com")
        expect(user.reload.email).to eq("new@example.com")
      end

      it "keeps the user confirmed when the email is unchanged" do
        patch api_user_path,
              params: {
                email: "account@example.com",
                current_password: "password1",
              },
              as: :json

        expect(response).to have_http_status(:ok)
        expect(response.parsed_body).to include(
          "email" => "account@example.com",
          "confirmation_required" => false,
        )
        expect(user.reload).to be_confirmed
        expect(session[:user_id]).to eq(user.id)
      end

      it "returns an error when the current password is invalid" do
        patch api_user_path,
              params: {
                email: "new@example.com",
                current_password: "wrong-pass",
              },
              as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["errors"]).to include("current_password")
        expect(user.reload.email).to eq("account@example.com")
      end

      it "returns validation errors when the email is taken" do
        create(:user, email: "taken@example.com")

        patch api_user_path,
              params: {
                email: "taken@example.com",
                current_password: "password1",
              },
              as: :json

        expect(response).to have_http_status(:unprocessable_content)
        expect(response.parsed_body["errors"]).to include("email")
        expect(user.reload.email).to eq("account@example.com")
      end
    end
  end
end
