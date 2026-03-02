const { Op, col } = require('sequelize');
const { Part } = require('../models');

module.exports = {
  async create(req, res) {
    try {
      const { name, quantity, minQuantity, price } = req.body;
      if (!name) return res.status(400).json({ message: 'Nome da peca e obrigatorio.' });
      const part = await Part.create({
        name,
        quantity: quantity ?? 0,
        minQuantity: minQuantity ?? 0,
        price: price ?? 0,
      });
      return res.status(201).json(part);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao criar peca.' });
    }
  },

  async update(req, res) {
    try {
      const part = await Part.findByPk(req.params.id);
      if (!part) return res.status(404).json({ message: 'Peca nao encontrada.' });
      const { name, quantity, minQuantity, price } = req.body;
      part.name = name ?? part.name;
      if (quantity !== undefined) part.quantity = quantity;
      if (minQuantity !== undefined) part.minQuantity = minQuantity;
      if (price !== undefined) part.price = price;
      await part.save();
      return res.json(part);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao editar peca.' });
    }
  },

  async remove(req, res) {
    try {
      const part = await Part.findByPk(req.params.id);
      if (!part) return res.status(404).json({ message: 'Peca nao encontrada.' });
      await part.destroy();
      return res.status(204).send();
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao deletar peca.' });
    }
  },

  async list(req, res) {
    try {
      const where = {};
      if (req.query.lowStock === 'true') where.quantity = { [Op.lte]: col('minQuantity') };
      const parts = await Part.findAll({ where, order: [['name', 'ASC']] });
      return res.json(parts);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao listar pecas.' });
    }
  },
};
