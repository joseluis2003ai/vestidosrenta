const express = require('express');
const router = express.Router();
const adminAuthController = require('../controllers/adminAuthController');
const { isAdmin } = require('../middleware/authMiddleware');

// POST /api/admin/login - Login de administrador
router.post('/login', adminAuthController.login);

// GET /api/admin/current-admin - Obtener administrador actual
router.get('/current-admin', adminAuthController.getCurrentAdmin);

// POST /api/admin/logout - Cerrar sesión
router.post('/logout', adminAuthController.logout);

// GET /api/admin/check-db - Verificar estado de BD
router.get('/check-db', adminAuthController.checkDB);

module.exports = router;