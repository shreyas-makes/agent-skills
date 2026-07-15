# Troubleshooting Kamal + Active Storage + R2

## Quick Command Cookbook
- App status: `bin/kamal app details`
- Logs: `bin/kamal app logs -f` or `bin/kamal app logs --since 10m`
- Exec into container: `bin/kamal app exec "bash"`
- Rails runner: `bin/kamal app exec "bin/rails runner '...'"`
- R2 envs: `bin/kamal app exec "env | grep '^R2_'"`

## Active Storage Checks
- Migrations: `bin/kamal app exec "bin/rails db:migrate:status"`
- Recent blob and attachment counts:
  - `bin/kamal app exec "bin/rails runner 'puts ActiveStorage::Blob.count; puts ActiveStorage::Attachment.count'"`
- Latest blob metadata:
  - `bin/kamal app exec "bin/rails runner 'b=ActiveStorage::Blob.last; puts({id: b.id, key: b.key, service: b.service_name, byte_size: b.byte_size}.to_json)'"`

## R2 Health Check
Run:
- `bin/kamal app exec "bin/rails runner scripts/r2_healthcheck.rb"`

## Common Errors and Fixes

### Upload 500 with `Aws::S3::Errors::InvalidRequest`
Cause: R2 rejects multiple checksum headers.

Recommended in `config/storage.yml` under `r2`:
- `request_checksum_calculation: "when_required"`
- `response_checksum_validation: "when_required"`

### `NoSuchKey` on signed URL
Cause: blob record exists but object never uploaded.
- Check upload errors in logs around the request.
- Confirm `service.exist?(key)` is true for the latest blob.

### `403` or signature errors
- Verify R2 credentials and bucket policy.
- Check server clock.

## Notes
- Rails logs are on STDOUT in Docker, so use `bin/kamal app logs`.
- R2 is S3-compatible but not identical; checksum handling often needs adjustment.
