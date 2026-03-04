const { Order, Client, Vehicle, Part, OrderPart, OrderStatusHistory } = require('../models');

const VALID_STATUSES = ['em_analise', 'aguardando_peca', 'em_reparo', 'finalizado', 'entregue'];

async function recalculateOrderTotal(orderId, transaction) {
  const [items, order] = await Promise.all([
    OrderPart.findAll({ where: { orderId }, transaction }),
    Order.findByPk(orderId, { transaction }),
  ]);
  const partsTotal = items.reduce((acc, i) => acc + Number(i.quantity || 0) * Number(i.unitPrice || 0), 0);
  const total = partsTotal + Number(order?.laborValue || 0);
  await Order.update({ totalValue: total }, { where: { id: orderId }, transaction });
}

module.exports = {
  async create(req, res) {
    const transaction = await Order.sequelize.transaction();
    try {
      const clientId = req.body.clientId;
      const vehicleId = req.body.vehicleId;
      const problemDescription = req.body.problemDescription ?? req.body.descricao;
      const diagnosis = req.body.diagnosis ?? req.body.diagnostico;
      const laborValue = req.body.laborValue ?? req.body.maoDeObra ?? req.body.total ?? 0;
      const parts = req.body.parts;
      if (!clientId || !vehicleId || !problemDescription) {
        await transaction.rollback();
        return res.status(400).json({ message: 'clientId, vehicleId, and problemDescription are required.' });
      }

      const [client, vehicle] = await Promise.all([
        Client.findByPk(clientId, { transaction }),
        Vehicle.findByPk(vehicleId, { transaction }),
      ]);
      if (!client) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Client not found.' });
      }
      if (!vehicle) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Vehicle not found.' });
      }

      const order = await Order.create(
        { clientId, vehicleId, problemDescription, diagnosis, laborValue: Number(laborValue) || 0 },
        { transaction }
      );

      if (Array.isArray(parts)) {
        for (const item of parts) {
          const partId = item.partId ?? item.pecaId;
          const quantity = item.quantity ?? item.quantidade;
          if (!partId || !quantity || quantity <= 0) continue;
          const part = await Part.findByPk(partId, { transaction });
          if (!part) continue;
          if (part.quantity < quantity) throw new Error(`Insufficient stock for part ${part.name}.`);

          await OrderPart.create(
            { orderId: order.id, partId, quantity, unitPrice: part.price },
            { transaction }
          );
          part.quantity -= quantity;
          await part.save({ transaction });
        }
      }

      await recalculateOrderTotal(order.id, transaction);
      await OrderStatusHistory.create(
        { orderId: order.id, userId: req.user?.id || null, status: 'em_analise', note: 'Order created.' },
        { transaction }
      );

      await transaction.commit();
      const created = await Order.findByPk(order.id, {
        include: [
          { model: Client, as: 'client' },
          { model: Vehicle, as: 'vehicle' },
          { model: Part, as: 'parts' },
          { model: OrderStatusHistory, as: 'statusHistory' },
        ],
      });

      const json = created.toJSON();
      if (Array.isArray(parts)) {
        json.parts = parts
          .map((x) => ({
            partId: x.partId ?? x.pecaId,
            quantity: x.quantity ?? x.quantidade,
          }))
          .filter((x) => x.partId && x.quantity);
      }
      return res.status(201).json(json);
    } catch (error) {
      await transaction.rollback();
      console.error(error);
      return res.status(500).json({ message: 'Failed to create order.', error: error.message });
    }
  },

  async update(req, res) {
    const transaction = await Order.sequelize.transaction();
    try {
      const order = await Order.findByPk(req.params.id, { transaction });
      if (!order) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Order not found.' });
      }

      const { problemDescription, diagnosis, laborValue, status, paid, paymentDate } = req.body;
      const previous = order.status;
      if (problemDescription !== undefined) order.problemDescription = problemDescription;
      if (diagnosis !== undefined) order.diagnosis = diagnosis;
      if (laborValue !== undefined) order.laborValue = Number(laborValue) || 0;
      if (paid !== undefined) order.paid = paid;
      if (paymentDate !== undefined) order.paymentDate = paymentDate;
      if (status !== undefined) {
        if (!VALID_STATUSES.includes(status)) {
          await transaction.rollback();
          return res.status(400).json({ message: 'Invalid status.' });
        }
        order.status = status;
      }

      await order.save({ transaction });
      await recalculateOrderTotal(order.id, transaction);

      if (status && status !== previous) {
        await OrderStatusHistory.create(
          {
            orderId: order.id,
            userId: req.user?.id || null,
            status,
            note: `Status changed from ${previous} to ${status}.`,
          },
          { transaction }
        );
      }

      await transaction.commit();
      const updated = await Order.findByPk(order.id, {
        include: [{ model: Client, as: 'client' }, { model: Vehicle, as: 'vehicle' }, { model: Part, as: 'parts' }],
      });
      return res.json(updated);
    } catch (error) {
      await transaction.rollback();
      console.error(error);
      return res.status(500).json({ message: 'Failed to update order.', error: error.message });
    }
  },

  async remove(req, res) {
    const transaction = await Order.sequelize.transaction();
    try {
      const order = await Order.findByPk(req.params.id, { transaction });
      if (!order) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Order not found.' });
      }
      await OrderPart.destroy({ where: { orderId: order.id }, transaction });
      await OrderStatusHistory.destroy({ where: { orderId: order.id }, transaction });
      await order.destroy({ transaction });
      await transaction.commit();
      return res.status(204).send();
    } catch (error) {
      await transaction.rollback();
      console.error(error);
      return res.status(500).json({ message: 'Failed to delete order.' });
    }
  },

  async list(req, res) {
    try {
      const where = {};
      if (req.query.status) where.status = req.query.status;
      if (req.query.clientId) where.clientId = req.query.clientId;
      if (req.query.vehicleId) where.vehicleId = req.query.vehicleId;
      const orders = await Order.findAll({
        where,
        include: [{ model: Client, as: 'client' }, { model: Vehicle, as: 'vehicle' }],
        order: [['createdAt', 'DESC']],
      });
      return res.json(orders);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to list orders.' });
    }
  },

  async getById(req, res) {
    try {
      const order = await Order.findByPk(req.params.id, {
        include: [
          { model: Client, as: 'client' },
          { model: Vehicle, as: 'vehicle' },
          { model: Part, as: 'parts' },
          { model: OrderStatusHistory, as: 'statusHistory' },
        ],
      });
      if (!order) return res.status(404).json({ message: 'Order not found.' });
      return res.json(order);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to fetch order.' });
    }
  },
};
