module.exports = (sequelize, DataTypes) => {
  return sequelize.define(
    'Vehicle',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      clientId: { type: DataTypes.INTEGER, allowNull: false },
      plate: { type: DataTypes.STRING, allowNull: false, unique: true },
      model: { type: DataTypes.STRING, allowNull: false },
      brand: { type: DataTypes.STRING, allowNull: false },
      year: { type: DataTypes.INTEGER, allowNull: true },
    },
    { tableName: 'vehicles' }
  );
};
