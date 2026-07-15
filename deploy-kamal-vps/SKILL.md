---
name: deploy-kamal-vps
description: "Deploy and troubleshoot Rails + Inertia apps on a VPS using Kamal, Docker, and kamal-proxy. Use when configuring Kamal deploys, multi-app VPS routing, domains/DNS/SSL, production secrets, or optional Active Storage with Cloudflare R2."
---

# Deploy Kamal VPS

## Overview
Provide a repeatable VPS deployment workflow for Rails + Inertia apps using Kamal, Docker Hub, and kamal-proxy, with strong preflight checks and a conditional branch for Active Storage on Cloudflare R2.

## Workflow

### 1) Intake questions (always ask)
Ask for the minimum inputs before editing or deploying:
- VPS IP, SSH user, and SSH key path.
- Whether kamal-proxy already runs on the VPS and which domains are already live.
- Docker Hub username + token availability.
- Domain status and whether apex + `www` are required.
- Whether the app uses Active Storage/uploads. If yes, ask whether it uses local disk, R2, S3, or another provider.
- Any required app env vars beyond Rails defaults.

### 2) Preflight checks
Confirm the deployment can actually run:
- Local Docker is running (`docker ps` works). Kamal builds locally.
- Git status is clean for deploy changes. Kamal builds from committed state.
- Rails credentials are present and decryptable.
- If Active Storage is enabled, confirm the migrations exist and plan to run them in production.

### 3) Configure Kamal for VPS deploys
Ensure this app is isolated from other apps on the same VPS:
- Unique `service`, `image`, and `volumes` names.
- Set `proxy.ssl: true` and `proxy.hosts` to the new domain(s).
- Set Docker Hub registry username and `KAMAL_REGISTRY_PASSWORD`.
- Set `APP_DOMAIN`, `ALLOWED_HOSTS`, and `FORCE_SSL` for the new domain.
- Set SSH user + key to the deploy user.

Use `references/deploy-checklist.md` for the base config and command sequence.

### 4) Secrets + credentials
- Export `KAMAL_REGISTRY_PASSWORD`, `RAILS_MASTER_KEY`, and `SECRET_KEY_BASE` in the same shell.
- Ensure `.kamal/secrets` references env vars rather than raw values.
- If `config/master.key` is missing but `config/credentials.yml.enc` exists, ask before overwriting.

### 5) DNS + SSL sequencing
- Provide generic DNS instructions once the domain is purchased.
- Remove parking or URL redirect records before cutover.
- Wait for propagation before SSL deploy or Let's Encrypt will fail.

### 6) Deploy + verify
- Run `bin/kamal setup`, then `bin/kamal deploy`.
- Verify with `bin/kamal app details` and `bin/kamal app logs`.
- If no containers appear, check for local Docker daemon errors or failed builds.

## Optional Branch: Active Storage on Cloudflare R2
Use this branch only if the app stores uploads in R2.

### R2 checks
- Check `config/environments/production.rb` uses `config.active_storage.service = :r2`.
- Check `config/storage.yml` has the R2 service and env keys.
- Confirm Active Storage migrations are present and applied.
- Inspect env inside the container: `bin/kamal app exec "env | grep '^R2_'"`.
- Run `scripts/r2_healthcheck.rb` via `bin/rails runner`.

### R2 failure patterns
- `Aws::S3::Errors::InvalidRequest` on upload: adjust checksum settings in `config/storage.yml`.
- `NoSuchKey` on signed URL: upload failed or object is missing in the bucket.
- `403` or signature errors: check credentials, bucket policy, endpoint, and server clock.
- Blank asset/image after redirect: open the signed URL directly and inspect the XML error.

Use `references/r2-troubleshooting.md` for commands and known failure modes.

## Common failure guards
- Docker daemon not running -> build fails locally; no containers appear on VPS.
- Missing or incorrect `RAILS_MASTER_KEY` -> credentials decryption errors.
- Uncommitted deploy config -> Kamal builds old state.
- DNS not pointing -> SSL certificate issuance fails.
- Active Storage migrations not applied -> uploads fail or tables are missing.

## Resources
- `references/deploy-checklist.md` for the standard Kamal VPS setup.
- `references/r2-troubleshooting.md` for R2-specific debugging.
- `scripts/r2_healthcheck.rb` for a round-trip R2 upload/delete check.
