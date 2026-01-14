const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /api/auth/register - Registro REAL
router.post('/register', authController.register);

// POST /api/auth/login - Login REAL
router.post('/login', authController.login);

// GET /api/auth/current-user - Obtener usuario actual
router.get('/current-user', authController.getCurrentUser);

// POST /api/auth/logout - Cerrar sesión
router.post('/logout', authController.logout);

// GET /api/auth/check-db - Verificar estado de BD
router.get('/check-db', authController.checkDB);

module.exports = router;