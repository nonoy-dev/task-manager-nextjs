class User < ApplicationRecord
  PASSWORD_MIN_LENGTH = 8
  PASSWORD_COMPLEXITY = /\A(?=.*[A-Za-z])(?=.*\d).+\z/
  RESET_PASSWORD_TOKEN_VALIDITY = 2.hours

  has_secure_password
  # Tasks before projects: Project uses restrict_with_error on tasks.
  has_many :tasks, dependent: :destroy
  has_many :projects, dependent: :destroy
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

  before_validation :ensure_confirmation_token, on: :create

  def confirmed?
    confirmed_at.present?
  end

  def confirm!
    update!(confirmed_at: Time.current, confirmation_token: nil)
  end

  def issue_password_reset_token!
    update!(
      reset_password_token: SecureRandom.urlsafe_base64(32),
      reset_password_sent_at: Time.current,
    )
  end

  def password_reset_token_expired?
    reset_password_sent_at.blank? ||
      reset_password_sent_at < RESET_PASSWORD_TOKEN_VALIDITY.ago
  end

  def reset_password!(new_password)
    self.password = new_password
    self.reset_password_token = nil
    self.reset_password_sent_at = nil
    self.confirmed_at ||= Time.current
    self.confirmation_token = nil
    save
  end

  def change_password!(current_password:, new_password:)
    unless authenticate(current_password)
      errors.add(:current_password, "is invalid")
      return false
    end

    self.password = new_password
    self.reset_password_token = nil
    self.reset_password_sent_at = nil
    save
  end

  def change_email!(new_email)
    self.email = new_email
    if will_save_change_to_email?
      self.confirmed_at = nil
      self.confirmation_token = SecureRandom.urlsafe_base64(32)
    end
    save
  end

  private

  def ensure_confirmation_token
    return if confirmed_at.present?

    self.confirmation_token ||= SecureRandom.urlsafe_base64(32)
  end
end

