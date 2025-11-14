const { Sequelize } = require('sequelize');
require('dotenv').config();

console.log('DB_USER carregado:', `"${process.env.DB_USER}"`);
console.log('DB_PASSWORD carregado:', `"${process.env.DB_PASSWORD}"`);

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    logging: false,
  }
);

module.exports = sequelize;
