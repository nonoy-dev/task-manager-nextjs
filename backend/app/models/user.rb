class User < ApplicationRecord
  PASSWORD_MIN_LENGTH = 8
  PASSWORD_COMPLEXITY = /\A(?=.*[A-Za-z])(?=.*\d).+\z/

  has_secure_password
  has_many :projects, dependent: :destroy
  has_many :tasks, dependent: :destroy
  has_many :tags, dependent: :destroy

  normalizes :email, with: ->(email) { email.strip.downcase }

  validates :email, presence: true, uniqueness: true,
                    format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :password,
            length: { minimum: PASSWORD_MIN_LENGTH },
            format: {
              with: PASSWORD_COMPLEXITY,
              message: "must include both letters and numbers"
            },
            if: -> { password.present? }
end

