const sql = require('mssql');

// Configuración desde variables de entorno
const dbConfig = {
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT) || 1433,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true
    }
};

let pool;

// Conexión a la base de datos
const connectDB = async () => {
    try {
        if (!pool) {
            pool = await sql.connect(dbConfig);
            console.log('✅ Conectado a SQL Server:', process.env.DB_DATABASE);
        }
        return pool;
    } catch (error) {
        console.error('❌ Error de conexión a la base de datos:', error.message);
        throw error;
    }
};

// Cerrar conexión
const closeDB = async () => {
    try {
        if (pool) {
            await pool.close();
            pool = null;
            console.log('🔌 Conexión cerrada');
        }
    } catch (error) {
        console.error('❌ Error cerrando conexión:', error.message);
    }
};

// Obtener conexión (mantener compatibilidad)
const getConnection = async () => {
    return await connectDB();
};

// Función para probar la conexión
const testConnection = async () => {
    try {
        const pool = await connectDB();
        const result = await pool.request().query('SELECT @@VERSION as version');
        console.log('✅ Conexión a BD exitosa');
        return true;
    } catch (error) {
        console.error('❌ Error en test de conexión:', error.message);
        return false;
    }
};

module.exports = {
    sql,
    connectDB,
    closeDB,
    getConnection,
    testConnection
};