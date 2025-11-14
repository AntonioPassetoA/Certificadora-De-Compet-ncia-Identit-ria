const express = require('express');
const router = express.Router();

const workshopController = require('../controllers/workshopController');
const enrollmentController = require('../controllers/enrollmentController');
const attendanceController = require('../controllers/attendanceController');
const { autenticarToken, permit } = require('../middlewares/authMiddleware');

// Criar oficina (Professor ou Tutor)
router.post(
  '/',
  autenticarToken,
  permit('PROFESSOR', 'TUTOR'),
  workshopController.createWorkshop
);

// Listar oficinas
router.get('/', autenticarToken, workshopController.listWorkshops);

// Buscar oficina por ID
router.get('/:id', autenticarToken, workshopController.getWorkshopById);

// Atualizar oficina
router.put(
  '/:id',
  autenticarToken,
  permit('PROFESSOR', 'TUTOR'),
  workshopController.updateWorkshop
);

// Desativar oficina
router.delete(
  '/:id',
  autenticarToken,
  permit('PROFESSOR', 'TUTOR'),
  workshopController.deleteWorkshop
);

// Inscrição de aluno
router.post(
  '/:id/enroll',
  autenticarToken,
  permit('ALUNO'),
  enrollmentController.enrollInWorkshop
);

// ✅ Registrar frequência (TUTOR ou PROFESSOR)
router.post(
  '/:id/attendance',
  autenticarToken,
  permit('TUTOR', 'PROFESSOR'),
  attendanceController.registerAttendance
);

// ✅ Listar frequência da oficina
router.get(
  '/:id/attendance',
  autenticarToken,
  permit('TUTOR', 'PROFESSOR'),
  attendanceController.listAttendanceByWorkshop
);

module.exports = router;
