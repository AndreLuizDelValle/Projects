module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Order',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      clientId: { type: DataTypes.INTEGER, allowNull: false },
      vehicleId: { type: DataTypes.INTEGER, allowNull: false },
      problemDescription: { type: DataTypes.TEXT, allowNull: false },
      diagnosis: { type: DataTypes.TEXT, allowNull: true },
      laborValue: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      totalValue: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      status: {
        type: DataTypes.ENUM('em_analise', 'aguardando_peca', 'em_reparo', 'finalizado', 'entregue'),
        allowNull: false,
        defaultValue: 'em_analise',
      },
      paid: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      paymentDate: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: 'orders' }
  );
};
