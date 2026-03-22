# Command Reference

Complete reference for all tool-browser commands. For quick start and common patterns, see SKILL.md.

## Navigation

```bash
tool-browser open <url>      # Navigate to URL (aliases: goto, navigate)
                              # Supports: https://, http://, file://, about:, data://
                              # Auto-prepends https:// if no protocol given
tool-browser back            # Go back
tool-browser forward         # Go forward
tool-browser reload          # Reload page
tool-browser close           # Close browser (aliases: quit, exit)
tool-browser connect 9222    # Connect to browser via CDP port
```

## Snapshot (page analysis)

```bash
tool-browser snapshot            # Full accessibility tree
tool-browser snapshot -i         # Interactive elements only (recommended)
tool-browser snapshot -c         # Compact output
tool-browser snapshot -d 3       # Limit depth to 3
tool-browser snapshot -s "#main" # Scope to CSS selector
```

## Interactions (use @refs from snapshot)

```bash
tool-browser click @e1           # Click
tool-browser click @e1 --new-tab # Click and open in new tab
tool-browser dblclick @e1        # Double-click
tool-browser focus @e1           # Focus element
tool-browser fill @e2 "text"     # Clear and type
tool-browser type @e2 "text"     # Type without clearing
tool-browser press Enter         # Press key (alias: key)
tool-browser press Control+a     # Key combination
tool-browser keydown Shift       # Hold key down
tool-browser keyup Shift         # Release key
tool-browser hover @e1           # Hover
tool-browser check @e1           # Check checkbox
tool-browser uncheck @e1         # Uncheck checkbox
tool-browser select @e1 "value"  # Select dropdown option
tool-browser select @e1 "a" "b"  # Select multiple options
tool-browser scroll down 500     # Scroll page (default: down 300px)
tool-browser scrollintoview @e1  # Scroll element into view (alias: scrollinto)
tool-browser drag @e1 @e2        # Drag and drop
tool-browser upload @e1 file.pdf # Upload files
```

## Get Information

```bash
tool-browser get text @e1        # Get element text
tool-browser get html @e1        # Get innerHTML
tool-browser get value @e1       # Get input value
tool-browser get attr @e1 href   # Get attribute
tool-browser get title           # Get page title
tool-browser get url             # Get current URL
tool-browser get cdp-url         # Get CDP WebSocket URL
tool-browser get count ".item"   # Count matching elements
tool-browser get box @e1         # Get bounding box
tool-browser get styles @e1      # Get computed styles (font, color, bg, etc.)
```

## Check State

```bash
tool-browser is visible @e1      # Check if visible
tool-browser is enabled @e1      # Check if enabled
tool-browser is checked @e1      # Check if checked
```

## Screenshots and PDF

```bash
tool-browser screenshot          # Save to temporary directory
tool-browser screenshot path.png # Save to specific path
tool-browser screenshot --full   # Full page
tool-browser pdf output.pdf      # Save as PDF
```

## Video Recording

```bash
tool-browser record start ./demo.webm    # Start recording
tool-browser click @e1                   # Perform actions
tool-browser record stop                 # Stop and save video
tool-browser record restart ./take2.webm # Stop current + start new
```

## Wait

```bash
tool-browser wait @e1                     # Wait for element
tool-browser wait 2000                    # Wait milliseconds
tool-browser wait --text "Success"        # Wait for text (or -t)
tool-browser wait --url "**/dashboard"    # Wait for URL pattern (or -u)
tool-browser wait --load networkidle      # Wait for network idle (or -l)
tool-browser wait --fn "window.ready"     # Wait for JS condition (or -f)
```

## Mouse Control

```bash
tool-browser mouse move 100 200      # Move mouse
tool-browser mouse down left         # Press button
tool-browser mouse up left           # Release button
tool-browser mouse wheel 100         # Scroll wheel
```

## Semantic Locators (alternative to refs)

```bash
tool-browser find role button click --name "Submit"
tool-browser find text "Sign In" click
tool-browser find text "Sign In" click --exact      # Exact match only
tool-browser find label "Email" fill "user@test.com"
tool-browser find placeholder "Search" type "query"
tool-browser find alt "Logo" click
tool-browser find title "Close" click
tool-browser find testid "submit-btn" click
tool-browser find first ".item" click
tool-browser find last ".item" click
tool-browser find nth 2 "a" hover
```

## Browser Settings

```bash
tool-browser set viewport 1920 1080          # Set viewport size
tool-browser set viewport 1920 1080 2        # 2x retina (same CSS size, higher res screenshots)
tool-browser set device "iPhone 14"          # Emulate device
tool-browser set geo 37.7749 -122.4194       # Set geolocation (alias: geolocation)
tool-browser set offline on                  # Toggle offline mode
tool-browser set headers '{"X-Key":"v"}'     # Extra HTTP headers
tool-browser set credentials user pass       # HTTP basic auth (alias: auth)
tool-browser set media dark                  # Emulate color scheme
tool-browser set media light reduced-motion  # Light mode + reduced motion
```

## Cookies and Storage

```bash
tool-browser cookies                     # Get all cookies
tool-browser cookies set name value      # Set cookie
tool-browser cookies clear               # Clear cookies
tool-browser storage local               # Get all localStorage
tool-browser storage local key           # Get specific key
tool-browser storage local set k v       # Set value
tool-browser storage local clear         # Clear all
```

