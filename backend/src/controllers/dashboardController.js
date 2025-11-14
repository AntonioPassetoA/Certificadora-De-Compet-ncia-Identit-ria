const Workshop = require('../models/Workshop');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

async function getMyDashboard(req, res) {
  try {
    const userId = req.user.id;
    const tipo = req.user.tipo;

    if (tipo === 'ALUNO') {
      const inscricoes = await Enrollment.findAll({
        where: { aluno_id: userId, status: 'INSCRITO' },
        include: [
          {
            model: Workshop,
            as: 'workshop',
          },
        ],
      });

      return res.json({
        tipo: 'ALUNO',
        mensagem: 'Painel do aluno',
        inscricoes,
      });
    }

    if (tipo === 'TUTOR') {
      const oficinas = await Workshop.findAll({
        where: { tutor_id: userId, ativo: true },
      });

      return res.json({
        tipo: 'TUTOR',
        mensagem: 'Painel do tutor',
        oficinas,
      });
    }

    if (tipo === 'PROFESSOR') {
      const oficinas = await Workshop.findAll({
        where: { professor_id: userId, ativo: true },
      });

      return res.json({
        tipo: 'PROFESSOR',
        mensagem: 'Painel do professor',
        oficinas,
      });
    }

    return res.status(400).json({ message: 'Tipo de usuário inválido.' });
  } catch (error) {
    console.error('Erro ao montar dashboard:', error);
    return res
      .status(500)
      .json({ message: 'Erro ao montar painel do usuário.' });
  }
}

module.exports = {
  getMyDashboard,
};
