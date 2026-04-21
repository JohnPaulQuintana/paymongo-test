const { createCheckoutSession } = require("../services/paymongo.service");

exports.createCheckout = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "Missing userId" });
    }

    const session = await createCheckoutSession(userId);
    console.log(session)
    res.json(session);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: "Failed to create checkout" });
  }
};