# frozen_string_literal: true

require "rails_helper"

RSpec.describe ApplicationController, type: :controller do
  controller(ApplicationController) do
    before_action :authenticate_user!

    def index
      render json: { id: current_user.id, email: current_user.email }
    end
  end

  let!(:user) do
    create(:user, email: "auth-spec@example.com")
  end

  describe "authenticate_user!" do
    it "returns 401 when there is no session" do
      get :index

      expect(response).to have_http_status(:unauthorized)
      expect(response.parsed_body["error"]).to eq("Unauthorized")
    end

    it "allows the action when session has a valid user" do
      session[:user_id] = user.id

      get :index

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body).to eq(
        "id" => user.id,
        "email" => user.email,
      )
    end

    it "returns forbidden when the session user is unconfirmed" do
      unconfirmed = create(:user, :unconfirmed, email: "pending-auth@example.com")
      session[:user_id] = unconfirmed.id

      get :index

      expect(response).to have_http_status(:forbidden)
      expect(response.parsed_body["error"]).to eq("Email not confirmed")
    end
  end

  describe "unexpected errors" do
    controller(ApplicationController) do
      def index
        raise "boom for friendly error page"
      end

      def show
        raise ActiveRecord::RecordNotFound, "missing row"
      end
    end

    before do
      routes.draw do
        get "anonymous" => "anonymous#index"
        get "anonymous/:id" => "anonymous#show"
      end
    end

    it "returns friendly JSON without exception details when not local" do
      allow(Rails.application.config).to receive(:consider_all_requests_local).and_return(false)

      get :index

      expect(response).to have_http_status(:internal_server_error)
      expect(response.parsed_body).to eq(
        "error" => "しばらくしてから再試行してください。",
      )
      expect(response.body).not_to include("boom for friendly error page")
    end

    it "does not turn RecordNotFound into the friendly 500 response" do
      allow(Rails.application.config).to receive(:consider_all_requests_local).and_return(false)

      expect { get :show, params: { id: "1" } }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end
end
