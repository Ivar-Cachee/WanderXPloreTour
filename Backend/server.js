const express = require("express");
const cors = require("cors");
const path = require("path");
const { Pool } = require("pg");
const { Resend } = require("resend");
require("dotenv").config();

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());

// Serve the team's frontend
app.use(express.static(
    path.join(__dirname, "../Frontend")
));


// ==========================================
// RESEND CONFIGURATION
// ==========================================

const resend = new Resend(process.env.RESEND_API_KEY);

console.log("Resend configured.");


// ==========================================
// DATABASE CONFIGURATION
// ==========================================

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: {
        rejectUnauthorized: false
    }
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

        // Check whether email already exists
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
            RETURNING
                customerid,
                firstname,
                lastname,
                email,
                phone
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
// LOGIN
// ==========================================

app.post("/api/login", async (req, res) => {

    const {
        email,
        password
    } = req.body;

    // Check required fields
    if (!email || !password) {

        return res.status(400).json({
            error: "Email and password are required"
        });

    }

    try {

        // Find customer using email
        const result = await pool.query(
            `
            SELECT
                customerid,
                firstname,
                lastname,
                username,
                email,
                passwordhash
            FROM customer
            WHERE email = $1
            `,
            [email]
        );

        // Account doesn't exist
        if (result.rows.length === 0) {

            return res.status(401).json({
                error: "Invalid email or password"
            });

        }

        const customer = result.rows[0];

        // TEMPORARY password check
        //
        // Our current dummy database contains
        // plain-text Demo123! passwords.
        //
        // We will replace this with bcrypt later.

        if (password !== customer.passwordhash) {

            return res.status(401).json({
                error: "Invalid email or password"
            });

        }

        // Never send password information
        // back to the frontend.
        delete customer.passwordhash;

        res.json({
            message: "Login successful",
            user: customer
        });

    } catch (error) {

        console.error("Login error:");
        console.error(error);

        res.status(500).json({
            error: "Login failed"
        });

    }

});


// ==========================================
// SEND INVOICE EMAIL
// ==========================================

app.post("/api/send-invoice", async (req, res) => {

    try {

        const {
            customerName,
            customerEmail,
            bookingId,
            activityName,
            travelDate,
            quantity,
            unitPrice,
            totalAmount
        } = req.body;


        // ==========================================
        // BASIC VALIDATION
        // ==========================================

        if (
            !customerName ||
            !bookingId ||
            !activityName ||
            !travelDate ||
            !quantity ||
            unitPrice === undefined ||
            totalAmount === undefined
        ) {

            return res.status(400).json({
                success: false,
                error: "Missing invoice information"
            });

        }


        // ==========================================
        // CREATE INVOICE HTML
        // ==========================================

        const invoiceHtml = `
        <!DOCTYPE html>

        <html>

        <head>

            <meta charset="UTF-8">

            <style>

                body {
                    font-family: Arial, sans-serif;
                    background-color: #f4f6f9;
                    margin: 0;
                    padding: 20px;
                    color: #333;
                }

                .container {
                    max-width: 600px;
                    background: #ffffff;
                    margin: 0 auto;
                    padding: 30px;
                    border-radius: 8px;
                    border: 1px solid #e2e8f0;
                }

                .header {
                    text-align: center;
                    border-bottom: 2px solid #0284c7;
                    padding-bottom: 15px;
                    margin-bottom: 20px;
                }

                .header h1 {
                    color: #0284c7;
                    margin: 0;
                    font-size: 24px;
                }

                .details {
                    margin: 20px 0;
                    width: 100%;
                }

                .card {
                    background: #f8fafc;
                    padding: 12px;
                    border-radius: 6px;
                    margin-bottom: 10px;
                    border: 1px solid #cbd5e1;
                }

                .card h3 {
                    margin: 0 0 5px 0;
                    color: #0f172a;
                    font-size: 13px;
                    text-transform: uppercase;
                }

                .card p {
                    margin: 3px 0;
                    font-size: 13px;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                }

                th {
                    background-color: #0284c7;
                    color: #ffffff;
                    text-align: left;
                    padding: 10px;
                    font-size: 13px;
                }

                td {
                    padding: 10px;
                    border-bottom: 1px solid #e2e8f0;
                    font-size: 13px;
                }

                .total {
                    text-align: right;
                    font-size: 16px;
                    font-weight: bold;
                    margin-top: 15px;
                    color: #0284c7;
                }

                .footer {
                    text-align: center;
                    font-size: 12px;
                    color: #64748b;
                    margin-top: 30px;
                    border-top: 1px solid #eef2f5;
                    padding-top: 15px;
                }

            </style>

        </head>


        <body>

            <div class="container">

                <div class="header">

                    <h1>WanderXPlore</h1>

                    <p>
                        Explore • Discover • Experience
                    </p>

                </div>


                <h2>Booking Invoice</h2>

                <p>
                    Hi <strong>${customerName}</strong>,
                    thank you for booking with us!
                    Here is your invoice:
                </p>


                <div class="details">

                    <div class="card">

                        <h3>
                            Customer Details
                        </h3>

                        <p>
                            <strong>Name:</strong>
                            ${customerName}
                        </p>

                        ${
                            customerEmail
                            ? `
                            <p>
                                <strong>Email:</strong>
                                ${customerEmail}
                            </p>
                            `
                            : ""
                        }

                    </div>


                    <div class="card">

                        <h3>
                            Booking Details
                        </h3>

                        <p>
                            <strong>Booking ID:</strong>
                            ${bookingId}
                        </p>

                        <p>
                            <strong>Travel Date:</strong>
                            ${travelDate}
                        </p>

                    </div>

                </div>


                <table>

                    <thead>

                        <tr>

                            <th>
                                Activity
                            </th>

                            <th>
                                Qty
                            </th>

                            <th>
                                Unit Price
                            </th>

                            <th>
                                Total
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        <tr>

                            <td>
                                ${activityName}
                            </td>

                            <td>
                                ${quantity}
                            </td>

                            <td>
                                R${unitPrice}
                            </td>

                            <td>
                                R${totalAmount}
                            </td>

                        </tr>

                    </tbody>

                </table>


                <div class="total">

                    Total: R${totalAmount}

                </div>


                <div class="footer">

                    Thank you for choosing
                    <strong>WanderXPlore</strong>!

                    <br>

                    Explore • Discover • Experience

                </div>

            </div>

        </body>

        </html>
        `;


        // ==========================================
        // SEND EMAIL THROUGH RESEND
        // ==========================================

        const data = await resend.emails.send({

            from: "WanderXPlore <onboarding@resend.dev>",

            // Fixed demo recipient
            to: [process.env.INVOICE_TEST_EMAIL],

            subject:
                `Invoice #${bookingId} - WanderXPlore`,

            html: invoiceHtml

        });


        // ==========================================
        // RESPONSE
        // ==========================================

        res.status(200).json({

            success: true,

            message:
                "Invoice sent successfully!",

            data

        });

    } catch (error) {

        console.error("Resend Error:");
        console.error(error);

        res.status(500).json({

            success: false,

            error: "Failed to send invoice"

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