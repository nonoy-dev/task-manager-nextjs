# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Auth rate limits", type: :request do
  before do
    Rack::Attack.enabled = true
    Rack::Attack.cache.store.clear
  end

  after do
    Rack::Attack.enabled = false
  end

  describe "POST /api/session" do
    it "returns 429 after too many login attempts from the same IP" do
      10.times do
        post api_session_path,
             params: { email: "missing@example.com", password: "password1" },
             as: :json
        expect(response).not_to have_http_status(:too_many_requests)
      end

      post api_session_path,
           params: { email: "missing@example.com", password: "password1" },
           as: :json

      expect(response).to have_http_status(:too_many_requests)
      expect(response.parsed_body["error"]).to eq("Too many requests")
    end

    it "counts login attempts by the forwarded client IP" do
      10.times do
        post api_session_path,
             params: { email: "missing@example.com", password: "password1" },
             headers: { "X-Forwarded-For" => "203.0.113.10" },
             as: :json
        expect(response).not_to have_http_status(:too_many_requests)
      end

      post api_session_path,
           params: { email: "missing@example.com", password: "password1" },
           headers: { "X-Forwarded-For" => "203.0.113.10" },
           as: :json
      expect(response).to have_http_status(:too_many_requests)

      post api_session_path,
           params: { email: "missing@example.com", password: "password1" },
           headers: { "X-Forwarded-For" => "203.0.113.20" },
           as: :json
      expect(response).not_to have_http_status(:too_many_requests)
    end
  end

  describe "POST /api/users" do
    it "returns 429 after too many signup attempts from the same IP" do
      5.times do |i|
        post api_users_path,
             params: {
               user: {
                 email: "rate-limit-#{i}@example.com",
                 password: "password1",
               },
             },
             as: :json
        expect(response).not_to have_http_status(:too_many_requests)
      end

      post api_users_path,
           params: {
             user: {
               email: "rate-limit-overflow@example.com",
               password: "password1",
             },
           },
           as: :json

      expect(response).to have_http_status(:too_many_requests)
      expect(response.parsed_body["error"]).to eq("Too many requests")
    end
  end
end
