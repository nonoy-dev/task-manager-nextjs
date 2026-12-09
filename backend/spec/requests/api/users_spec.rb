# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::Users", type: :request do
  describe "POST /api/users" do
    it "creates an unconfirmed user without a session when params are valid" do
      expect {
        post api_users_path,
             params: { user: { email: "new@example.com", password: "password1" } },
             as: :json
      }.to change(User, :count).by(1)

      user = User.find_by!(email: "new@example.com")
      expect(response).to have_http_status(:created)
      expect(response.parsed_body).to eq(
        "id" => user.id,
        "email" => user.email,
      )
      expect(session[:user_id]).to be_nil
      expect(user).not_to be_confirmed
      expect(user.confirmation_token).to be_present
    end

    it "logs a confirmation URL after signup" do
      allow(Rails.logger).to receive(:info)

      post api_users_path,
           params: { user: { email: "new@example.com", password: "password1" } },
           as: :json

      user = User.find_by!(email: "new@example.com")
      expect(Rails.logger).to have_received(:info).with(
        "[email_confirmation] http://localhost:3001/confirm-email?token=#{user.confirmation_token}",
      )
    end

    it "normalizes email before saving" do
      post api_users_path,
           params: { user: { email: "  New@Example.COM  ", password: "password1" } },
           as: :json

      expect(response).to have_http_status(:created)
      expect(response.parsed_body["email"]).to eq("new@example.com")
      expect(User.find_by!(email: "new@example.com")).to be_present
    end

    it "returns validation errors when email is blank" do
      expect {
        post api_users_path,
             params: { user: { email: "", password: "password1" } },
             as: :json
      }.not_to change(User, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to include("email")
      expect(session[:user_id]).to be_nil
    end

    it "returns validation errors when email is already taken" do
      create(:user, email: "taken@example.com")

      expect {
        post api_users_path,
             params: { user: { email: "taken@example.com", password: "password1" } },
             as: :json
      }.not_to change(User, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to include("email")
      expect(session[:user_id]).to be_nil
    end

    it "returns validation errors when password is blank" do
      expect {
        post api_users_path,
             params: { user: { email: "new@example.com", password: "" } },
             as: :json
      }.not_to change(User, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to include("password")
      expect(session[:user_id]).to be_nil
    end

    it "returns validation errors when email format is invalid" do
      expect {
        post api_users_path,
             params: { user: { email: "not-an-email", password: "password1" } },
             as: :json
      }.not_to change(User, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to include("email")
      expect(session[:user_id]).to be_nil
    end

    it "returns validation errors when password is too short" do
      expect {
        post api_users_path,
             params: { user: { email: "new@example.com", password: "short" } },
             as: :json
      }.not_to change(User, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to include("password")
      expect(session[:user_id]).to be_nil
    end

    it "returns validation errors when password lacks a digit" do
      expect {
        post api_users_path,
             params: { user: { email: "new@example.com", password: "password" } },
             as: :json
      }.not_to change(User, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to include("password")
      expect(session[:user_id]).to be_nil
    end
  end
end
