// routes/comentarios.js
const express = require('express');
const router = express.Router();
const { obtenerComentarios, agregarComentario } = require('../controllers/comentariosController');

router.get('/comentarios', obtenerComentarios);
router.post('/comentarios', agregarComentario);

module.exports = router;