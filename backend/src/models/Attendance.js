const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Enrollment = require('./Enrollment');

const Attendance = sequelize.define(
  'Attendance',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    enrollment_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    data_encontro: {
      type: DataTypes.DATEONLY, // só a data (AAAA-MM-DD)
      allowNull: false,
    },
    presente: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: 'attendance', // mesma tabela que criamos no MySQL
    timestamps: false,
  }
);

Attendance.belongsTo(Enrollment, {
  as: 'enrollment',
  foreignKey: 'enrollment_id',
});

module.exports = Attendance;
