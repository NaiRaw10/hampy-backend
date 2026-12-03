import mysql from 'mysql2/promise';
import process from 'node:process';

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 20531, // Sesuai port di .env kamu
    ssl: {
        rejectUnauthorized: false
    }
});

export default pool;