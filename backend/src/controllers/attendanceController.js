const Attendance = require('../models/Attendance');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// POST /workshops/:id/attendance
// Tutor (ou professor) registra presença de um aluno em uma oficina
async function registerAttendance(req, res) {
  try {
    const workshopId = req.params.id;
    const { aluno_id, data_encontro, presente } = req.body;

    if (!aluno_id || !data_encontro) {
      return res.status(400).json({
        message: 'Informe aluno_id e data_encontro (AAAA-MM-DD).',
      });
    }

    // Verifica se o aluno está inscrito nessa oficina
    const enrollment = await Enrollment.findOne({
      where: {
        aluno_id,
        workshop_id: workshopId,
        status: 'INSCRITO',
      },
    });

    if (!enrollment) {
      return res
        .status(404)
        .json({ message: 'Aluno não está inscrito nesta oficina.' });
    }

    const registro = await Attendance.create({
      enrollment_id: enrollment.id,
      data_encontro,
      presente: presente !== false, // default true se não enviado
    });

    return res.status(201).json({
      message: 'Presença registrada com sucesso.',
      registro,
    });
  } catch (error) {
    console.error('Erro ao registrar frequência:', error);
    return res
      .status(500)
      .json({ message: 'Erro ao registrar frequência.' });
  }
}

// GET /workshops/:id/attendance
// Listar presenças de uma oficina (para professor/tutor)
async function listAttendanceByWorkshop(req, res) {
  try {
    const workshopId = req.params.id;

    const registros = await Attendance.findAll({
      include: [
        {
          model: Enrollment,
          as: 'enrollment',
          where: { workshop_id: workshopId },
          include: [
            {
              model: User,
              as: 'aluno',
              attributes: ['id', 'nome', 'email'],
            },
          ],
        },
      ],
      order: [['data_encontro', 'ASC']],
    });

    return res.json(registros);
  } catch (error) {
    console.error('Erro ao listar frequência:', error);
    return res
      .status(500)
      .json({ message: 'Erro ao listar frequência.' });
  }
}

module.exports = {
  registerAttendance,
  listAttendanceByWorkshop,
};
