const Enrollment = require("../models/Enrollment");
const Workshop = require("../models/Workshop");

// POST /workshops/:id/enroll
// Aluno se inscreve em uma oficina
async function enrollInWorkshop(req, res) {
  try {
    const workshopId = req.params.id;
    const alunoId = req.user.id;

    // Garantia extra (a rota já usa permit('ALUNO'), mas não custa checar)
    if (req.user.tipo !== "ALUNO") {
      return res
        .status(403)
        .json({ message: "Apenas alunos podem se inscrever em oficinas." });
    }

    // Verifica se a oficina existe e está ativa
    const workshop = await Workshop.findOne({
      where: { id: workshopId, ativo: true },
    });

    if (!workshop) {
      return res
        .status(404)
        .json({ message: "Oficina não encontrada ou inativa." });
    }

    // Verifica se o aluno já está inscrito
    const jaInscrito = await Enrollment.findOne({
      where: {
        aluno_id: alunoId,
        workshop_id: workshopId,
        status: "INSCRITO",
      },
    });

    if (jaInscrito) {
      return res
        .status(409)
        .json({ message: "Você já está inscrito nesta oficina." });
    }

    // Verifica se ainda há vagas (capacidade)
    const inscritosAtivos = await Enrollment.count({
      where: {
        workshop_id: workshopId,
        status: "INSCRITO",
      },
    });

    if (inscritosAtivos >= workshop.capacidade) {
      return res
        .status(400)
        .json({ message: "Não há vagas disponíveis para esta oficina." });
    }

    const inscricao = await Enrollment.create({
      aluno_id: alunoId,
      workshop_id: workshopId,
    });

    return res.status(201).json({
      message: "Inscrição realizada com sucesso.",
      inscricao,
    });
  } catch (error) {
    console.error("Erro ao inscrever aluno na oficina:", error);
    return res
      .status(500)
      .json({ message: "Erro ao realizar inscrição na oficina." });
  }
}

module.exports = {
  enrollInWorkshop,
  // listar alunos inscritos em uma oficina
  async listStudentsInWorkshop(req, res) {
    try {
      const workshopId = req.params.id;

      // Só tutors ou professores podem acessar
      if (
        !req.user ||
        (req.user.tipo !== "TUTOR" && req.user.tipo !== "PROFESSOR")
      ) {
        return res.status(403).json({ message: "Acesso negado." });
      }

      // Opcional: validar que o tutor requisitante é tutor da oficina (se for TUTOR)
      if (req.user.tipo === "TUTOR") {
        const Workshop = require("../models/Workshop");
        const oficina = await Workshop.findByPk(workshopId);
        if (!oficina)
          return res.status(404).json({ message: "Oficina não encontrada." });
        if (oficina.tutor_id !== req.user.id) {
          return res
            .status(403)
            .json({ message: "Você só pode acessar suas próprias oficinas." });
        }
      }

      const alunos = await Enrollment.findAll({
        where: { workshop_id: workshopId, status: "INSCRITO" },
        include: [
          {
            model: require("../models/User"),
            as: "aluno",
            attributes: ["id", "nome", "email"],
          },
        ],
      });

      return res.json(alunos);
    } catch (error) {
      console.error("Erro ao listar alunos inscritos:", error);
      return res
        .status(500)
        .json({ message: "Erro ao listar alunos inscritos." });
    }
  },
};
