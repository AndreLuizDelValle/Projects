const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false,
  }
);

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('Conexao com o banco de dados bem-sucedida.');
  } catch (error) {
    console.error('Erro ao conectar ao banco de dados:', error.message);
  }
}

module.exports = { sequelize, testConnection };
