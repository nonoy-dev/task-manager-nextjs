Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  # Defines the root path route ("/")
  # root "posts#index"
  namespace :api do
    resource :session, only: %i[create show destroy]
    resources :users, only: :create
    resource :user, only: %i[update destroy]
    resource :email_confirmation, only: :create
    resource :password_reset, only: %i[create update]
    resource :password, only: :update
    resource :dashboard, only: :show
    resources :projects, only: %i[index create update destroy]
    resources :tasks, only: %i[index show create update destroy]
  end
end
