# Kamal VPS Deploy Checklist (Rails + Inertia + Docker Hub)

## Inputs to collect
- VPS IP, SSH user, SSH key path.
- Docker Hub username + token.
- Domain names and registrar DNS access.
- Any required app env vars.
- Whether the app uses Active Storage, and if so which provider.

## Preflight
```bash
docker ps
git status -sb
```

## Deploy config (`config/deploy.yml`)
```yaml
service: vision_glance
image: <dockerhub-user>/<app-name>

servers:
  web:
    - <vps-ip>

proxy:
  ssl: true
  hosts:
    - example.com
    - www.example.com

registry:
  username: <dockerhub-user>
  password:
    - KAMAL_REGISTRY_PASSWORD

env:
  secret:
    - RAILS_MASTER_KEY
    - SECRET_KEY_BASE
  clear:
    RAILS_ENV: production
    APP_DOMAIN: example.com
    ALLOWED_HOSTS: example.com,www.example.com
    FORCE_SSL: true

volumes:
  - "<service>_storage:/rails/storage"

builder:
  cache:
    type: registry
    image: <dockerhub-user>/<app-name>-build-cache
    options: mode=max

ssh:
  user: <ssh-user>
  keys:
    - ~/.ssh/<key>
```

## Secrets (`.kamal/secrets`)
```bash
KAMAL_REGISTRY_PASSWORD=$KAMAL_REGISTRY_PASSWORD
RAILS_MASTER_KEY=$RAILS_MASTER_KEY
SECRET_KEY_BASE=$SECRET_KEY_BASE
```

## Rails credentials
- If `config/master.key` is missing and `config/credentials.yml.enc` exists, ask before overwriting.

## DNS
- A record: `@` -> `<vps-ip>`
- CNAME: `www` -> `example.com`

Wait for propagation before SSL deploy.

## Deploy
```bash
export KAMAL_REGISTRY_PASSWORD=your_dockerhub_token
export RAILS_MASTER_KEY=$(cat config/master.key)
export SECRET_KEY_BASE=$(bin/rails secret)

bin/kamal setup
bin/kamal deploy
```

## Verify
```bash
bin/kamal app details
bin/kamal app logs
```

## If no containers appear
- Local Docker daemon is likely not running.
- Check build output for Docker socket or auth errors.
