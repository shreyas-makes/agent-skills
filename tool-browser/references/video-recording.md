# Video Recording

Capture browser automation as video for debugging, documentation, or verification.

**Related**: [commands.md](commands.md) for full command reference, [SKILL.md](../SKILL.md) for quick start.

## Contents

- [Basic Recording](#basic-recording)
- [Recording Commands](#recording-commands)
- [Use Cases](#use-cases)
- [Best Practices](#best-practices)
- [Output Format](#output-format)
- [Limitations](#limitations)

## Basic Recording

```bash
# Start recording
tool-browser record start ./demo.webm

# Perform actions
tool-browser open https://example.com
tool-browser snapshot -i
tool-browser click @e1
tool-browser fill @e2 "test input"

# Stop and save
tool-browser record stop
```

## Recording Commands

```bash
# Start recording to file
tool-browser record start ./output.webm

# Stop current recording
tool-browser record stop

# Restart with new file (stops current + starts new)
tool-browser record restart ./take2.webm
```

## Use Cases

### Debugging Failed Automation

```bash
#!/bin/bash
# Record automation for debugging

tool-browser record start ./debug-$(date +%Y%m%d-%H%M%S).webm

# Run your automation
tool-browser open https://app.example.com
tool-browser snapshot -i
tool-browser click @e1 || {
    echo "Click failed - check recording"
    tool-browser record stop
    exit 1
}

tool-browser record stop
```

### Documentation Generation

```bash
#!/bin/bash
# Record workflow for documentation

tool-browser record start ./docs/how-to-login.webm

tool-browser open https://app.example.com/login
tool-browser wait 1000  # Pause for visibility

tool-browser snapshot -i
tool-browser fill @e1 "demo@example.com"
tool-browser wait 500

tool-browser fill @e2 "password"
tool-browser wait 500

tool-browser click @e3
tool-browser wait --load networkidle
tool-browser wait 1000  # Show result

tool-browser record stop
```

### CI/CD Test Evidence

```bash
#!/bin/bash
# Record E2E test runs for CI artifacts

TEST_NAME="${1:-e2e-test}"
RECORDING_DIR="./test-recordings"
mkdir -p "$RECORDING_DIR"

tool-browser record start "$RECORDING_DIR/$TEST_NAME-$(date +%s).webm"

# Run test
if run_e2e_test; then
    echo "Test passed"
else
    echo "Test failed - recording saved"
fi

tool-browser record stop
```

## Best Practices

### 1. Add Pauses for Clarity

```bash
# Slow down for human viewing
tool-browser click @e1
tool-browser wait 500  # Let viewer see result
```

### 2. Use Descriptive Filenames

```bash
# Include context in filename
tool-browser record start ./recordings/login-flow-2024-01-15.webm
tool-browser record start ./recordings/checkout-test-run-42.webm
```

### 3. Handle Recording in Error Cases

```bash
#!/bin/bash
set -e

cleanup() {
    tool-browser record stop 2>/dev/null || true
    tool-browser close 2>/dev/null || true
}
trap cleanup EXIT

tool-browser record start ./automation.webm
# ... automation steps ...
```

### 4. Combine with Screenshots

```bash
# Record video AND capture key frames
tool-browser record start ./flow.webm

tool-browser open https://example.com
tool-browser screenshot ./screenshots/step1-homepage.png

tool-browser click @e1
tool-browser screenshot ./screenshots/step2-after-click.png

tool-browser record stop
```

## Output Format

- Default format: WebM (VP8/VP9 codec)
- Compatible with all modern browsers and video players
- Compressed but high quality

## Limitations

- Recording adds slight overhead to automation
- Large recordings can consume significant disk space
- Some headless environments may have codec limitations
