const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.post('/', verifyToken, authorizeRoles('customer', 'admin'),
appointmentController.createAppointment);
router.get('/', verifyToken, appointmentController.getAppointments);
router.patch('/:id/cancel', verifyToken,
    appointmentController.cancelAppointment);

module.exports = router;