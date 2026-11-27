import mysql2 from 'mysql2/promise'
import process from 'node:process'

const pool = mysql2.createPool ({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'victus144',
    database: process.env.DB_NAME || 'db_hampy',
});

export default pool

