const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboardController');
const { autenticarToken } = require('../middlewares/authMiddleware');

// GET /dashboard/me
router.get('/me', autenticarToken, dashboardController.getMyDashboard);

module.exports = router;
