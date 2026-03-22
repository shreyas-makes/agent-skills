#!/bin/bash
# Template: Form Automation Workflow
# Purpose: Fill and submit web forms with validation
# Usage: ./form-automation.sh <form-url>
#
# This template demonstrates the snapshot-interact-verify pattern:
# 1. Navigate to form
# 2. Snapshot to get element refs
# 3. Fill fields using refs
# 4. Submit and verify result
#
# Customize: Update the refs (@e1, @e2, etc.) based on your form's snapshot output

set -euo pipefail

FORM_URL="${1:?Usage: $0 <form-url>}"

echo "Form automation: $FORM_URL"

# Step 1: Navigate to form
tool-browser open "$FORM_URL"
tool-browser wait --load networkidle

# Step 2: Snapshot to discover form elements
echo ""
echo "Form structure:"
tool-browser snapshot -i

# Step 3: Fill form fields (customize these refs based on snapshot output)
#
# Common field types:
#   tool-browser fill @e1 "John Doe"           # Text input
#   tool-browser fill @e2 "user@example.com"   # Email input
#   tool-browser fill @e3 "SecureP@ss123"      # Password input
#   tool-browser select @e4 "Option Value"     # Dropdown
#   tool-browser check @e5                     # Checkbox
#   tool-browser click @e6                     # Radio button
#   tool-browser fill @e7 "Multi-line text"   # Textarea
#   tool-browser upload @e8 /path/to/file.pdf # File upload
#
# Uncomment and modify:
# tool-browser fill @e1 "Test User"
# tool-browser fill @e2 "test@example.com"
# tool-browser click @e3  # Submit button

# Step 4: Wait for submission
# tool-browser wait --load networkidle
# tool-browser wait --url "**/success"  # Or wait for redirect

# Step 5: Verify result
echo ""
echo "Result:"
tool-browser get url
tool-browser snapshot -i

# Optional: Capture evidence
tool-browser screenshot /tmp/form-result.png
echo "Screenshot saved: /tmp/form-result.png"

# Cleanup
tool-browser close
echo "Done"