## Network

```bash
tool-browser network route <url>              # Intercept requests
tool-browser network route <url> --abort      # Block requests
tool-browser network route <url> --body '{}'  # Mock response
tool-browser network unroute [url]            # Remove routes
tool-browser network requests                 # View tracked requests
tool-browser network requests --filter api    # Filter requests
```

## Tabs and Windows

```bash
tool-browser tab                 # List tabs
tool-browser tab new [url]       # New tab
tool-browser tab 2               # Switch to tab by index
tool-browser tab close           # Close current tab
tool-browser tab close 2         # Close tab by index
tool-browser window new          # New window
```

## Frames

```bash
tool-browser frame "#iframe"     # Switch to iframe by CSS selector
tool-browser frame @e3           # Switch to iframe by element ref
tool-browser frame main          # Back to main frame
```

### Iframe support

Iframes are detected automatically during snapshots. When the main-frame snapshot runs, `Iframe` nodes are resolved and their content is inlined beneath the iframe element in the output (one level of nesting; iframes within iframes are not expanded).

```bash
tool-browser snapshot -i
# @e3 [Iframe] "payment-frame"
#   @e4 [input] "Card number"
#   @e5 [button] "Pay"

# Interact directly — refs inside iframes already work
tool-browser fill @e4 "4111111111111111"
tool-browser click @e5

# Or switch frame context for scoped snapshots
tool-browser frame @e3               # Switch using element ref
tool-browser snapshot -i             # Snapshot scoped to that iframe
tool-browser frame main              # Return to main frame
```

The `frame` command accepts:
- **Element refs** — `frame @e3` resolves the ref to an iframe element
- **CSS selectors** — `frame "#payment-iframe"` finds the iframe by selector
- **Frame name/URL** — matches against the browser's frame tree

## Dialogs

```bash
tool-browser dialog accept [text]  # Accept dialog
tool-browser dialog dismiss        # Dismiss dialog
```

## JavaScript

```bash
tool-browser eval "document.title"          # Simple expressions only
tool-browser eval -b "<base64>"             # Any JavaScript (base64 encoded)
tool-browser eval --stdin                   # Read script from stdin
```

Use `-b`/`--base64` or `--stdin` for reliable execution. Shell escaping with nested quotes and special characters is error-prone.

```bash
# Base64 encode your script, then:
tool-browser eval -b "ZG9jdW1lbnQucXVlcnlTZWxlY3RvcignW3NyYyo9Il9uZXh0Il0nKQ=="

# Or use stdin with heredoc for multiline scripts:
cat <<'EOF' | tool-browser eval --stdin
const links = document.querySelectorAll('a');
Array.from(links).map(a => a.href);
EOF
```

## State Management

```bash
tool-browser state save auth.json    # Save cookies, storage, auth state
tool-browser state load auth.json    # Restore saved state
```

## Global Options

```bash
tool-browser --session <name> ...    # Isolated browser session
tool-browser --json ...              # JSON output for parsing
tool-browser --headed ...            # Show browser window (not headless)
tool-browser --full ...              # Full page screenshot (-f)
tool-browser --cdp <port> ...        # Connect via Chrome DevTools Protocol
tool-browser -p <provider> ...       # Cloud browser provider (--provider)
tool-browser --proxy <url> ...       # Use proxy server
tool-browser --proxy-bypass <hosts>  # Hosts to bypass proxy
tool-browser --headers <json> ...    # HTTP headers scoped to URL's origin
tool-browser --executable-path <p>   # Custom browser executable
tool-browser --extension <path> ...  # Load browser extension (repeatable)
tool-browser --ignore-https-errors   # Ignore SSL certificate errors
tool-browser --help                  # Show help (-h)
tool-browser --version               # Show version (-V)
tool-browser <command> --help        # Show detailed help for a command
```

## Debugging

```bash
tool-browser --headed open example.com   # Show browser window
tool-browser --cdp 9222 snapshot         # Connect via CDP port
tool-browser connect 9222                # Alternative: connect command
tool-browser console                     # View console messages
tool-browser console --clear             # Clear console
tool-browser errors                      # View page errors
tool-browser errors --clear              # Clear errors
tool-browser highlight @e1               # Highlight element
tool-browser inspect                     # Open Chrome DevTools for this session
tool-browser trace start                 # Start recording trace
tool-browser trace stop trace.zip        # Stop and save trace
tool-browser profiler start              # Start Chrome DevTools profiling
tool-browser profiler stop trace.json    # Stop and save profile
```

## Environment Variables

```bash
AGENT_BROWSER_SESSION="mysession"            # Default session name
AGENT_BROWSER_EXECUTABLE_PATH="/path/chrome" # Custom browser path
AGENT_BROWSER_EXTENSIONS="/ext1,/ext2"       # Comma-separated extension paths
AGENT_BROWSER_PROVIDER="browserbase"         # Cloud browser provider
AGENT_BROWSER_STREAM_PORT="9223"             # WebSocket streaming port
AGENT_BROWSER_HOME="/path/to/tool-browser"  # Custom install location
```
