import mysql2 from 'mysql2/promise'

const pool = mysql2.createPool ({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'victus144',
    database: process.env.DB_NAME || 'db_hampy',
    port: Number(process.env.DB_PORT) || 20531,
    ssl: process.env.DB_HOST && process.env.DB_HOST !== 'localhost' 
        ? { rejectUnauthorized: false } 
        : undefined,
});

export default pool

