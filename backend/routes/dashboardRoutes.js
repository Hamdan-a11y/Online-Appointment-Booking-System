const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken, authorizeRoles } = 
require('../middleware/authMiddleware');

router.get('/', verifyToken, authorizeRoles('admin'),
dashboardController.getStats);

module.exports = router;