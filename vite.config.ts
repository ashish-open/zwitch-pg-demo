import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ mode }) => {
  // loadEnv loads .env, .env.local, etc. — prefix "" captures all vars (incl. ZWITCH_*)
  const env = loadEnv(mode, process.cwd(), "");

  return {
    base: "/",
    server: {
      host: "::",
      port: parseInt(process.env.PORT || "8080"),
      // No proxy needed — API is handled by the plugin below
    },
    plugins: [
      react(),
      {
        name: "zwitch-dev-api",
        configureServer(server) {
          server.middlewares.use("/api/create-payment-token", async (req, res) => {
            res.setHeader("Content-Type", "application/json");

            if (req.method !== "POST") {
              res.writeHead(405);
              return res.end(JSON.stringify({ error: "Method not allowed" }));
            }

            const { ZWITCH_ACCESS_KEY, ZWITCH_SECRET_KEY } = env;

            if (!ZWITCH_ACCESS_KEY || !ZWITCH_SECRET_KEY) {
              res.writeHead(500);
              return res.end(
                JSON.stringify({ error: "Add ZWITCH_ACCESS_KEY and ZWITCH_SECRET_KEY to .env.local" })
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

              const ct = response.headers.get("content-type") || "";
              const data = ct.includes("application/json")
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
              return res.end(
                JSON.stringify({ error: err instanceof Error ? err.message : "Internal server error" })
              );
            }
          });
        },
      },
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
