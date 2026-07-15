# frozen_string_literal: true

require "digest"
require "securerandom"
require "stringio"

missing_env = %w[R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY R2_BUCKET R2_ENDPOINT]
  .select { |key| ENV[key].to_s.strip.empty? }

puts "time_utc=#{Time.now.utc}"
puts "missing_env=#{missing_env.join(',')}"

service = ActiveStorage::Blob.service
puts "service_class=#{service.class.name}"

key = "healthcheck/#{SecureRandom.hex(8)}"
body = "healthcheck"
checksum = Digest::MD5.base64digest(body)

begin
  io = StringIO.new(body)
  service.upload(key, io, checksum: checksum, content_type: "text/plain")
  puts "upload=ok key=#{key}"
  puts "exists=#{service.exist?(key)}"
  service.delete(key)
  puts "delete=ok"
rescue StandardError => e
  warn "upload_error=#{e.class}: #{e.message}"
  exit 1
end
