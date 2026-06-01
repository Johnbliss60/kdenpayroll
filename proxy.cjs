/**
 * proxy.cjs
 * 
 * Run this in a second terminal: node proxy.cjs
 * It proxies gRPC-web requests from the browser to rpc.testnet.miden.io,
 * adding CORS headers so the browser can submit proven transactions.
 */

const http = require("http");
const https = require("https");

const TARGET_HOST = "rpc.testnet.miden.io";
const TARGET_PORT = 443;
const PROXY_PORT  = 9090;

http.createServer((req, res) => {
  // Handle CORS preflight
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Expose-Headers", "*");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  console.log(`→ ${req.method} ${req.url}`);

  const options = {
    hostname: TARGET_HOST,
    port:     TARGET_PORT,
    path:     req.url,
    method:   req.method,
    headers: {
      ...req.headers,
      host: TARGET_HOST,
    },
  };

  const proxy = https.request(options, (targetRes) => {
    const headers = {
      ...targetRes.headers,
      "Access-Control-Allow-Origin":   "*",
      "Access-Control-Expose-Headers": "*",
    };
    res.writeHead(targetRes.statusCode, headers);
    targetRes.pipe(res);
  });

  proxy.on("error", (err) => {
    console.error("Proxy error:", err.message);
    res.writeHead(502);
    res.end(`Proxy error: ${err.message}`);
  });

  req.pipe(proxy);

}).listen(PROXY_PORT, () => {
  console.log(`✅ Miden gRPC proxy running on http://localhost:${PROXY_PORT}`);
  console.log(`   Forwarding → https://${TARGET_HOST}`);
});
