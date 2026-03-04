const { Vehicle, Order, Client } = require('../models');

function toVehicleResponse(vehicle) {
  const json = vehicle.toJSON ? vehicle.toJSON() : vehicle;
  return {
    ...json,
    placa: json.plate,
    modelo: json.model,
    marca: json.brand,
    ano: json.year,
  };
}

module.exports = {
  async create(req, res) {
    try {
      const clientId = req.body.clientId;
      const plate = req.body.plate ?? req.body.placa;
      const model = req.body.model ?? req.body.modelo;
      const brand = req.body.brand ?? req.body.marca;
      const year = req.body.year ?? req.body.ano;
      if (!clientId || !plate || !model || !brand) {
        return res.status(400).json({ message: 'clientId, plate, model, and brand are required.' });
      }
      const client = await Client.findByPk(clientId);
      if (!client) return res.status(404).json({ message: 'Client not found.' });

      const existing = await Vehicle.findOne({ where: { plate } });
      if (existing) return res.status(409).json({ message: 'A vehicle with this plate already exists.' });

      const vehicle = await Vehicle.create({ clientId, plate, model, brand, year });
      return res.status(201).json(toVehicleResponse(vehicle));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to create vehicle.' });
    }
  },

  async update(req, res) {
    try {
      const vehicle = await Vehicle.findByPk(req.params.id);
      if (!vehicle) return res.status(404).json({ message: 'Vehicle not found.' });
      const plate = req.body.plate ?? req.body.placa;
      const model = req.body.model ?? req.body.modelo;
      const brand = req.body.brand ?? req.body.marca;
      const year = req.body.year ?? req.body.ano;
      if (plate && plate !== vehicle.plate) {
        const existing = await Vehicle.findOne({ where: { plate } });
        if (existing) return res.status(409).json({ message: 'A vehicle with this plate already exists.' });
        vehicle.plate = plate;
      }
      vehicle.model = model ?? vehicle.model;
      vehicle.brand = brand ?? vehicle.brand;
      vehicle.year = year ?? vehicle.year;
      await vehicle.save();
      return res.json(toVehicleResponse(vehicle));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to update vehicle.' });
    }
  },

  async remove(req, res) {
    try {
      const vehicle = await Vehicle.findByPk(req.params.id);
      if (!vehicle) return res.status(404).json({ message: 'Vehicle not found.' });
      await vehicle.destroy();
      return res.status(204).send();
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to delete vehicle.' });
    }
  },

  async listByClient(req, res) {
    try {
      const client = await Client.findByPk(req.params.clientId);
      if (!client) return res.status(404).json({ message: 'Client not found.' });
      const vehicles = await Vehicle.findAll({ where: { clientId: req.params.clientId }, order: [['createdAt', 'DESC']] });
      return res.json(vehicles.map(toVehicleResponse));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to list client vehicles.' });
    }
  },

  async history(req, res) {
    try {
      const vehicle = await Vehicle.findByPk(req.params.id);
      if (!vehicle) return res.status(404).json({ message: 'Vehicle not found.' });
      const orders = await Order.findAll({ where: { vehicleId: req.params.id }, order: [['createdAt', 'DESC']] });
      return res.json({ vehicle: toVehicleResponse(vehicle), orders });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to fetch vehicle history.' });
    }
  },
};
