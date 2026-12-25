class AddTaskListFilterIndexes < ActiveRecord::Migration[8.1]
  def change
    add_index :tasks, %i[user_id status]
    add_index :tasks, %i[user_id priority]
    add_index :tasks, %i[user_id due_date]
  end
end
