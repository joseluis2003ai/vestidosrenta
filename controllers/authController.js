const User = require('../models/users');
const bcrypt = require('bcryptjs');

const authController = {
    // Registro de usuario REAL
    register: async (req, res) => {
        try {
            console.log('📥 REGISTRO REAL - Datos recibidos:', req.body);

            const { nombre, apellido, email, password, confirmPassword, telefono } = req.body;

            // Validaciones
            if (!nombre || !apellido || !email || !password || !confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: 'Nombre, apellido, email y contraseña son obligatorios'
                });
            }

            if (password !== confirmPassword) {
                return res.status(400).json({
                    success: false,
                    message: 'Las contraseñas no coinciden'
                });
            }

            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'La contraseña debe tener al menos 6 caracteres'
                });
            }

            // Verificar si el usuario ya existe
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'El email ya está registrado'
                });
            }

            // ✅ CREAR USUARIO EN BASE DE DATOS REAL
            const newUser = await User.create({
                nombre,
                apellido,
                email,
                password,
                telefono: telefono || null
            });

            console.log('✅ USUARIO CREADO EN BD REAL:', newUser);

            // Separar nombre completo para guardar en sesión
            const nombreCompleto = newUser.NombreCompleto || `${nombre} ${apellido}`;
            
            // Guardar usuario en sesión automáticamente después del registro
            req.session.user = {
                id: newUser.IdUsuario,
                nombreCompleto: nombreCompleto,
                email: newUser.Correo,
                rol: newUser.Rol || 'usuario'
            };

            res.json({
                success: true,
                message: '🎉 Usuario registrado exitosamente',
                user: req.session.user,
                redirectTo: '/index.html'
            });

        } catch (error) {
            console.error('❌ ERROR en registro real:', error);
            
            let errorMessage = 'Error del servidor';
            if (error.message.includes('email ya está registrado')) {
                errorMessage = 'El email ya está registrado';
            } else if (error.message.includes('base de datos')) {
                errorMessage = 'Error de conexión a la base de datos';
            }
            
            res.status(500).json({
                success: false,
                message: errorMessage
            });
        }
    },

    // Login REAL
    login: async (req, res) => {
        try {
            console.log('📥 LOGIN REAL - Datos recibidos:', req.body);

            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Email y contraseña son obligatorios'
                });
            }

            // ✅ BUSCAR USUARIO EN BASE DE DATOS REAL
            const user = await User.findByEmail(email);
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'Credenciales incorrectas'
                });
            }

            // Verificar contraseña - usar ContrasenaHash en lugar de Contraseña
            const isPasswordValid = await bcrypt.compare(password, user.ContrasenaHash);
            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: 'Credenciales incorrectas'
                });
            }

            console.log('✅ LOGIN EXITOSO EN BD REAL:', user);

            // Guardar usuario en sesión
            req.session.user = {
                id: user.IdUsuario,
                nombreCompleto: user.NombreCompleto,
                email: user.Correo,
                telefono: user.Telefono,
                rol: user.Rol || 'usuario',
                fechaRegistro: user.FechaRegistro
            };

            console.log('💾 Usuario guardado en sesión:', req.session.user);

            res.json({
                success: true,
                message: '🔑 Inicio de sesión exitoso',
                user: req.session.user,
                redirectTo: '/index.html'
            });

        } catch (error) {
            console.error('❌ ERROR en login real:', error);
            res.status(500).json({
                success: false,
                message: 'Error del servidor al iniciar sesión'
            });
        }
    },

    // Obtener usuario actual desde sesión
    getCurrentUser: async (req, res) => {
        try {
            if (req.session.user) {
                // Obtener información actualizada de la BD
                const userFromDB = await User.findById(req.session.user.id);
                
                if (userFromDB) {
                    // Actualizar sesión con datos de BD
                    req.session.user = {
                        ...req.session.user,
                        nombreCompleto: userFromDB.NombreCompleto,
                        email: userFromDB.Correo,
                        telefono: userFromDB.Telefono,
                        rol: userFromDB.Rol
                    };
                }
                
                res.json({
                    success: true,
                    user: req.session.user
                });
            } else {
                res.json({
                    success: false,
                    message: 'No hay usuario autenticado'
                });
            }
        } catch (error) {
            console.error('Error obteniendo usuario:', error);
            res.json({
                success: false,
                message: 'Error obteniendo usuario'
            });
        }
    },

    // Cerrar sesión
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
                    message: 'Sesión cerrada exitosamente'
                });
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error cerrando sesión'
            });
        }
    },

    // Verificar estado de la base de datos
    checkDB: async (req, res) => {
        try {
            const tableExists = await User.checkTableExists();
            
            // Verificar si hay usuarios
            let userCount = 0;
            if (tableExists) {
                const { connectDB, closeDB, sql } = require('../config/database');
                const pool = await connectDB();
                const result = await pool.request().query('SELECT COUNT(*) as count FROM Usuarios');
                userCount = result.recordset[0].count;
                await closeDB();
            }
            
            res.json({
                success: true,
                message: 'Estado de la base de datos',
                tableExists: tableExists,
                userCount: userCount,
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

module.exports = authController;