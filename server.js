require("dotenv").config();
const express = require("express");
const cors = require("cors");

const paymentRoutes = require("./routes/payment.routes");
const db = require("./db/fakeDb");

const app = express();

app.use(cors({ origin: "*" }));

// ========================================
// 🧠 WEBHOOK (MUST BE BEFORE express.json)
// ========================================
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  (req, res) => {
    try {
      const event = JSON.parse(req.body.toString());

      const eventType = event?.data?.attributes?.type;

      console.log("📩 Event:", eventType);

      if (eventType === "payment.paid") {
        const payment = event.data.attributes.data;

        const paymentIntentId =
          payment?.attributes?.payment_intent_id || payment?.id;

        console.log("💳 Payment Intent:", paymentIntentId);

        const record = db.findByPaymentIntent(paymentIntentId);

        if (record) {
          record.status = "paid";
          record.updatedAt = new Date();

          console.log("🎉 User paid:", record.userId);
        } else {
          console.log("⚠️ No record found:", paymentIntentId);
        }
      }

      if (eventType === "payment.failed") {
        console.log("❌ Payment failed received");
      }

      res.sendStatus(200);

    } catch (err) {
      console.error("Webhook error:", err.message);
      res.sendStatus(400);
    }
  }
);

// ========================================
// 🌐 NORMAL API ROUTES
// ========================================
app.use(express.json());
app.use("/api/payments", paymentRoutes);

// ========================================
// 🧪 HEALTH CHECK
// ========================================
app.get("/", (req, res) => {
  res.send("API running 🚀");
});

// ========================================
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
