export default async function handler(req, res) {
  // CORS for local dev
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { ZWITCH_ACCESS_KEY, ZWITCH_SECRET_KEY } = process.env;

  if (!ZWITCH_ACCESS_KEY || !ZWITCH_SECRET_KEY) {
    return res.status(500).json({ error: "Payment gateway credentials not configured on server" });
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

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : { error: await response.text() };

    if (!response.ok) {
      console.error("[zwitch] token creation failed:", data);
      return res.status(response.status).json({ error: data.error || "Token creation failed" });
    }

    // response.id is the flat token ID per Zwitch docs — no nesting
    return res.status(200).json({ token: data.id });
  } catch (err) {
    console.error("[zwitch] unexpected error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
