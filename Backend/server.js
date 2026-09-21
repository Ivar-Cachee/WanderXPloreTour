const express = require("express");
const cors = require("cors");
const path = require("path");
const { Pool } = require("pg");
require("dotenv").config();

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(express.static(
    path.join(__dirname, "../Frontend")
));

// ==========================================
// DATABASE CONFIGURATION
// ==========================================

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

console.log("Pool created.");

// ==========================================
// DATABASE CONNECTION TEST
// ==========================================

async function connectDatabase() {

    console.log("Trying to connect to Supabase...");

    try {

        const result = await pool.query("SELECT NOW()");

        console.log("Connected to Supabase PostgreSQL!");

        console.log(
            "Database time:",
            result.rows[0].now
        );

    } catch (error) {

        console.error("Database connection failed:");
        console.error(error);

    }
}

connectDatabase();

// ==========================================
// GET ALL ACTIVITIES
// ==========================================

app.get("/api/activities", async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT
                activityid,
                name,
                description,
                price,
                durationminutes,
                capacity,
                categoryid,
                locationid
            FROM activity
            ORDER BY activityid
        `);

        res.json(result.rows);

    } catch (error) {

        console.error("Error fetching activities:");
        console.error(error);

        res.status(500).json({
            error: "Failed to fetch activities"
        });

    }

});

// ==========================================
// REGISTER USER
// ==========================================

app.post("/api/register", async (req, res) => {

  const {
    firstName,
    lastName,
    email,
    phone,
    password
} = req.body;

    try {

        // Check if email already exists
        const existingUser = await pool.query(
            `
            SELECT customerid
            FROM customer
            WHERE email = $1
            `,
            [email]
        );

        if (existingUser.rows.length > 0) {

            return res.status(409).json({
                error: "Email already registered"
            });

        }

        // Create customer
        const result = await pool.query(
            `
            INSERT INTO customer
            (
                firstname,
                lastname,
                email,
                phone,
                passwordhash
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING customerid, firstname, lastname, email, phone
            `,
            [
    firstName,
    lastName,
    email,
    phone,
    password
]
        );

        res.status(201).json({
            message: "Registration successful",
            user: result.rows[0]
        });

    } catch (error) {

        console.error("Registration error:");
        console.error(error);

        res.status(500).json({
            error: "Registration failed"
        });

    }

});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );

});