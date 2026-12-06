class Project < ApplicationRecord
  DESCRIPTION_MAX_LENGTH = 300

  belongs_to :user
  has_many :tasks, dependent: :restrict_with_error

  validates :name, presence: true, length: { maximum: 50 }
  validates :description, length: { maximum: DESCRIPTION_MAX_LENGTH }

  def open_tasks_count
    tasks.where(status: %i[todo in_progress]).count
  end
end
