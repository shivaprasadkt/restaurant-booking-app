const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
// Serve static frontend files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// API Routes

// 1. Get all available tables for a specific date, time, and party size
app.get('/api/tables/available', async (req, res) => {
    const { date, time, guests } = req.query;

    if (!date || !time || !guests) {
        return res.status(400).json({ error: 'Please provide date, time, and number of guests.' });
    }

    // Postgres uses $1, $2... for parameters
    const query = `
        SELECT * FROM restaurant_tables 
        WHERE capacity >= $1 
        AND id NOT IN (
            SELECT table_id FROM bookings 
            WHERE date = $2 AND time = $3
        )
        ORDER BY capacity ASC
    `;

    try {
        const { rows } = await db.query(query, [guests, date, time]);
        res.json(rows);
    } catch (err) {
        console.error('Error fetching available tables:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// 2. Create a new booking
app.post('/api/bookings', async (req, res) => {
    const { table_id, guest_name, guest_email, date, time, guests_count } = req.body;

    if (!table_id || !guest_name || !guest_email || !date || !time || !guests_count) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    try {
        // Check if table is actually available (prevent double booking)
        const checkQuery = `SELECT * FROM bookings WHERE table_id = $1 AND date = $2 AND time = $3`;
        const checkResult = await db.query(checkQuery, [table_id, date, time]);
        
        if (checkResult.rows.length > 0) {
             return res.status(409).json({ error: 'This table is already booked for that time.' });
        }

        // Proceed to insert the booking - Postgres needs RETURNING to get the ID instead of this.lastID
        const insertQuery = `
            INSERT INTO bookings (table_id, guest_name, guest_email, date, time, guests_count) 
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING id
        `;
        
        const insertResult = await db.query(insertQuery, [table_id, guest_name, guest_email, date, time, guests_count]);
        
        res.status(201).json({ 
            message: 'Booking confirmed!',
            booking_id: insertResult.rows[0].id 
        });
    } catch (err) {
        console.error('Error inserting booking:', err);
        return res.status(500).json({ error: 'Failed to create booking' });
    }
});

// 3. Get all bookings for the admin dashboard
app.get('/api/bookings', async (req, res) => {
    const query = `
        SELECT bookings.*, restaurant_tables.table_number 
        FROM bookings 
        LEFT JOIN restaurant_tables ON bookings.table_id = restaurant_tables.id
        ORDER BY bookings.date ASC, bookings.time ASC
    `;
    
    try {
        const { rows } = await db.query(query);
        res.json(rows);
    } catch (err) {
        console.error('Error fetching bookings:', err);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
