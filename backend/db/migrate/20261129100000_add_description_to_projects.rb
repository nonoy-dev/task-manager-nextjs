class AddDescriptionToProjects < ActiveRecord::Migration[8.1]
  def change
    add_column :projects, :description, :string, limit: 300
  end
end
