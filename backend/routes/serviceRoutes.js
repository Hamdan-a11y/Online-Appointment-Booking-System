const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { verifyToken, authorizeRoles } =  require('../middleware/authMiddleware');

router.get('/', serviceController.getAllServices);
router.get('/:id', serviceController.getServiceById);
router.post('/',  verifyToken, authorizeRoles('admin'),
serviceController.createService);
router.put('/:id', verifyToken, authorizeRoles('admin'),
serviceController.updateService);
router.delete('/:id', verifyToken, authorizeRoles('admin'),
serviceController.deleteService);

module.exports = router;