const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = require('./user')(sequelize, DataTypes);
const Client = require('./client')(sequelize, DataTypes);
const Vehicle = require('./vehicle')(sequelize, DataTypes);
const Part = require('./part')(sequelize, DataTypes);
const Order = require('./order')(sequelize, DataTypes);
const OrderPart = require('./orderPart')(sequelize, DataTypes);
const OrderStatusHistory = require('./orderStatusHistory')(sequelize, DataTypes);

Client.hasMany(Vehicle, { foreignKey: 'clientId', as: 'vehicles' });
Vehicle.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

Client.hasMany(Order, { foreignKey: 'clientId', as: 'orders' });
Order.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

Vehicle.hasMany(Order, { foreignKey: 'vehicleId', as: 'orders' });
Order.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

Order.belongsToMany(Part, { through: OrderPart, foreignKey: 'orderId', otherKey: 'partId', as: 'parts' });
Part.belongsToMany(Order, { through: OrderPart, foreignKey: 'partId', otherKey: 'orderId', as: 'orders' });

Order.hasMany(OrderStatusHistory, { foreignKey: 'orderId', as: 'statusHistory' });
OrderStatusHistory.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

User.hasMany(OrderStatusHistory, { foreignKey: 'userId', as: 'statusChanges' });
OrderStatusHistory.belongsTo(User, { foreignKey: 'userId', as: 'changedBy' });

module.exports = {
  sequelize,
  User,
  Client,
  Vehicle,
  Part,
  Order,
  OrderPart,
  OrderStatusHistory,
};
