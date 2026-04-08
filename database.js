const { Pool } = require('pg');
require('dotenv').config();

// Connect to PostgreSQL database
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

pool.connect((err, client, release) => {
    if (err) {
        console.error('Error connecting to PostgreSQL:', err.stack);
        console.error('Have you set up your DATABASE_URL in the .env file?');
    } else {
        console.log('Connected to the PostgreSQL database.');
        initializeDatabase();
        release();
    }
});

async function initializeDatabase() {
    try {
        // Create restaurant_tables (Use SERIAL for auto-increment in Postgres)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS restaurant_tables (
                id SERIAL PRIMARY KEY,
                table_number INTEGER NOT NULL,
                capacity INTEGER NOT NULL
            )
        `);

        // Create bookings
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings (
                id SERIAL PRIMARY KEY,
                table_id INTEGER REFERENCES restaurant_tables (id),
                guest_name TEXT NOT NULL,
                guest_email TEXT NOT NULL,
                date TEXT NOT NULL,
                time TEXT NOT NULL,
                guests_count INTEGER NOT NULL
            )
        `);

        // Seed some tables if empty
        const { rows } = await pool.query("SELECT COUNT(*) AS count FROM restaurant_tables");
        if (rows[0] && parseInt(rows[0].count) === 0) {
            const insertTable = "INSERT INTO restaurant_tables (table_number, capacity) VALUES ($1, $2)";
            await pool.query(insertTable, [1, 2]);
            await pool.query(insertTable, [2, 2]);
            await pool.query(insertTable, [3, 4]);
            await pool.query(insertTable, [4, 4]);
            await pool.query(insertTable, [5, 6]);
            await pool.query(insertTable, [6, 8]);
            console.log("Seeded database with initial tables.");
        }
    } catch (err) {
        console.error("Error initializing database:", err);
    }
}

module.exports = pool;
