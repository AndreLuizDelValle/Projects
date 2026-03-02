const { Router } = require('express');
const authMiddleware = require('../middleware/auth');
const requireRole = require('../middleware/role');
const authController = require('../controllers/authController');
const clientController = require('../controllers/clientController');
const vehicleController = require('../controllers/vehicleController');
const partController = require('../controllers/partController');
const orderController = require('../controllers/orderController');
const financeController = require('../controllers/financeController');

const router = Router();

router.post('/auth/login', authController.login);
router.post('/auth/register', authMiddleware, requireRole('admin'), authController.register);

router.use(authMiddleware);

router.put('/auth/change-password', authController.changePassword);

router.post('/clients', clientController.create);
router.get('/clients', clientController.list);
router.put('/clients/:id', clientController.update);
router.delete('/clients/:id', clientController.remove);
router.get('/clients/:id/history', clientController.history);

router.post('/vehicles', vehicleController.create);
router.put('/vehicles/:id', vehicleController.update);
router.delete('/vehicles/:id', vehicleController.remove);
router.get('/clients/:clientId/vehicles', vehicleController.listByClient);
router.get('/vehicles/:id/history', vehicleController.history);

router.post('/parts', requireRole('admin'), partController.create);
router.get('/parts', partController.list);
router.put('/parts/:id', requireRole('admin'), partController.update);
router.delete('/parts/:id', requireRole('admin'), partController.remove);

router.post('/orders', orderController.create);
router.get('/orders', orderController.list);
router.get('/orders/:id', orderController.getById);
router.put('/orders/:id', orderController.update);
router.delete('/orders/:id', orderController.remove);

router.get('/finance/summary', requireRole('admin'), financeController.summary);
router.get('/finance/daily', requireRole('admin'), financeController.daily);
router.get('/finance/paid', financeController.filterPaid);

module.exports = router;
