/**
 * server.cjs — Miden gRPC-web CORS proxy (plain Node.js)
 * Run: node server.cjs
 */

const http  = require("http");
const https = require("https");

const TARGET_HOST = "rpc.testnet.miden.io";
const TARGET_PORT = 443;
const PROXY_PORT  = 9090;

http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "*");
  res.setHeader("Access-Control-Expose-Headers", "*");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  console.log(`→ ${req.method} ${req.url} [${req.headers["content-type"] || "no-ct"}]`);

  const chunks = [];
  req.on("data", chunk => chunks.push(chunk));
  req.on("end", () => {
    const body = Buffer.concat(chunks);

    // Fix content-type: grpc-web requires application/grpc-web+proto
    const reqHeaders = { ...req.headers };
    reqHeaders["host"] = TARGET_HOST;
    reqHeaders["origin"] = `https://${TARGET_HOST}`;

    if (reqHeaders["content-type"] === "application/grpc") {
      reqHeaders["content-type"] = "application/grpc-web+proto";
    }
    if (reqHeaders["accept"] === "application/grpc") {
      reqHeaders["accept"] = "application/grpc-web+proto";
    }
    reqHeaders["content-length"] = body.length;
    // Remove encoding headers that break binary streaming
    delete reqHeaders["accept-encoding"];
    delete reqHeaders["transfer-encoding"];

    const options = {
      hostname: TARGET_HOST,
      port:     TARGET_PORT,
      path:     req.url,
      method:   req.method,
      headers:  reqHeaders,
    };

    const proxyReq = https.request(options, (proxyRes) => {
      const headers = Object.assign({}, proxyRes.headers, {
        "access-control-allow-origin":   "*",
        "access-control-expose-headers": "*",
      });
      // Remove transfer-encoding to avoid chunked issues
      delete headers["transfer-encoding"];

      res.writeHead(proxyRes.statusCode, headers);
      proxyRes.pipe(res);
    });

    proxyReq.on("error", (err) => {
      console.error("Proxy error:", err.message);
      if (!res.headersSent) {
        res.writeHead(502);
        res.end(err.message);
      }
    });

    if (body.length > 0) proxyReq.write(body);
    proxyReq.end();
  });

}).listen(PROXY_PORT, () => {
  console.log(`✅ Miden proxy running on http://localhost:${PROXY_PORT}`);
  console.log(`   Forwarding → https://${TARGET_HOST}`);
  console.log(`   Keep this running while using KdenPayroll`);
});
