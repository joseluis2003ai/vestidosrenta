// Middleware para verificar usuario normal
const isAuthenticated = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    res.status(401).json({ 
        success: false, 
        message: 'No autorizado. Por favor inicia sesión.' 
    });
};

// Middleware para verificar administrador
const isAdmin = (req, res, next) => {
    if (req.session.admin) {
        return next();
    }
    res.status(401).json({ 
        success: false, 
        message: 'Acceso denegado. Solo para administradores.' 
    });
};

module.exports = {
    isAuthenticated,
    isAdmin
};