// Local dev API server — mirrors /api/create-payment-token for Vite dev
// Run: npm run dev:api
// Reads credentials from .env.local via --env-file flag (Node 20.6+)

import http from "http";

const PORT = 3001;

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Content-Type", "application/json");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    return res.end();
  }

  if (req.url === "/api/create-payment-token" && req.method === "POST") {
    const { ZWITCH_ACCESS_KEY, ZWITCH_SECRET_KEY } = process.env;

    if (!ZWITCH_ACCESS_KEY || !ZWITCH_SECRET_KEY) {
      res.writeHead(500);
      return res.end(
        JSON.stringify({ error: "Set ZWITCH_ACCESS_KEY and ZWITCH_SECRET_KEY in .env.local" })
      );
    }

    const orderId = `demo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      const response = await fetch("https://api.zwitch.io/v1/pg/payment_token", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${ZWITCH_ACCESS_KEY}:${ZWITCH_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: 1,
          currency: "INR",
          name: "Demo User",
          email_id: "demo@zwitch.io",
          contact_number: "9999999999",
          merchant_order_id: orderId,
        }),
      });

      // Zwitch can return plain text on auth/env mismatch — guard before .json()
      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : { error: await response.text() };

      if (!response.ok) {
        res.writeHead(response.status);
        return res.end(JSON.stringify({ error: data.error || "Token creation failed" }));
      }

      res.writeHead(200);
      return res.end(JSON.stringify({ token: data.id }));
    } catch (err) {
      res.writeHead(500);
      return res.end(JSON.stringify({ error: err.message }));
    }
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, () => {
  console.log(`\n✅  Zwitch local API  →  http://localhost:${PORT}/api/create-payment-token`);
  console.log(`   Reading credentials from .env.local\n`);
});
