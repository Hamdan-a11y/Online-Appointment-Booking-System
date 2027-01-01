const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.post('/', verifyToken, authorizeRoles('customer', 'admin'),
appointmentController.createAppointment);
router.get('/', verifyToken, appointmentController.getAppointments);
router.patch('/:id/cancel', verifyToken,
    appointmentController.cancelAppointment);
router.get('/:id/', verifyToken,
    appointmentController.getAppointmentById);
router.delete('/:id/', verifyToken,
    appointmentController.cancelAppointment);
router.put('/:id', verifyToken,
    appointmentController.updateAppointment);
module.exports = router;