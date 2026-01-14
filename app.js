require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

const { testConnection } = require('./config/database');

// Importar rutas
const authRoutes = require('./routes/auth');
const adminAuthRoutes = require('./routes/adminAuth'); 
const requestLogger = require('./middleware/logger');// ← Mover aquí la importación

const app = express();

// Configuración CORS para permitir solicitudes desde el frontend
app.use(cors({
    origin: 'http://localhost:' + (process.env.PORT || 3000),
    credentials: true
}));

// Middlewares IMPORTANTES: Estos deben ir ANTES de las rutas
app.use(express.json()); 
app.use(requestLogger);// ← ESTO ES CLAVE para parsear JSON
app.use(express.urlencoded({ extended: true })); // ← Para formularios

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Configuración de sesiones
app.use(session({
    secret: process.env.JWT_SECRET || 'aura-dresses-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 24 * 60 * 60 * 1000 // 24 horas
    }
}));

// Usar rutas de autenticación (DESPUÉS de los middleware)
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminAuthRoutes); // ← AHORA SÍ, después de express.json()

// Rutas principales para servir HTML
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/registro.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'registro.html'));
});

app.get('/Sesion.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'Sesion.html'));
});

// Rutas para administrador
app.get('/admin', (req, res) => {
    res.redirect('/admin/login.html');
});

app.get('/admin/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin', 'login.html'));
});

app.get('/admin/dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin', 'dashboard.html'));
});

// Ruta de prueba de conexión a BD
app.get('/api/test-db', async (req, res) => {
    const dbStatus = await testConnection();
    res.json({ 
        success: dbStatus, 
        message: dbStatus ? '✅ Servidor y BD funcionando' : '❌ Error en conexión a BD',
        database: process.env.DB_DATABASE,
        timestamp: new Date().toISOString()
    });
});

// Ruta de health check
app.get('/api/health', async (req, res) => {
    const dbStatus = await testConnection();
    res.json({
        status: dbStatus ? 'healthy' : 'unhealthy',
        database: dbStatus ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

// Inicializar la aplicación
const initializeApp = async () => {
    console.log('🔄 Inicializando aplicación...');
    
    // Probar conexión a BD
    const dbConnected = await testConnection();
    
    if (dbConnected) {
        console.log('✅ Aplicación inicializada correctamente');
        console.log('👤 Sistema de autenticación LISTO');
        console.log('👑 Sistema de administración LISTO');
    } else {
        console.log('⚠️  Aplicación iniciada con problemas de BD');
    }
};

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
    console.log('🎉 ===================================');
    console.log('🚀 SISTEMA DE AUTENTICACIÓN ACTIVADO');
    console.log(`🌐 URL: http://localhost:${PORT}`);
    console.log('🎉 ===================================');
    console.log('\n🔗 Enlaces para probar:');
    console.log(`   ✅ Test Conexión BD: http://localhost:${PORT}/api/test-db`);
    console.log(`   ✅ Estado BD: http://localhost:${PORT}/api/auth/check-db`);
    console.log(`   📝 Registro: http://localhost:${PORT}/registro.html`);
    console.log(`   🔐 Login Usuario: http://localhost:${PORT}/Sesion.html`);
    console.log(`   👑 Login Admin: http://localhost:${PORT}/admin/login.html`);
    console.log(`   📊 Dashboard Admin: http://localhost:${PORT}/admin/dashboard.html`);
    
    await initializeApp();
});