# frozen_string_literal: true

class Rack::Attack
  # Keep throttles independent of Rails.cache (test uses null_store).
  cache.store = ActiveSupport::Cache::MemoryStore.new

  throttle("logins/ip", limit: 10, period: 60) do |req|
    req.ip if req.post? && req.path == "/api/session"
  end

  throttle("signups/ip", limit: 5, period: 60) do |req|
    req.ip if req.post? && req.path == "/api/users"
  end

  self.throttled_responder = lambda do |_request|
    [
      429,
      { "Content-Type" => "application/json" },
      [ { error: "Too many requests" }.to_json ],
    ]
  end
end
