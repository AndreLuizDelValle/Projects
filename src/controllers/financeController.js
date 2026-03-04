const { Op, fn, col } = require('sequelize');
const { Order } = require('../models');

module.exports = {
  async summary(req, res) {
    try {
      const where = { paid: true };
      const { from, to } = req.query;
      if (from || to) {
        where.paymentDate = {};
        if (from) where.paymentDate[Op.gte] = from;
        if (to) where.paymentDate[Op.lte] = to;
      }
      const total = await Order.sum('totalValue', { where });
      return res.json({ total: total || 0, from: from || null, to: to || null });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to generate finance summary.' });
    }
  },

  async daily(req, res) {
    try {
      const where = { paid: true };
      const { from, to } = req.query;
      if (from || to) {
        where.paymentDate = {};
        if (from) where.paymentDate[Op.gte] = from;
        if (to) where.paymentDate[Op.lte] = to;
      }
      const results = await Order.findAll({
        attributes: [[fn('DATE', col('paymentDate')), 'day'], [fn('SUM', col('totalValue')), 'total']],
        where,
        group: [fn('DATE', col('paymentDate'))],
        order: [[fn('DATE', col('paymentDate')), 'ASC']],
      });
      return res.json(results);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to calculate daily revenue.' });
    }
  },

  async filterPaid(req, res) {
    try {
      const paid = req.query.paid === 'true';
      const orders = await Order.findAll({ where: { paid }, order: [['paymentDate', 'DESC']] });
      return res.json(orders);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to filter orders by payment status.' });
    }
  },
};
