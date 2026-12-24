#!/usr/bin/env node

/**
 * Voltwood Repair Hub - HTTP Server with CORS Support
 * 
 * Serves the static Voltwood Repair Hub application with proper CORS headers
 * for the agent runtime to function correctly.
 * 
 * Usage:
 *   node server.js [--site voltwood|permitpilot] [--port PORT] [--host HOST]
 * 
 * Environment variables:
 *   PORT (default: 8084)
 *   HOST (default: 0.0.0.0)
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Configuration
const PORT = parseInt(process.env.PORT || '8084');
const HOST = process.env.HOST || '0.0.0.0';
const SITES = {
  voltwood: {
    name: 'Voltwood Repair Hub',
    directory: path.join(__dirname, 'voltwood_repair_hub_agentified'),
  },
  permitpilot: {
    name: 'PermitPilot',
    directory: path.join(__dirname, 'permitpilot_agentified'),
  },
};

// Parse command line arguments
let host = HOST;
let port = PORT;
let site = 'voltwood';

for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i] === '--port') {
    port = parseInt(process.argv[i + 1]);
    i++;
  } else if (process.argv[i] === '--host') {
    host = process.argv[i + 1];
    i++;
  } else if (process.argv[i] === '--site') {
    site = process.argv[i + 1];
    i++;
  }
}
if (!Object.hasOwn(SITES, site)) {
  console.error(`Unknown site "${site}". Choose voltwood or permitpilot.`);
  process.exit(1);
}
const SERVE_DIR = SITES[site].directory;

// CORS headers for agent runtime
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// Content types mapping
const CONTENT_TYPES = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200, CORS_HEADERS);
    res.end();
    return;
  }

  // Add CORS headers to all responses
  Object.entries(CORS_HEADERS).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  // Determine file path
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const filePath = path.join(SERVE_DIR, pathname === '/' ? 'index.html' : pathname);
  
  // Security: prevent directory traversal
  const resolvedPath = path.resolve(filePath);
  if (!resolvedPath.startsWith(path.resolve(SERVE_DIR))) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  // Check if file exists
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    // Read and serve file
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 Server Error');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = CONTENT_TYPES[ext] || 'application/octet-stream';

      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    });
  });
});

server.listen(port, host, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log(`║   ${SITES[site].name.padEnd(36)} ║`);
  console.log('╚════════════════════════════════════════╝\n');
  console.log(`📍 Server Address: http://${host}:${port}/`);
  console.log(`📍 Local Access:   http://127.0.0.1:${port}/`);
  console.log(`📁 Serving:        ${SERVE_DIR}\n`);
  console.log('✅ CORS headers enabled for agent runtime');
  console.log(`✅ Ready to use ${SITES[site].name}\n`);
  console.log('Open in your browser: http://127.0.0.1:' + port);
  console.log('Press Ctrl+C to stop the server\n');
});

// Handle server errors
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Error: Port ${port} is already in use`);
    console.error('Try a different port: node server.js --port 8085\n');
  } else {
    console.error('\n❌ Server error:', err.message, '\n');
  }
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Shutting down server...');
  server.close(() => {
    console.log('✅ Server stopped\n');
    process.exit(0);
  });
});
