const { Client, Order } = require('../models');

function toClientResponse(client) {
  const json = client.toJSON ? client.toJSON() : client;
  return {
    ...json,
    nome: json.name,
    telefone: json.phone,
    cpfCnpj: json.document,
  };
}

module.exports = {
  async create(req, res) {
    try {
      const name = req.body.name ?? req.body.nome;
      const phone = req.body.phone ?? req.body.telefone;
      const document = req.body.document ?? req.body.cpfCnpj;
      if (!name) return res.status(400).json({ message: 'Name is required.' });
      const client = await Client.create({ name, phone, document });
      return res.status(201).json(toClientResponse(client));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to create client.' });
    }
  },

  async update(req, res) {
    try {
      const client = await Client.findByPk(req.params.id);
      if (!client) return res.status(404).json({ message: 'Client not found.' });
      const name = req.body.name ?? req.body.nome;
      const phone = req.body.phone ?? req.body.telefone;
      const document = req.body.document ?? req.body.cpfCnpj;
      client.name = name ?? client.name;
      client.phone = phone ?? client.phone;
      client.document = document ?? client.document;
      await client.save();
      return res.json(toClientResponse(client));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to update client.' });
    }
  },

  async remove(req, res) {
    try {
      const client = await Client.findByPk(req.params.id);
      if (!client) return res.status(404).json({ message: 'Client not found.' });
      await client.destroy();
      return res.status(204).send();
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to delete client.' });
    }
  },

  async list(_req, res) {
    try {
      const clients = await Client.findAll({ order: [['name', 'ASC']] });
      return res.json(clients.map(toClientResponse));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to list clients.' });
    }
  },

  async history(req, res) {
    try {
      const client = await Client.findByPk(req.params.id);
      if (!client) return res.status(404).json({ message: 'Client not found.' });
      const orders = await Order.findAll({ where: { clientId: req.params.id }, order: [['createdAt', 'DESC']] });
      return res.json({ client: toClientResponse(client), orders });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to fetch client history.' });
    }
  },
};
