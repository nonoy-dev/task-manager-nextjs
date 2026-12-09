# frozen_string_literal: true

FactoryBot.define do
  factory :user do
    sequence(:email) { |n| "user#{n}@example.com" }
    password { "password1" }
    password_confirmation { "password1" }
    confirmed_at { Time.current }

    trait :unconfirmed do
      confirmed_at { nil }
      confirmation_token { SecureRandom.urlsafe_base64(32) }
    end
  end
end
