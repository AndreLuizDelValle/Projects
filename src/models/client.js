module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Client',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
      phone: { type: DataTypes.STRING, allowNull: true },
      document: { type: DataTypes.STRING, allowNull: true },
    },
    { tableName: 'clients' }
  );
};
