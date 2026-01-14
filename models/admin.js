const { connectDB, closeDB, sql } = require('../config/database');
const bcrypt = require('bcryptjs');

class Admin {
    // Buscar administrador por email
    static async findByEmail(email) {
        let pool;
        try {
            pool = await connectDB();
            
            const request = pool.request();
            request.input('Email', sql.NVarChar(255), email);
            
            const result = await request.query(`
                SELECT IdAdmin, Nombre, Email, Contraseña, Rol, created_at
                FROM admins
                WHERE Email = @Email
            `);
            
            return result.recordset[0];
            
        } catch (error) {
            console.error('❌ ERROR buscando administrador:', error);
            throw error;
        } finally {
            if (pool) {
                await closeDB();
            }
        }
    }

    // Buscar administrador por ID
    static async findById(id) {
        let pool;
        try {
            pool = await connectDB();
            
            const request = pool.request();
            request.input('IdAdmin', sql.Int, id);
            
            const result = await request.query(`
                SELECT IdAdmin, Nombre, Email, Rol, created_at
                FROM admins
                WHERE IdAdmin = @IdAdmin
            `);
            
            return result.recordset[0];
            
        } catch (error) {
            console.error('❌ ERROR buscando administrador por ID:', error);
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
                WHERE TABLE_NAME = 'Administradores'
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

module.exports = Admin;