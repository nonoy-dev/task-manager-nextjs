# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::PasswordResets", type: :request do
  describe "POST /api/password_reset" do
    it "issues a reset token and logs a reset URL when the email exists" do
      user = create(:user, email: "reset@example.com")
      allow(Rails.logger).to receive(:info)

      post api_password_reset_path,
           params: { email: "reset@example.com" },
           as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to eq("ok" => true)

      user.reload
      expect(user.reset_password_token).to be_present
      expect(user.reset_password_sent_at).to be_present
      expect(Rails.logger).to have_received(:info).with(
        "[password_reset] http://localhost:3001/reset-password?token=#{user.reset_password_token}",
      )
    end

    it "returns the same success response when the email is unknown" do
      allow(Rails.logger).to receive(:info)

      post api_password_reset_path,
           params: { email: "missing@example.com" },
           as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to eq("ok" => true)
      expect(Rails.logger).not_to have_received(:info).with(
        a_string_matching(/\A\[password_reset\]/),
      )
    end

    it "normalizes email before lookup" do
      user = create(:user, email: "reset@example.com")

      post api_password_reset_path,
           params: { email: "  Reset@Example.COM  " },
           as: :json

      expect(response).to have_http_status(:ok)
      expect(user.reload.reset_password_token).to be_present
    end
  end

  describe "PATCH /api/password_reset" do
    it "updates the password, clears the token, and does not create a session" do
      user = create(
        :user,
        email: "reset@example.com",
        password: "password1",
        reset_password_token: "reset-token",
        reset_password_sent_at: Time.current,
      )

      patch api_password_reset_path,
            params: { token: "reset-token", password: "password2" },
            as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to eq("ok" => true)
      expect(session[:user_id]).to be_nil

      user.reload
      expect(user.authenticate("password2")).to eq(user)
      expect(user.reset_password_token).to be_nil
      expect(user.reset_password_sent_at).to be_nil
    end

    it "confirms an unconfirmed user when the reset succeeds" do
      user = create(
        :user,
        :unconfirmed,
        email: "pending-reset@example.com",
        password: "password1",
        reset_password_token: "reset-token",
        reset_password_sent_at: Time.current,
      )

      patch api_password_reset_path,
            params: { token: "reset-token", password: "password2" },
            as: :json

      expect(response).to have_http_status(:ok)
      expect(session[:user_id]).to be_nil

      user.reload
      expect(user).to be_confirmed
      expect(user.confirmation_token).to be_nil
      expect(user.authenticate("password2")).to eq(user)
    end

    it "returns an error when the token is invalid" do
      patch api_password_reset_path,
            params: { token: "missing-token", password: "password2" },
            as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["error"]).to eq("Invalid reset token")
      expect(session[:user_id]).to be_nil
    end

    it "returns an error when the token is expired" do
      create(
        :user,
        reset_password_token: "expired-token",
        reset_password_sent_at: 3.hours.ago,
      )

      patch api_password_reset_path,
            params: { token: "expired-token", password: "password2" },
            as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["error"]).to eq("Invalid reset token")
      expect(session[:user_id]).to be_nil
    end

    it "returns validation errors when the password is too short" do
      create(
        :user,
        reset_password_token: "reset-token",
        reset_password_sent_at: Time.current,
      )

      patch api_password_reset_path,
            params: { token: "reset-token", password: "short1" },
            as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to include("password")
      expect(session[:user_id]).to be_nil
    end
  end
end
