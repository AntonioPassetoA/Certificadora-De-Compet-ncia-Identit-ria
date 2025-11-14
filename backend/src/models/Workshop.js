const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Workshop = sequelize.define(
  'Workshop',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    titulo: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    tema: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    horario_inicio: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    horario_fim: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    capacidade: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    tutor_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    professor_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    ativo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    criado_em: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'workshops',
    timestamps: false,
  }
);

// Relação com User (pra depois mostrar nome do tutor/professor)
Workshop.belongsTo(User, { as: 'tutor', foreignKey: 'tutor_id' });
Workshop.belongsTo(User, { as: 'professor', foreignKey: 'professor_id' });

module.exports = Workshop;
