const axios = require("axios");

const PAYMONGO_SECRET = process.env.PAYMONGO_SECRET;

const getAuth = () => {
  return Buffer.from(PAYMONGO_SECRET + ":").toString("base64");
};

exports.createCheckoutSession = async (userId, amount) => {
  const response = await axios.post(
    "https://api.paymongo.com/v1/checkout_sessions",
    {
      data: {
        attributes: {
          line_items: [
            {
              currency: "PHP",
              amount: amount,
              name: "Test Product",
              quantity: 1,
            },
          ],
          payment_method_types: ["gcash", "card"],

          metadata: {
            userId,
            amount,
          },

          success_url: `myapp://success?userId=${userId}`,
          cancel_url: `myapp://cancel?userId=${userId}`,
        },
      },
    },
    {
      headers: {
        Authorization: `Basic ${getAuth()}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};