const Workshop = require('../models/Workshop');
const User = require('../models/User');

// POST /workshops  (criar oficina)
async function createWorkshop(req, res) {
  try {
    const {
      titulo,
      descricao,
      tema,
      horario_inicio,
      horario_fim,
      capacidade,
      tutor_id,
      professor_id,
    } = req.body;

    if (!titulo || !descricao || !tema || !horario_inicio || !horario_fim || !capacidade) {
      return res.status(400).json({
        message:
          'Campos obrigatórios: titulo, descricao, tema, horario_inicio, horario_fim, capacidade.',
      });
    }

    // Se for PROFESSOR logado, ele é o professor da oficina
    let finalProfessorId = professor_id;
    let finalTutorId = tutor_id;

    if (req.user.tipo === 'PROFESSOR') {
      finalProfessorId = req.user.id;
      if (!finalTutorId) {
        return res.status(400).json({ message: 'Informe o tutor_id ao criar a oficina.' });
      }
    }

    // Se for TUTOR logado, ele é o tutor da oficina
    if (req.user.tipo === 'TUTOR') {
      finalTutorId = req.user.id;
      if (!finalProfessorId) {
        return res.status(400).json({ message: 'Informe o professor_id ao criar a oficina.' });
      }
    }

    const oficina = await Workshop.create({
      titulo,
      descricao,
      tema,
      horario_inicio,
      horario_fim,
      capacidade,
      tutor_id: finalTutorId,
      professor_id: finalProfessorId,
    });

    return res.status(201).json({
      message: 'Oficina criada com sucesso.',
      oficina,
    });
  } catch (error) {
    console.error('Erro ao criar oficina:', error);
    return res.status(500).json({ message: 'Erro ao criar oficina.' });
  }
}

// GET /workshops  (listar oficinas ativas)
async function listWorkshops(req, res) {
  try {
    const oficinas = await Workshop.findAll({
      where: { ativo: true },
      include: [
        { model: User, as: 'tutor', attributes: ['id', 'nome', 'email'] },
        { model: User, as: 'professor', attributes: ['id', 'nome', 'email'] },
      ],
    });

    return res.json(oficinas);
  } catch (error) {
    console.error('Erro ao listar oficinas:', error);
    return res.status(500).json({ message: 'Erro ao listar oficinas.' });
  }
}

// GET /workshops/:id
async function getWorkshopById(req, res) {
  try {
    const { id } = req.params;

    const oficina = await Workshop.findOne({
      where: { id, ativo: true },
      include: [
        { model: User, as: 'tutor', attributes: ['id', 'nome', 'email'] },
        { model: User, as: 'professor', attributes: ['id', 'nome', 'email'] },
      ],
    });

    if (!oficina) {
      return res.status(404).json({ message: 'Oficina não encontrada.' });
    }

    return res.json(oficina);
  } catch (error) {
    console.error('Erro ao buscar oficina:', error);
    return res.status(500).json({ message: 'Erro ao buscar oficina.' });
  }
}

// PUT /workshops/:id
async function updateWorkshop(req, res) {
  try {
    const { id } = req.params;
    const { titulo, descricao, tema, horario_inicio, horario_fim, capacidade, tutor_id } = req.body;

    const oficina = await Workshop.findByPk(id);

    if (!oficina || !oficina.ativo) {
      return res.status(404).json({ message: 'Oficina não encontrada.' });
    }

    // Regra simples: só professor/tutor dono da oficina pode editar
    if (req.user.tipo === 'PROFESSOR' && oficina.professor_id !== req.user.id) {
      return res.status(403).json({ message: 'Você não pode editar esta oficina.' });
    }

    if (req.user.tipo === 'TUTOR' && oficina.tutor_id !== req.user.id) {
      return res.status(403).json({ message: 'Você não pode editar esta oficina.' });
    }

    await oficina.update({
      titulo: titulo ?? oficina.titulo,
      descricao: descricao ?? oficina.descricao,
      tema: tema ?? oficina.tema,
      horario_inicio: horario_inicio ?? oficina.horario_inicio,
      horario_fim: horario_fim ?? oficina.horario_fim,
      capacidade: capacidade ?? oficina.capacidade,
      tutor_id: tutor_id ?? oficina.tutor_id,
    });

    return res.json({ message: 'Oficina atualizada com sucesso.', oficina });
  } catch (error) {
    console.error('Erro ao atualizar oficina:', error);
    return res.status(500).json({ message: 'Erro ao atualizar oficina.' });
  }
}

// DELETE /workshops/:id  (soft delete)
async function deleteWorkshop(req, res) {
  try {
    const { id } = req.params;

    const oficina = await Workshop.findByPk(id);

    if (!oficina || !oficina.ativo) {
      return res.status(404).json({ message: 'Oficina não encontrada.' });
    }

    if (req.user.tipo === 'PROFESSOR' && oficina.professor_id !== req.user.id) {
      return res.status(403).json({ message: 'Você não pode excluir esta oficina.' });
    }

    if (req.user.tipo === 'TUTOR' && oficina.tutor_id !== req.user.id) {
      return res.status(403).json({ message: 'Você não pode excluir esta oficina.' });
    }

    oficina.ativo = false;
    await oficina.save();

    return res.json({ message: 'Oficina desativada com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir oficina:', error);
    return res.status(500).json({ message: 'Erro ao excluir oficina.' });
  }
}

module.exports = {
  createWorkshop,
  listWorkshops,
  getWorkshopById,
  updateWorkshop,
  deleteWorkshop,
};
