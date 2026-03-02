const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    'User',
    {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
      name: { type: DataTypes.STRING, allowNull: false },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      passwordHash: { type: DataTypes.STRING, allowNull: false },
      role: {
        type: DataTypes.ENUM('admin', 'funcionario'),
        allowNull: false,
        defaultValue: 'funcionario',
      },
    },
    {
      tableName: 'users',
      hooks: {
        beforeCreate: async (user) => {
          const salt = await bcrypt.genSalt(10);
          user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
        },
        beforeUpdate: async (user) => {
          if (!user.changed('passwordHash')) return;
          const salt = await bcrypt.genSalt(10);
          user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
        },
      },
    }
  );

  User.prototype.checkPassword = async function checkPassword(password) {
    return bcrypt.compare(password, this.passwordHash);
  };

  return User;
};
