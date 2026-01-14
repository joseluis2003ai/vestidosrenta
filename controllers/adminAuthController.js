const Admin = require('../models/admin');
const bcrypt = require('bcryptjs');

const adminAuthController = {
    // Login de administrador
    login: async (req, res) => {
        try {
            console.log('📥 LOGIN ADMIN - Body recibido:', req.body);
            
            // Verificar que req.body existe
            if (!req.body) {
                return res.status(400).json({
                    success: false,
                    message: 'No se recibieron datos'
                });
            }

            const { email, password } = req.body;

            // Validaciones
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Email y contraseña son obligatorios'
                });
            }

            // ✅ BUSCAR ADMINISTRADOR EN BASE DE DATOS
            const admin = await Admin.findByEmail(email);
            if (!admin) {
                return res.status(401).json({
                    success: false,
                    message: 'Credenciales incorrectas'
                });
            }

            // Verificar contraseña
            const isPasswordValid = await bcrypt.compare(password, admin.Contraseña);
            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: 'Credenciales incorrectas'
                });
            }

            console.log('✅ LOGIN ADMIN EXITOSO:', admin);

            // Guardar administrador en sesión
            req.session.admin = {
                id: admin.IdAdmin,
                nombre: admin.Nombre,
                email: admin.Email,
                rol: admin.Rol || 'admins'
            };

            console.log('💾 Administrador guardado en sesión:', req.session.admin);

            res.json({
                success: true,
                message: '🔑 Inicio de sesión como administrador exitoso',
                admin: req.session.admin,
                redirectTo: '/admin/dashboard.html'
            });

        } catch (error) {
            console.error('❌ ERROR en login admin:', error);
            res.status(500).json({
                success: false,
                message: 'Error del servidor al iniciar sesión'
            });
        }
    },

    // Obtener administrador actual desde sesión
    getCurrentAdmin: async (req, res) => {
        try {
            if (req.session.admin) {
                // Obtener información actualizada de la BD
                const adminFromDB = await Admin.findById(req.session.admin.id);
                
                if (adminFromDB) {
                    // Actualizar sesión con datos de BD
                    req.session.admin = {
                        ...req.session.admin,
                        nombre: adminFromDB.Nombre,
                        email: adminFromDB.Email,
                        rol: adminFromDB.Rol
                    };
                }
                
                res.json({
                    success: true,
                    admin: req.session.admin
                });
            } else {
                res.json({
                    success: false,
                    message: 'No hay administrador autenticado'
                });
            }
        } catch (error) {
            console.error('Error obteniendo administrador:', error);
            res.json({
                success: false,
                message: 'Error obteniendo administrador'
            });
        }
    },

    // Cerrar sesión de administrador
    logout: async (req, res) => {
        try {
            req.session.destroy((err) => {
                if (err) {
                    console.error('Error destruyendo sesión:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error cerrando sesión'
                    });
                }
                
                res.json({
                    success: true,
                    message: 'Sesión de administrador cerrada exitosamente'
                });
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error cerrando sesión'
            });
        }
    },

    // Verificar estado de la base de datos para admin
    checkDB: async (req, res) => {
        try {
            const tableExists = await Admin.checkTableExists();
            
            res.json({
                success: true,
                message: 'Estado de la base de datos (admins)',
                adminTableExists: tableExists,
                database: 'Conectado a SQL Server'
            });
        } catch (error) {
            res.json({
                success: false,
                message: 'Error conectando a la base de datos',
                error: error.message
            });
        }
    }
};

module.exports = adminAuthController;