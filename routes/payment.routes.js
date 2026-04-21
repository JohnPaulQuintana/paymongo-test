const express = require("express");
const router = express.Router();

const { createCheckoutSession } = require("../services/paymongo.service");
const db = require("../db/fakeDb");

// ✅ CREATE CHECKOUT
router.post("/checkout", async (req, res) => {
  try {
    const { userId, amount } = req.body;

    if (!userId || !amount) {
      return res.status(400).json({ error: "Missing userId or amount" });
    }
    const amountInCentavos = amount * 100;
    const checkout = await createCheckoutSession(userId, amountInCentavos);

    const checkoutId = checkout.data.id;

    const paymentIntentId =
      checkout?.data?.attributes?.payment_intent?.id || null;

    db.createPayment({
      userId,
      checkoutSessionId: checkoutId,
      paymentIntentId,
      status: "pending",
      amountInCentavos,
      currency: "PHP",
      metadata: { userId },
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    res.json({
      checkoutUrl: checkout.data.attributes.checkout_url,
      checkoutId,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Checkout failed" });
  }
});

// ✅ VERIFY PAYMENT
router.get("/verify", (req, res) => {
  const { userId } = req.query;

  const payments = db.payments.filter((p) => p.userId === userId);

  if (!payments.length) {
    return res.json({ status: "none" });
  }

  const latest = payments.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  )[0];

  return res.json({
    status: latest.status,
    payment: latest,
  });
});

router.get("/user/:userId", (req, res) => {
  const { userId } = req.params;

  const payments = db.payments.filter((p) => p.userId === userId);

  if (!payments.length) {
    return res.json({
      userId,
      payments: [],
      status: "no-record",
    });
  }

  // sort latest first
  const sorted = payments.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );

  const latest = sorted[0];

  res.json({
    userId,
    status: latest.status,
    latestPayment: latest,
    payments: sorted,
  });
});

module.exports = router;
