const { Client, Order } = require('../models');

module.exports = {
  async create(req, res) {
    try {
      const { name, phone, document } = req.body;
      if (!name) return res.status(400).json({ message: 'Nome e obrigatorio.' });
      const client = await Client.create({ name, phone, document });
      return res.status(201).json(client);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao criar cliente.' });
    }
  },

  async update(req, res) {
    try {
      const client = await Client.findByPk(req.params.id);
      if (!client) return res.status(404).json({ message: 'Cliente nao encontrado.' });
      const { name, phone, document } = req.body;
      client.name = name ?? client.name;
      client.phone = phone ?? client.phone;
      client.document = document ?? client.document;
      await client.save();
      return res.json(client);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao editar cliente.' });
    }
  },

  async remove(req, res) {
    try {
      const client = await Client.findByPk(req.params.id);
      if (!client) return res.status(404).json({ message: 'Cliente nao encontrado.' });
      await client.destroy();
      return res.status(204).send();
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao deletar cliente.' });
    }
  },

  async list(_req, res) {
    try {
      const clients = await Client.findAll({ order: [['name', 'ASC']] });
      return res.json(clients);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao listar clientes.' });
    }
  },

  async history(req, res) {
    try {
      const client = await Client.findByPk(req.params.id);
      if (!client) return res.status(404).json({ message: 'Cliente nao encontrado.' });
      const orders = await Order.findAll({ where: { clientId: req.params.id }, order: [['createdAt', 'DESC']] });
      return res.json({ client, orders });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao buscar historico do cliente.' });
    }
  },
};
