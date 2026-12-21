# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::Sessions", type: :request do
  let!(:user) do
    create(:user, email: "session-spec@example.com")
  end

  describe "POST /api/session" do
    it "creates a session when credentials are valid" do
      post api_session_path,
           params: { email: user.email, password: "password1" },
           as: :json

      expect(response).to have_http_status(:created)
      expect(response.parsed_body).to eq(
        "id" => user.id,
        "email" => user.email,
      )
      expect(session[:user_id]).to eq(user.id)
    end

    it "returns unauthorized when credentials are invalid" do
      post api_session_path,
           params: { email: user.email, password: "wrong" },
           as: :json

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Invalid email or password")
      expect(session[:user_id]).to be_nil
    end

    it "returns forbidden when the email is not confirmed" do
      unconfirmed = create(:user, :unconfirmed, email: "pending@example.com")

      post api_session_path,
           params: { email: unconfirmed.email, password: "password1" },
           as: :json

      expect(response).to have_http_status(:forbidden)
      expect(response.parsed_body["error"]).to eq("Email not confirmed")
      expect(session[:user_id]).to be_nil
    end
  end

  describe "GET /api/session" do
    it "returns the current user when a session exists" do
      post api_session_path,
           params: { email: user.email, password: "password1" },
           as: :json

      get api_session_path, as: :json

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to eq(
        "id" => user.id,
        "email" => user.email,
      )
    end

    it "returns unauthorized when no session exists" do
      get api_session_path, as: :json

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Unauthorized")
    end

    it "returns forbidden when the session user is unconfirmed" do
      post api_session_path,
           params: { email: user.email, password: "password1" },
           as: :json
      user.update_columns(confirmed_at: nil)

      get api_session_path, as: :json

      expect(response).to have_http_status(:forbidden)
      expect(response.parsed_body["error"]).to eq("Email not confirmed")
    ensure
      user.update_columns(confirmed_at: Time.current)
    end
  end

  describe "DELETE /api/session" do
    it "clears the session" do
      post api_session_path,
           params: { email: user.email, password: "password1" },
           as: :json

      delete api_session_path, as: :json

      expect(response).to have_http_status(:no_content)
      expect(session[:user_id]).to be_nil
    end

    it "removes the session cookie so cookie-presence checks treat the user as logged out" do
      post api_session_path,
           params: { email: user.email, password: "password1" },
           as: :json
      expect(response.cookies["_backend_session"]).to be_present

      delete api_session_path, as: :json

      expect(response).to have_http_status(:no_content)
      expect(response.cookies["_backend_session"]).to be_blank
      get api_session_path, as: :json
      expect(response).to have_http_status(:unauthorized)
    end
  end
end
