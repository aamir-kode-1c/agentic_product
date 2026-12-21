# Starting the Voltwood Repair Hub Application

This guide explains how to start the Voltwood Repair Hub application and configure it properly for local and Codespaces environments.

## Quick Start

### Option 1: Local Development (Simple HTTP Server with CORS)

1. **Start the Node.js server with CORS support:**

```bash
node /tmp/server.js
```

Or create a persistent startup script:

```bash
cat > /tmp/server.js << 'EOF'
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8084;
const SERVE_DIR = '/workspaces/Voltwood_repair_hub_agent/voltwood_repair_hub_agentified';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const server = http.createServer((req, res) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200, CORS_HEADERS);
    res.end();
    return;
  }

  // Add CORS headers to all responses
  Object.entries(CORS_HEADERS).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  let filePath = path.join(SERVE_DIR, req.url === '/' ? 'index.html' : req.url);
  
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 Server Error');
        return;
      }

      const ext = path.extname(filePath);
      const contentTypes = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.mjs': 'application/javascript',
        '.json': 'application/json',
        '.css': 'text/css',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.gif': 'image/gif',
        '.webp': 'image/webp',
        '.mp4': 'video/mp4',
        '.webm': 'video/webm',
      };
      const contentType = contentTypes[ext] || 'application/octet-stream';

      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}/`);
  console.log(`Local: http://127.0.0.1:${PORT}/`);
});
EOF
node /tmp/server.js
```

2. **Open the application:**

```
http://127.0.0.1:8084/
```

### Option 2: GitHub Codespaces Environment

If you're running in GitHub Codespaces, follow these additional steps:

#### Step 1: Set Port 8084 to Public

```bash
gh codespace ports visibility 8084:public -c <codespace-name>
```

**Example:**
```bash
gh codespace ports visibility 8084:public -c studious-tribble-7x4pgxpw9j4cpjx7
```

#### Step 2: Start the Node.js Server with CORS Support

```bash
node /tmp/server.js
```

#### Step 3: Access the Application

Open the Codespaces forwarded URL (you'll see it in your terminal or Codespaces dashboard):

```
https://<codespace-name>-8084.app.github.dev/
```

**Example:**
```
https://studious-tribble-7x4pgxpw9j4cpjx7-8084.app.github.dev/
```

---

## Understanding the Fixes

### Fix 1: Set Port 8084 to Public in Codespaces

**Why it's needed:**
- In GitHub Codespaces, ports are private by default
- This prevents the agent runtime from accessing the manifest files from the forwarded URL
- Making the port public allows the Codespaces forwarding URL to access the server

**Command:**
```bash
gh codespace ports visibility 8084:public -c <codespace-name>
```

**What it does:**
- Makes port 8084 publicly accessible through the Codespaces forwarding proxy
- Enables the browser to fetch `agent-manifest.json` and other required files

---

### Fix 2: Replaced Python HTTP Server with Node.js Server

**Why it's needed:**
- The simple Python HTTP server (`python3 -m http.server`) doesn't send CORS headers
- The agent runtime requires CORS headers to fetch manifest files from a different origin
- Without CORS, browsers block the fetch requests due to same-origin policy

**What was changed:**
- Replaced: `python3 -m http.server 8084`
- With: Custom Node.js HTTP server that adds CORS headers to all responses

**Key features of the new server:**
- Serves all static files (HTML, JS, JSON, CSS, media)
- Handles CORS preflight (`OPTIONS`) requests
- Sets proper `Content-Type` headers for different file types
- Listens on all interfaces (`0.0.0.0`) for Codespaces compatibility

---

### Fix 3: Added CORS Headers to All Manifest and Network Files

**Why it's needed:**
- The agent runtime in the browser needs to fetch:
  - `agent-manifest.json` — agent configuration and discovery
  - `voltwood_repair_hub.network.json` — agent network definition
  - `links.json` — resource links
  - `agent-mcp.json` — MCP configuration
  - `runtime/sandbox-worker.js` — agent runtime sandbox worker

- These files must be accessible from the Codespaces forwarded URL with CORS headers

**CORS Headers Added:**
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, HEAD, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

**What it does:**
- Allows the browser to access these files from any origin
- Enables the agent runtime to initialize properly
- Fixes "Failed to fetch" errors in the browser console

---

## Verifying the Setup

### Check if the server is running:

```bash
curl -I http://127.0.0.1:8084/
```

Expected output:
```
HTTP/1.1 200 OK
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, HEAD, OPTIONS
Access-Control-Allow-Headers: Content-Type
...
```

### Check if manifest is accessible with CORS headers:

```bash
curl -I -H "Origin: https://example.com" http://127.0.0.1:8084/agent-manifest.json
```

Expected output:
```
HTTP/1.1 200 OK
Access-Control-Allow-Origin: *
...
```

---

## Troubleshooting

### "Failed to fetch agent-manifest.json"

**Solution:**
1. Ensure the Node.js server is running with CORS support
2. If in Codespaces, verify port 8084 is public:
   ```bash
   gh codespace ports list
   ```
3. Refresh the page and check the browser console for errors

### Port already in use

**Solution:**
```bash
# Find and kill the process using port 8084
lsof -i :8084
kill -9 <PID>
```

### CORS headers not being sent

**Solution:**
- Verify you're using the Node.js server, not the Python HTTP server
- Restart the server:
  ```bash
  node /tmp/server.js
  ```

---

## Using the Application

1. **Open the application** at `http://127.0.0.1:8084/` (or Codespaces URL)
2. **Configure the AI model:**
   - Find "Connect an Otari account"
   - Enter your Otari API key
   - Select "Save and start with Otari"
3. **Use the assistant** to:
   - Ask repair diagnostic questions
   - Compare repair services
   - Reserve demo tools
   - Book diagnostic appointments

### Example prompts:
- "My washing machine is leaking. What should I check safely?"
- "Compare the appliance and cooling repair services."
- "Reserve the washing machine diagnostic kit for the first available date."
- "Book an appliance diagnostic next Thursday at 11:30."

---

## Running Tests

```bash
node --test "examples/voltwood_repair_hub_agentified/tests/*.test.mjs"
```

---

## Building the Network (Advanced)

If you modify the agent configuration:

```bash
node skills/agentify-website/scripts/build_network.mjs \
  examples/voltwood_repair_hub_agentified/voltwood_repair_hub.hocon \
  --manifest examples/voltwood_repair_hub_agentified/agent-manifest.json
```

---

## Production Deployment

For production hosting on static HTTPS hosting, ensure:

1. Set `Access-Control-Allow-Origin: *` on:
   - `agent-manifest.json`
   - `voltwood_repair_hub.network.json`
   - `links.json`
   - `agent-mcp.json`
   - `.well-known/nsdeploy.json`
   - `.well-known/nsdeploy-agent.json`

2. Set CSP for sandbox worker:
   ```
   default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
   ```

3. Never publish API keys in hosted files

---

## References

- Main README: [README.md](./voltwood_repair_hub_agentified/README.md)
- Application folder: [voltwood_repair_hub_agentified/](./voltwood_repair_hub_agentified/)
