const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const Workshop = require("./Workshop");
const User = require("./User");

const Feedback = sequelize.define(
  "Feedback",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    workshop_id: { type: DataTypes.INTEGER, allowNull: false },
    aluno_id: { type: DataTypes.INTEGER, allowNull: false },
    comentario: { type: DataTypes.TEXT },
    nota: { type: DataTypes.INTEGER },
    criado_em: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: "feedbacks",
    timestamps: false,
  }
);

Feedback.belongsTo(Workshop, { as: "workshop", foreignKey: "workshop_id" });
Feedback.belongsTo(User, { as: "aluno", foreignKey: "aluno_id" });

module.exports = Feedback;
