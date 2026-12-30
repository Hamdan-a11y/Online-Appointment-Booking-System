const express = require('express');
const router = express.Router();
const availabilityController = require('../controllers/availabilityController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.post('/', verifyToken, authorizeRoles('admin', 'provider'), availabilityController.setAvailability);
router.get('/:id/slots', availabilityController.getAvailableSlots);

module.exports = router;