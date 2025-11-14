const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Workshop = require('./Workshop');

const Enrollment = sequelize.define(
  'Enrollment',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    aluno_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    workshop_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    data_inscricao: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    status: {
      type: DataTypes.ENUM('INSCRITO', 'CANCELADO'),
      allowNull: false,
      defaultValue: 'INSCRITO',
    },
  },
  {
    tableName: 'enrollments', // mesma tabela que você criou no MySQL
    timestamps: false,
  }
);

// Relações (pra facilitar includes depois)
Enrollment.belongsTo(User, { as: 'aluno', foreignKey: 'aluno_id' });
Enrollment.belongsTo(Workshop, { as: 'workshop', foreignKey: 'workshop_id' });

module.exports = Enrollment;
