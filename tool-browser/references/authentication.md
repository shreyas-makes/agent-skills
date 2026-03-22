# Authentication Patterns

Login flows, session persistence, OAuth, 2FA, and authenticated browsing.

**Related**: [session-management.md](session-management.md) for state persistence details, [SKILL.md](../SKILL.md) for quick start.

## Contents

- [Import Auth from Your Browser](#import-auth-from-your-browser)
- [Persistent Profiles](#persistent-profiles)
- [Session Persistence](#session-persistence)
- [Basic Login Flow](#basic-login-flow)
- [Saving Authentication State](#saving-authentication-state)
- [Restoring Authentication](#restoring-authentication)
- [OAuth / SSO Flows](#oauth--sso-flows)
- [Two-Factor Authentication](#two-factor-authentication)
- [HTTP Basic Auth](#http-basic-auth)
- [Cookie-Based Auth](#cookie-based-auth)
- [Token Refresh Handling](#token-refresh-handling)
- [Security Best Practices](#security-best-practices)

## Import Auth from Your Browser

The fastest way to authenticate is to reuse cookies from a Chrome session you are already logged into.

**Step 1: Start Chrome with remote debugging**

```bash
# macOS
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --remote-debugging-port=9222

# Linux
google-chrome --remote-debugging-port=9222

# Windows
"C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222
```

Log in to your target site(s) in this Chrome window as you normally would.

> **Security note:** `--remote-debugging-port` exposes full browser control on localhost. Any local process can connect and read cookies, execute JS, etc. Only use on trusted machines and close Chrome when done.

**Step 2: Grab the auth state**

```bash
# Auto-discover the running Chrome and save its cookies + localStorage
tool-browser --auto-connect state save ./my-auth.json
```

**Step 3: Reuse in automation**

```bash
# Load auth at launch
tool-browser --state ./my-auth.json open https://app.example.com/dashboard

# Or load into an existing session
tool-browser state load ./my-auth.json
tool-browser open https://app.example.com/dashboard
```

This works for any site, including those with complex OAuth flows, SSO, or 2FA -- as long as Chrome already has valid session cookies.

> **Security note:** State files contain session tokens in plaintext. Add them to `.gitignore`, delete when no longer needed, and set `AGENT_BROWSER_ENCRYPTION_KEY` for encryption at rest. See [Security Best Practices](#security-best-practices).

**Tip:** Combine with `--session-name` so the imported auth auto-persists across restarts:

```bash
tool-browser --session-name myapp state load ./my-auth.json
# From now on, state is auto-saved/restored for "myapp"
```

## Persistent Profiles

Use `--profile` to point tool-browser at a Chrome user data directory. This persists everything (cookies, IndexedDB, service workers, cache) across browser restarts without explicit save/load:

```bash
# First run: login once
tool-browser --profile ~/.myapp-profile open https://app.example.com/login
# ... complete login flow ...

# All subsequent runs: already authenticated
tool-browser --profile ~/.myapp-profile open https://app.example.com/dashboard
```

Use different paths for different projects or test users:

```bash
tool-browser --profile ~/.profiles/admin open https://app.example.com
tool-browser --profile ~/.profiles/viewer open https://app.example.com
```

Or set via environment variable:

```bash
export AGENT_BROWSER_PROFILE=~/.myapp-profile
tool-browser open https://app.example.com/dashboard
```

## Session Persistence

Use `--session-name` to auto-save and restore cookies + localStorage by name, without managing files:

```bash
# Auto-saves state on close, auto-restores on next launch
tool-browser --session-name twitter open https://twitter.com
# ... login flow ...
tool-browser close  # state saved to ~/.tool-browser/sessions/

# Next time: state is automatically restored
tool-browser --session-name twitter open https://twitter.com
```

Encrypt state at rest:

```bash
export AGENT_BROWSER_ENCRYPTION_KEY=$(openssl rand -hex 32)
tool-browser --session-name secure open https://app.example.com
```

## Basic Login Flow

```bash
# Navigate to login page
tool-browser open https://app.example.com/login
tool-browser wait --load networkidle

# Get form elements
tool-browser snapshot -i
# Output: @e1 [input type="email"], @e2 [input type="password"], @e3 [button] "Sign In"

# Fill credentials
tool-browser fill @e1 "user@example.com"
tool-browser fill @e2 "password123"

# Submit
tool-browser click @e3
tool-browser wait --load networkidle

# Verify login succeeded
tool-browser get url  # Should be dashboard, not login
```

## Saving Authentication State

After logging in, save state for reuse:

```bash
# Login first (see above)
tool-browser open https://app.example.com/login
tool-browser snapshot -i
tool-browser fill @e1 "user@example.com"
tool-browser fill @e2 "password123"
tool-browser click @e3
tool-browser wait --url "**/dashboard"

# Save authenticated state
tool-browser state save ./auth-state.json
```

## Restoring Authentication

Skip login by loading saved state:

```bash
# Load saved auth state
tool-browser state load ./auth-state.json

# Navigate directly to protected page
tool-browser open https://app.example.com/dashboard

# Verify authenticated
tool-browser snapshot -i
```

## OAuth / SSO Flows

For OAuth redirects:

```bash
# Start OAuth flow
tool-browser open https://app.example.com/auth/google

# Handle redirects automatically
tool-browser wait --url "**/accounts.google.com**"
tool-browser snapshot -i

# Fill Google credentials
tool-browser fill @e1 "user@gmail.com"
tool-browser click @e2  # Next button
tool-browser wait 2000
tool-browser snapshot -i
tool-browser fill @e3 "password"
tool-browser click @e4  # Sign in

# Wait for redirect back
tool-browser wait --url "**/app.example.com**"
tool-browser state save ./oauth-state.json
```

## Two-Factor Authentication

Handle 2FA with manual intervention:

```bash
# Login with credentials
tool-browser open https://app.example.com/login --headed  # Show browser
tool-browser snapshot -i
tool-browser fill @e1 "user@example.com"
tool-browser fill @e2 "password123"
tool-browser click @e3

# Wait for user to complete 2FA manually
echo "Complete 2FA in the browser window..."
tool-browser wait --url "**/dashboard" --timeout 120000

# Save state after 2FA
tool-browser state save ./2fa-state.json
```

## HTTP Basic Auth

For sites using HTTP Basic Authentication:

```bash
# Set credentials before navigation
tool-browser set credentials username password

# Navigate to protected resource
tool-browser open https://protected.example.com/api
```

## Cookie-Based Auth

Manually set authentication cookies:

```bash
# Set auth cookie
tool-browser cookies set session_token "abc123xyz"

# Navigate to protected page
tool-browser open https://app.example.com/dashboard
```

## Token Refresh Handling

For sessions with expiring tokens:

```bash
#!/bin/bash
# Wrapper that handles token refresh

STATE_FILE="./auth-state.json"

# Try loading existing state
if [[ -f "$STATE_FILE" ]]; then
    tool-browser state load "$STATE_FILE"
    tool-browser open https://app.example.com/dashboard

    # Check if session is still valid
    URL=$(tool-browser get url)
    if [[ "$URL" == *"/login"* ]]; then
        echo "Session expired, re-authenticating..."
        # Perform fresh login
        tool-browser snapshot -i
        tool-browser fill @e1 "$USERNAME"
        tool-browser fill @e2 "$PASSWORD"
        tool-browser click @e3
        tool-browser wait --url "**/dashboard"
        tool-browser state save "$STATE_FILE"
    fi
else
    # First-time login
    tool-browser open https://app.example.com/login
    # ... login flow ...
fi
```

## Security Best Practices

1. **Never commit state files** - They contain session tokens
   ```bash
   echo "*.auth-state.json" >> .gitignore
   ```

2. **Use environment variables for credentials**
   ```bash
   tool-browser fill @e1 "$APP_USERNAME"
   tool-browser fill @e2 "$APP_PASSWORD"
   ```

3. **Clean up after automation**
   ```bash
   tool-browser cookies clear
   rm -f ./auth-state.json
   ```

4. **Use short-lived sessions for CI/CD**
   ```bash
   # Don't persist state in CI
   tool-browser open https://app.example.com/login
   # ... login and perform actions ...
   tool-browser close  # Session ends, nothing persisted
   ```
