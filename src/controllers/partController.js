const { Op, col } = require('sequelize');
const { Part } = require('../models');

function toPartResponse(part) {
  const json = part.toJSON ? part.toJSON() : part;
  return {
    ...json,
    nome: json.name,
    quantidade: json.quantity,
    quantidadeMinima: json.minQuantity,
    valor: Number(json.price),
  };
}

module.exports = {
  async create(req, res) {
    try {
      const name = req.body.name ?? req.body.nome;
      const quantity = req.body.quantity ?? req.body.quantidade;
      const minQuantity = req.body.minQuantity ?? req.body.quantidadeMinima;
      const price = req.body.price ?? req.body.valor;
      if (!name) return res.status(400).json({ message: 'Part name is required.' });
      const part = await Part.create({
        name,
        quantity: quantity ?? 0,
        minQuantity: minQuantity ?? 0,
        price: price ?? 0,
      });
      return res.status(201).json(toPartResponse(part));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to create part.' });
    }
  },

  async update(req, res) {
    try {
      const part = await Part.findByPk(req.params.id);
      if (!part) return res.status(404).json({ message: 'Part not found.' });
      const name = req.body.name ?? req.body.nome;
      const quantity = req.body.quantity ?? req.body.quantidade;
      const minQuantity = req.body.minQuantity ?? req.body.quantidadeMinima;
      const price = req.body.price ?? req.body.valor;
      part.name = name ?? part.name;
      if (quantity !== undefined) part.quantity = quantity;
      if (minQuantity !== undefined) part.minQuantity = minQuantity;
      if (price !== undefined) part.price = price;
      await part.save();
      return res.json(toPartResponse(part));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to update part.' });
    }
  },

  async remove(req, res) {
    try {
      const part = await Part.findByPk(req.params.id);
      if (!part) return res.status(404).json({ message: 'Part not found.' });
      await part.destroy();
      return res.status(204).send();
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to delete part.' });
    }
  },

  async list(req, res) {
    try {
      const where = {};
      if (req.query.lowStock === 'true') where.quantity = { [Op.lte]: col('minQuantity') };
      const parts = await Part.findAll({ where, order: [['name', 'ASC']] });
      return res.json(parts.map(toPartResponse));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to list parts.' });
    }
  },
};
