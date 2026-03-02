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
      const { clientId, vehicleId, problemDescription, diagnosis, laborValue, parts } = req.body;
      if (!clientId || !vehicleId || !problemDescription) {
        await transaction.rollback();
        return res.status(400).json({ message: 'clientId, vehicleId e descricao do problema sao obrigatorios.' });
      }

      const [client, vehicle] = await Promise.all([
        Client.findByPk(clientId, { transaction }),
        Vehicle.findByPk(vehicleId, { transaction }),
      ]);
      if (!client) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Cliente nao encontrado.' });
      }
      if (!vehicle) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Veiculo nao encontrado.' });
      }

      const order = await Order.create(
        { clientId, vehicleId, problemDescription, diagnosis, laborValue: Number(laborValue) || 0 },
        { transaction }
      );

      if (Array.isArray(parts)) {
        for (const item of parts) {
          const { partId, quantity } = item;
          if (!partId || !quantity || quantity <= 0) continue;
          const part = await Part.findByPk(partId, { transaction });
          if (!part) continue;
          if (part.quantity < quantity) throw new Error(`Estoque insuficiente para peca ${part.name}.`);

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
        { orderId: order.id, userId: req.user?.id || null, status: 'em_analise', note: 'Ordem criada.' },
        { transaction }
      );

      await transaction.commit();
      const created = await Order.findByPk(order.id, {
        include: [{ model: Client, as: 'client' }, { model: Vehicle, as: 'vehicle' }, { model: Part, as: 'parts' }],
      });
      return res.status(201).json(created);
    } catch (error) {
      await transaction.rollback();
      console.error(error);
      return res.status(500).json({ message: 'Erro ao criar ordem.', error: error.message });
    }
  },

  async update(req, res) {
    const transaction = await Order.sequelize.transaction();
    try {
      const order = await Order.findByPk(req.params.id, { transaction });
      if (!order) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Ordem nao encontrada.' });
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
          return res.status(400).json({ message: 'Status invalido.' });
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
            note: `Status alterado de ${previous} para ${status}.`,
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
      return res.status(500).json({ message: 'Erro ao editar ordem.', error: error.message });
    }
  },

  async remove(req, res) {
    const transaction = await Order.sequelize.transaction();
    try {
      const order = await Order.findByPk(req.params.id, { transaction });
      if (!order) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Ordem nao encontrada.' });
      }
      await OrderPart.destroy({ where: { orderId: order.id }, transaction });
      await OrderStatusHistory.destroy({ where: { orderId: order.id }, transaction });
      await order.destroy({ transaction });
      await transaction.commit();
      return res.status(204).send();
    } catch (error) {
      await transaction.rollback();
      console.error(error);
      return res.status(500).json({ message: 'Erro ao deletar ordem.' });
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
      return res.status(500).json({ message: 'Erro ao listar ordens.' });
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
      if (!order) return res.status(404).json({ message: 'Ordem nao encontrada.' });
      return res.json(order);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao buscar ordem.' });
    }
  },
};
