const { Vehicle, Order, Client } = require('../models');

module.exports = {
  async create(req, res) {
    try {
      const { clientId, plate, model, brand, year } = req.body;
      if (!clientId || !plate || !model || !brand) {
        return res.status(400).json({ message: 'clientId, placa, modelo e marca sao obrigatorios.' });
      }
      const client = await Client.findByPk(clientId);
      if (!client) return res.status(404).json({ message: 'Cliente nao encontrado.' });

      const existing = await Vehicle.findOne({ where: { plate } });
      if (existing) return res.status(409).json({ message: 'Veiculo com esta placa ja existe.' });

      const vehicle = await Vehicle.create({ clientId, plate, model, brand, year });
      return res.status(201).json(vehicle);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao criar veiculo.' });
    }
  },

  async update(req, res) {
    try {
      const vehicle = await Vehicle.findByPk(req.params.id);
      if (!vehicle) return res.status(404).json({ message: 'Veiculo nao encontrado.' });
      const { plate, model, brand, year } = req.body;
      if (plate && plate !== vehicle.plate) {
        const existing = await Vehicle.findOne({ where: { plate } });
        if (existing) return res.status(409).json({ message: 'Veiculo com esta placa ja existe.' });
        vehicle.plate = plate;
      }
      vehicle.model = model ?? vehicle.model;
      vehicle.brand = brand ?? vehicle.brand;
      vehicle.year = year ?? vehicle.year;
      await vehicle.save();
      return res.json(vehicle);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao editar veiculo.' });
    }
  },

  async remove(req, res) {
    try {
      const vehicle = await Vehicle.findByPk(req.params.id);
      if (!vehicle) return res.status(404).json({ message: 'Veiculo nao encontrado.' });
      await vehicle.destroy();
      return res.status(204).send();
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao deletar veiculo.' });
    }
  },

  async listByClient(req, res) {
    try {
      const client = await Client.findByPk(req.params.clientId);
      if (!client) return res.status(404).json({ message: 'Cliente nao encontrado.' });
      const vehicles = await Vehicle.findAll({ where: { clientId: req.params.clientId }, order: [['createdAt', 'DESC']] });
      return res.json(vehicles);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao listar veiculos do cliente.' });
    }
  },

  async history(req, res) {
    try {
      const vehicle = await Vehicle.findByPk(req.params.id);
      if (!vehicle) return res.status(404).json({ message: 'Veiculo nao encontrado.' });
      const orders = await Order.findAll({ where: { vehicleId: req.params.id }, order: [['createdAt', 'DESC']] });
      return res.json({ vehicle, orders });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao buscar historico do veiculo.' });
    }
  },
};
