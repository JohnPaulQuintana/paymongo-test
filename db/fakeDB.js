const payments = [];

module.exports = {
  payments,

  createPayment: (data) => {
    const payment = {
      ...data,
      createdAt: data.createdAt || new Date(),
      updatedAt: new Date(),
    };

    payments.push(payment);
    return payment;
  },

  findByCheckoutId: (id) => {
    return payments.find((p) => p.checkoutSessionId === id);
  },

  findByUserId: (userId) => {
    return payments
      .filter((p) => p.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  },

  markPaid: (checkoutId) => {
    const p = payments.find((p) => p.checkoutSessionId === checkoutId);

    if (p) {
      p.status = "paid";
      p.updatedAt = new Date();
    }

    return p;
  },

  findByPaymentIntent: (id) => {
    return payments.find((p) => p.paymentIntentId === id);
  },

  updatePayment: (checkoutId, updates) => {
    const p = payments.find((p) => p.checkoutSessionId === checkoutId);

    if (!p) return null;

    Object.assign(p, updates);
    p.updatedAt = new Date();

    return p;
  },
};