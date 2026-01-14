const { connectDB, closeDB, sql } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
    // Crear usuario en la base de datos REAL
    static async create(userData) {
        let pool;
        try {
            pool = await connectDB();
            
            // Encriptar contraseña
            const hashedPassword = await bcrypt.hash(userData.password, 10);
            
            const request = pool.request();
            request.input('NombreCompleto', sql.NVarChar(100), `${userData.nombre} ${userData.apellido}`);
            request.input('Correo', sql.NVarChar(100), userData.email);
            request.input('ContrasenaHash', sql.NVarChar(255), hashedPassword);
            request.input('Telefono', sql.NVarChar(15), userData.telefono || null);
            request.input('Rol', sql.NVarChar(20), 'usuario'); // Valor por defecto
            request.input('Activo', sql.Bit, 1); // Usuario activo por defecto
            
            const result = await request.query(`
                INSERT INTO Usuarios (NombreCompleto, Correo, ContrasenaHash, Telefono, Rol, FechaRegistro, Activo)
                OUTPUT INSERTED.IdUsuario, INSERTED.NombreCompleto, INSERTED.Correo, INSERTED.Rol
                VALUES (@NombreCompleto, @Correo, @ContrasenaHash, @Telefono, @Rol, GETDATE(), @Activo)
            `);
            
            console.log('✅ USUARIO INSERTADO EN BD REAL:', result.recordset[0]);
            return result.recordset[0];
            
        } catch (error) {
            console.error('❌ ERROR insertando usuario en BD:', error);
            
            // Manejar errores específicos de SQL Server
            if (error.number === 2627) { // Violación de unique key
                throw new Error('El email ya está registrado');
            } else if (error.number === 547) { // Error de FK
                throw new Error('Error de integridad referencial');
            } else {
                throw new Error('Error de base de datos: ' + error.message);
            }
        } finally {
            if (pool) {
                await closeDB();
            }
        }
    }

    // Buscar usuario por email en BD REAL
    static async findByEmail(email) {
        let pool;
        try {
            pool = await connectDB();
            
            const request = pool.request();
            request.input('Correo', sql.NVarChar(100), email);
            
            const result = await request.query(`
                SELECT 
                    IdUsuario, 
                    NombreCompleto, 
                    Correo, 
                    ContrasenaHash, 
                    Telefono,
                    Rol,
                    FechaRegistro,
                    Activo
                FROM Usuarios 
                WHERE Correo = @Correo AND Activo = 1
            `);
            
            return result.recordset[0];
            
        } catch (error) {
            console.error('❌ ERROR buscando usuario:', error);
            throw error;
        } finally {
            if (pool) {
                await closeDB();
            }
        }
    }

    // Buscar usuario por ID
    static async findById(id) {
        let pool;
        try {
            pool = await connectDB();
            
            const request = pool.request();
            request.input('IdUsuario', sql.Int, id);
            
            const result = await request.query(`
                SELECT 
                    IdUsuario, 
                    NombreCompleto, 
                    Correo, 
                    Telefono,
                    Rol,
                    FechaRegistro
                FROM Usuarios 
                WHERE IdUsuario = @IdUsuario AND Activo = 1
            `);
            
            return result.recordset[0];
            
        } catch (error) {
            console.error('❌ ERROR buscando usuario por ID:', error);
            throw error;
        } finally {
            if (pool) {
                await closeDB();
            }
        }
    }

    // Verificar si la tabla existe
    static async checkTableExists() {
        let pool;
        try {
            pool = await connectDB();
            
            const result = await pool.request().query(`
                SELECT TABLE_NAME 
                FROM INFORMATION_SCHEMA.TABLES 
                WHERE TABLE_NAME = 'Usuarios'
            `);
            
            return result.recordset.length > 0;
            
        } catch (error) {
            console.error('Error verificando tabla:', error);
            return false;
        } finally {
            if (pool) {
                await closeDB();
            }
        }
    }
}

module.exports = User;