const Workshop = require("../models/Workshop");
const Enrollment = require("../models/Enrollment");
const Attendance = require("../models/Attendance");
const Feedback = require("../models/Feedback");
const { sequelize } = require("../config/database");

// GET /dashboard/reports  (PROFESSOR)
async function getReportsForProfessor(req, res) {
  try {
    const professorId = req.user.id;

    // Buscar oficinas do professor
    const oficinas = await Workshop.findAll({
      where: { professor_id: professorId, ativo: true },
    });

    const results = [];

    for (const ofi of oficinas) {
      const totalEnrollments = await Enrollment.count({
        where: { workshop_id: ofi.id },
      });
      const totalAttendance = await Attendance.count({
        include: [
          {
            model: Enrollment,
            as: "enrollment",
            where: { workshop_id: ofi.id },
          },
        ],
      });

      const avgFeedbackRow = await Feedback.sequelize.query(
        "SELECT AVG(nota) as avg_nota FROM feedbacks WHERE workshop_id = ? AND nota IS NOT NULL",
        { replacements: [ofi.id], type: Feedback.sequelize.QueryTypes.SELECT }
      );

      const avgNota =
        (avgFeedbackRow && avgFeedbackRow[0] && avgFeedbackRow[0].avg_nota) ||
        null;

      results.push({
        workshop_id: ofi.id,
        titulo: ofi.titulo,
        total_enrollments: totalEnrollments,
        total_attendance: totalAttendance,
        avg_feedback:
          avgNota !== null ? Number(parseFloat(avgNota).toFixed(2)) : null,
      });
    }

    return res.json({ professor_id: professorId, reports: results });
  } catch (error) {
    console.error("Erro ao gerar relatórios:", error);
    return res.status(500).json({ message: "Erro ao gerar relatórios." });
  }
}

module.exports = {
  getReportsForProfessor,
};
