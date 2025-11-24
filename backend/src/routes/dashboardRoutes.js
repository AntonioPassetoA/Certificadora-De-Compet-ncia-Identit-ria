const express = require("express");
const router = express.Router();

const dashboardController = require("../controllers/dashboardController");
const { autenticarToken, permit } = require("../middlewares/authMiddleware");
const reportController = require("../controllers/reportController");

// GET /dashboard/me
router.get("/me", autenticarToken, dashboardController.getMyDashboard);

// GET /dashboard/reports  (PROFESSOR only)
router.get(
  "/reports",
  autenticarToken,
  permit("PROFESSOR"),
  reportController.getReportsForProfessor
);

module.exports = router;
