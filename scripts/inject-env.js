#!/usr/bin/env node

/**
 * Injects environment variables into index.html for Vercel deployment
 * This script replaces placeholders in the HTML with actual environment variable values
 */

const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '../services/frontend/index.html');
const apiBase = process.env.VITE_API_BASE || process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8080';

if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf8');
  
  // Replace the gateway-url meta tag
  html = html.replace(
    /<meta name="gateway-url"[^>]*>/,
    `<meta name="gateway-url" content="${apiBase}" id="gateway-url-meta" />`
  );
  
  // Update the script that sets window.__GATEWAY_URL__
  html = html.replace(
    /window\.__GATEWAY_URL__\s*=\s*[^;]+;/,
    `window.__GATEWAY_URL__ = '${apiBase}';`
  );
  
  fs.writeFileSync(indexPath, html, 'utf8');
  console.log(`✓ Injected API base URL: ${apiBase}`);
} else {
  console.error(`✗ index.html not found at ${indexPath}`);
  process.exit(1);
}

