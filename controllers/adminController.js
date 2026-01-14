const { poolPromise } = require('../config/database');

const adminController = {
    // Dashboard principal
    dashboard: async (req, res) => {
        try {
            console.log('Accediendo al dashboard - Admin:', req.session.adminName);
            
            // Obtener estadísticas
            const pool = await poolPromise;
            let stats = {};
            
            try {
                // Contar vestidos (si tienes tabla Vestidos)
                const vestidosResult = await pool.request()
                    .query('SELECT COUNT(*) as total FROM Vestidos');
                stats.totalVestidos = vestidosResult.recordset[0].total || 0;
            } catch (e) {
                stats.totalVestidos = 0;
                console.log('Tabla Vestidos no encontrada');
            }
            
            try {
                // Contar usuarios (si tienes tabla Usuarios)
                const usuariosResult = await pool.request()
                    .query('SELECT COUNT(*) as total FROM Usuarios');
                stats.totalUsuarios = usuariosResult.recordset[0].total || 0;
            } catch (e) {
                stats.totalUsuarios = 0;
                console.log('Tabla Usuarios no encontrada');
            }

            res.render('admin/dashboard', {
                title: 'Panel de Control',
                adminName: req.session.adminName,
                adminRole: req.session.adminRole,
                adminEmail: req.session.adminEmail,
                stats: stats,
                layout: false
            });
        } catch (error) {
            console.error('Error en dashboard:', error);
            res.render('admin/dashboard', {
                title: 'Panel de Control',
                adminName: req.session.adminName,
                error: 'Error al cargar datos',
                layout: false
            });
        }
    },

    // Perfil del admin
    profile: (req, res) => {
        res.render('admin/profile', {
            title: 'Mi Perfil',
            adminName: req.session.adminName,
            adminEmail: req.session.adminEmail,
            adminRole: req.session.adminRole,
            layout: false
        });
    }
};

module.exports = adminController;