const express = require("express");
const cors = require("cors");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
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
// INFOBIP SMS CONFIGURATION
// ==========================================

const resetCodes = new Map();


// ==========================================
// SEND SMS THROUGH INFOBIP
// ==========================================

async function sendSMS(phoneNumber, message) {

    const response = await fetch(
        `${process.env.INFOBIP_BASE_URL}/sms/2/text/advanced`,
        {
            method: "POST",

            headers: {
                "Authorization":
                    `App ${process.env.INFOBIP_API_KEY}`,

                "Content-Type":
                    "application/json",

                "Accept":
                    "application/json"
            },

            body: JSON.stringify({

                messages: [

                    {
                        destinations: [

                            {
                                to: phoneNumber
                            }

                        ],

                        from: "WanderXPlore",

                        text: message

                    }

                ]

            })
        }
    );


    const data = await response.json();


    if (!response.ok) {

        console.error(
            "Infobip SMS error:"
        );

        console.error(data);

        throw new Error(
            "Failed to send SMS."
        );

    }


    return data;

}


console.log("Infobip SMS configured.");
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
                locationid,
                image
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


/* =========================
   CATEGORIES
========================= */

app.get("/api/categories", async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT
                categoryid,
                name,
                description
            FROM category
            ORDER BY categoryid
        `);

        res.json(result.rows);

    } catch (error) {

        console.error("Error fetching categories:");
        console.error(error);

        res.status(500).json({
            error: "Failed to fetch categories"
        });

    }

});


/* =========================
   LOCATIONS
========================= */

app.get("/api/locations", async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT
                locationid,
                name,
                address,
                city,
                province,
                country,
                latitude,
                longitude
            FROM location
            ORDER BY locationid
        `);

        res.json(result.rows);

    } catch (error) {

        console.error("Error fetching locations:");
        console.error(error);

        res.status(500).json({
            error: "Failed to fetch locations"
        });

    }

});


// ========================================================
// PHASE 1 — PROMOTION MANAGEMENT
// ========================================================


// --------------------------------------------------------
// GET ALL PROMOTIONS
// --------------------------------------------------------

app.get("/api/promotions", async (req, res) => {

    try {

        const result = await pool.query(
            `
            SELECT
                promotionid,
                code,
                discountpercentage,
                active,
                expirydate
            FROM promotion
            ORDER BY promotionid DESC
            `
        );


        res.json(result.rows);

    } catch (error) {

        console.error("Error fetching promotions:");
        console.error(error);

        res.status(500).json({
            error: "Failed to fetch promotions."
        });

    }

});


// --------------------------------------------------------
// VALIDATE PROMOTION
// --------------------------------------------------------

app.post("/api/promotions/validate", async (req, res) => {

    const code =
        req.body.code
            ?.trim()
            .toUpperCase();


    if (!code) {

        return res.status(400).json({
            valid: false,
            error: "Promotion code is required."
        });

    }


    try {

        const result = await pool.query(
            `
            SELECT
                promotionid,
                code,
                discountpercentage,
                active,
                expirydate
            FROM promotion
            WHERE UPPER(code) = $1
              AND active = TRUE
              AND (
                    expirydate IS NULL
                    OR expirydate >= CURRENT_TIMESTAMP
                  )
            `,
            [code]
        );


        if (result.rows.length === 0) {

            return res.json({
                valid: false,
                error:
                    "Invalid, inactive or expired promotion code."
            });

        }


        res.json({
            valid: true,
            promotion: result.rows[0]
        });

    } catch (error) {

        console.error(
            "Error validating promotion:"
        );

        console.error(error);

        res.status(500).json({
            valid: false,
            error: "Failed to validate promotion."
        });

    }

});


// --------------------------------------------------------
// CREATE PROMOTION
// --------------------------------------------------------

app.post("/api/promotions", async (req, res) => {

    const {
        code,
        discountpercentage,
        active,
        expirydate
    } = req.body;


    if (
        !code ||
        discountpercentage === undefined ||
        discountpercentage === ""
    ) {

        return res.status(400).json({
            error:
                "Promotion code and discount percentage are required."
        });

    }


    try {

        const result = await pool.query(
            `
            INSERT INTO promotion
            (
                code,
                discountpercentage,
                active,
                expirydate
            )
            VALUES
            (
                $1,
                $2,
                $3,
                $4
            )
            RETURNING
                promotionid,
                code,
                discountpercentage,
                active,
                expirydate
            `,
            [
                code.trim().toUpperCase(),
                discountpercentage,
                active ?? true,
                expirydate || null
            ]
        );


        res.status(201).json({
            message:
                "Promotion created successfully.",

            promotion:
                result.rows[0]
        });


    } catch (error) {

        console.error(
            "Error creating promotion:"
        );

        console.error(error);


        if (error.code === "23505") {

            return res.status(409).json({
                error:
                    "A promotion with this code already exists."
            });

        }


        res.status(500).json({
            error:
                "Failed to create promotion."
        });

    }

});


// --------------------------------------------------------
// UPDATE PROMOTION
// --------------------------------------------------------

app.put("/api/promotions/:id", async (req, res) => {

    const promotionId =
        Number(req.params.id);


    const {
        code,
        discountpercentage,
        active,
        expirydate
    } = req.body;


    if (!promotionId) {

        return res.status(400).json({
            error: "Invalid promotion ID."
        });

    }


    if (
        !code ||
        discountpercentage === undefined ||
        discountpercentage === ""
    ) {

        return res.status(400).json({
            error:
                "Promotion code and discount percentage are required."
        });

    }


    try {

        const result = await pool.query(
            `
            UPDATE promotion
            SET
                code = $1,
                discountpercentage = $2,
                active = $3,
                expirydate = $4
            WHERE promotionid = $5
            RETURNING
                promotionid,
                code,
                discountpercentage,
                active,
                expirydate
            `,
            [
                code.trim().toUpperCase(),
                discountpercentage,
                active ?? true,
                expirydate || null,
                promotionId
            ]
        );


        if (result.rows.length === 0) {

            return res.status(404).json({
                error: "Promotion not found."
            });

        }


        res.json({
            message:
                "Promotion updated successfully.",

            promotion:
                result.rows[0]
        });


    } catch (error) {

        console.error(
            "Error updating promotion:"
        );

        console.error(error);


        if (error.code === "23505") {

            return res.status(409).json({
                error:
                    "A promotion with this code already exists."
            });

        }


        res.status(500).json({
            error:
                "Failed to update promotion."
        });

    }

});


// --------------------------------------------------------
// DELETE PROMOTION
// --------------------------------------------------------

app.delete("/api/promotions/:id", async (req, res) => {

    const promotionId =
        Number(req.params.id);


    if (!promotionId) {

        return res.status(400).json({
            error: "Invalid promotion ID."
        });

    }


    try {

        const result = await pool.query(
            `
            DELETE FROM promotion
            WHERE promotionid = $1
            RETURNING
                promotionid,
                code
            `,
            [promotionId]
        );


        if (result.rows.length === 0) {

            return res.status(404).json({
                error: "Promotion not found."
            });

        }


        res.json({
            message:
                "Promotion deleted successfully.",

            promotion:
                result.rows[0]
        });


    } catch (error) {

        console.error(
            "Error deleting promotion:"
        );

        console.error(error);


        res.status(500).json({
            error:
                "Failed to delete promotion."
        });

    }

});



app.post("/api/activities", async (req, res) => {

    const {
        name,
        description,
        price,
        durationminutes,
        capacity,
        categoryid,
        locationid,
        image
    } = req.body;

    if (
        !name ||
        price === undefined ||
        price === "" ||
        !categoryid ||
        !locationid
    ) {
        return res.status(400).json({
            error: "Name, price, category and location are required."
        });
    }

    try {

        const result = await pool.query(
            `
            INSERT INTO activity
            (
                name,
                description,
                price,
                durationminutes,
                capacity,
                categoryid,
                locationid,
                image
            )
            VALUES
            (
                $1,
                $2,
                $3,
                $4,
                $5,
                $6,
                $7,
                $8
            )
            RETURNING
                activityid,
                name,
                description,
                price,
                durationminutes,
                capacity,
                categoryid,
                locationid,
                image
            `,
            [
                name,
                description || null,
                price,
                durationminutes || null,
                capacity || null,
                categoryid,
                locationid,
                image || null
            ]
        );

        res.status(201).json({
            message: "Activity created successfully",
            activity: result.rows[0]
        });

    } catch (error) {

        console.error("Error creating activity:");
        console.error(error);

        res.status(500).json({
            error: "Failed to create activity"
        });

    }

});

// ==========================================
// UPDATE ACTIVITY
// ==========================================

app.put("/api/activities/:id", async (req, res) => {

    const activityId = Number(req.params.id);

    const {
        name,
        description,
        price,
        durationminutes,
        capacity,
        categoryid,
        locationid,
        image
    } = req.body;


    // Validate ID
    if (!Number.isInteger(activityId) || activityId <= 0) {

        return res.status(400).json({
            error: "Invalid activity ID."
        });

    }


    // Validate required fields
    if (
        !name ||
        price === undefined ||
        price === "" ||
        !categoryid ||
        !locationid
    ) {

        return res.status(400).json({
            error:
                "Name, price, category and location are required."
        });

    }


    try {

        const result = await pool.query(
            `
            UPDATE activity

            SET
                name = $1,
                description = $2,
                price = $3,
                durationminutes = $4,
                capacity = $5,
                categoryid = $6,
                locationid = $7,
                image = $8

            WHERE activityid = $9

            RETURNING
                activityid,
                name,
                description,
                price,
                durationminutes,
                capacity,
                categoryid,
                locationid,
                image
            `,
            [
                name.trim(),
                description || null,
                price,
                durationminutes || null,
                capacity || null,
                categoryid,
                locationid,
                image || null,
                activityId
            ]
        );


        if (result.rows.length === 0) {

            return res.status(404).json({
                error: "Activity not found."
            });

        }


        res.json({

            message:
                "Activity updated successfully.",

            activity:
                result.rows[0]

        });


    } catch (error) {

        console.error(
            "Error updating activity:"
        );

        console.error(error);


        if (error.code === "23503") {

            return res.status(400).json({
                error:
                    "The selected category or location does not exist."
            });

        }


        res.status(500).json({
            error:
                "Failed to update activity."
        });

    }

});


// ==========================================
// DELETE ACTIVITY
// ==========================================

app.delete("/api/activities/:id", async (req, res) => {

    const activityId = Number(req.params.id);


    // Validate ID
    if (!Number.isInteger(activityId) || activityId <= 0) {

        return res.status(400).json({
            error: "Invalid activity ID."
        });

    }


    try {

        const result = await pool.query(
            `
            DELETE FROM activity

            WHERE activityid = $1

            RETURNING
                activityid,
                name
            `,
            [activityId]
        );


        if (result.rows.length === 0) {

            return res.status(404).json({
                error: "Activity not found."
            });

        }


        res.json({

            message:
                "Activity deleted successfully.",

            activity:
                result.rows[0]

        });


    } catch (error) {

        console.error(
            "Error deleting activity:"
        );

        console.error(error);


        // Foreign-key constraint
        if (error.code === "23503") {

            return res.status(409).json({

                error:
                    "This activity cannot be deleted because it is being used by existing bookings."

            });

        }


        res.status(500).json({

            error:
                "Failed to delete activity."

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
    username,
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


        // ==========================================
        // HASH PASSWORD
        // ==========================================

        const hashedPassword =
            await bcrypt.hash(password, 12);


        // Create customer
        const result = await pool.query(
    `
    INSERT INTO customer
    (
        firstname,
        lastname,
        email,
        phone,
        username,
        passwordhash
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING
        customerid,
        firstname,
        lastname,
        email,
        phone,
        username
    `,
    [
        firstName,
        lastName,
        email,
        phone,
        username,
        hashedPassword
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

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            error: "Email and password are required"
        });
    }

    try {

        const result = await pool.query(
            `
            SELECT
                customerid,
                firstname,
                lastname,
                username,
                email,
                passwordhash,
                role
            FROM customer
            WHERE email = $1
            `,
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const customer = result.rows[0];

       const passwordMatches =
        await bcrypt.compare(
        password,
        customer.passwordhash
        );

        if (!passwordMatches) {

        return res.status(401).json({
        error: "Invalid email or password"
       });

      }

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
// PASSWORD RESET - SEND OTP
// ==========================================

app.post("/api/forgot-password", async (req, res) => {

    const { phone } = req.body;


    if (!phone) {

        return res.status(400).json({
            error: "Phone number is required."
        });

    }


    // Check South African phone format
    if (!/^27[0-9]{9}$/.test(phone.trim())) {

        return res.status(400).json({
            error:
                "Please enter your South African phone number in this format: 27681234567"
        });

    }


    const phoneKey =
        phone.trim();


    try {

        // Find customer using phone number
        const result = await pool.query(
            `
            SELECT
                customerid,
                firstname,
                email,
                phone
            FROM customer
            WHERE phone = $1
            `,
            [phoneKey]
        );


        if (result.rows.length === 0) {

            return res.status(404).json({
                error:
                    "No account was found with that phone number."
            });

        }


        const customer =
            result.rows[0];


        // Make sure the account has a phone number
        if (!customer.phone) {

            return res.status(400).json({
                error:
                    "This account does not have a phone number."
            });

        }


        // Generate 6-digit OTP
        const otp =
            crypto.randomInt(
                100000,
                1000000
            ).toString();


        // OTP expires in 5 minutes
        const expiresAt =
            Date.now() + (5 * 60 * 1000);


        // Store OTP using phone number
        resetCodes.set(
            phoneKey,
            {
                otp: otp,
                expiresAt: expiresAt,
                attempts: 0,
                verified: false
            }
        );


        // SMS message
        const message =
            `WanderXPlore password reset code: ${otp}. This code expires in 5 minutes.`;


        // Send SMS
        await sendSMS(
            customer.phone,
            message
        );


        console.log(
            `Password reset OTP sent to ${customer.phone}`
        );


        res.json({

            success: true,

            message:
                "A password reset code has been sent to your phone."

        });


    } catch (error) {

        console.error(
            "Forgot password error:"
        );

        console.error(error);


        res.status(500).json({

            error:
                "Failed to send password reset code."

        });

    }

});


// ==========================================
// PASSWORD RESET - VERIFY OTP
// ==========================================

app.post("/api/verify-reset-code", async (req, res) => {

    const {
        phone,
        code
    } = req.body;


    if (!phone || !code) {

        return res.status(400).json({

            error:
                "Phone number and verification code are required."

        });

    }


    const phoneKey =
        phone.trim();


    const resetData =
        resetCodes.get(phoneKey);


    if (!resetData) {

        return res.status(400).json({

            error:
                "No password reset request was found."

        });

    }


    // Check expiry
    if (Date.now() > resetData.expiresAt) {

        resetCodes.delete(phoneKey);

        return res.status(400).json({

            error:
                "The verification code has expired."

        });

    }


    // Limit incorrect attempts
    if (resetData.attempts >= 5) {

        resetCodes.delete(phoneKey);

        return res.status(429).json({

            error:
                "Too many incorrect attempts. Please request a new code."

        });

    }


    // Check OTP
    if (code.toString() !== resetData.otp) {

        resetData.attempts++;

        return res.status(400).json({

            error:
                "Incorrect verification code."

        });

    }


    // OTP is correct
    resetData.verified = true;


    // Allow password reset for 10 minutes
    resetData.verifiedUntil =
        Date.now() + (10 * 60 * 1000);


    res.json({

        success: true,

        message:
            "Verification successful. You can now reset your password."

    });

});


// ==========================================
// PASSWORD RESET - NEW PASSWORD
// ==========================================

app.post("/api/reset-password", async (req, res) => {

    const {
        phone,
        newPassword
    } = req.body;


    if (!phone || !newPassword) {

        return res.status(400).json({

            error:
                "Phone number and new password are required."

        });

    }


    if (newPassword.length < 8) {

        return res.status(400).json({

            error:
                "Password must be at least 8 characters long."

        });

    }


    const phoneKey =
        phone.trim();


    const resetData =
        resetCodes.get(phoneKey);


    if (!resetData) {

        return res.status(400).json({

            error:
                "No password reset request was found."

        });

    }


    // Make sure OTP was verified
    if (!resetData.verified) {

        return res.status(403).json({

            error:
                "Please verify the SMS code first."

        });

    }


    // Check verification expiry
    if (
        !resetData.verifiedUntil ||
        Date.now() > resetData.verifiedUntil
    ) {

        resetCodes.delete(phoneKey);

        return res.status(400).json({

            error:
                "Password reset verification has expired."

        });

    }


    try {

        // Hash new password
        const hashedPassword =
            await bcrypt.hash(
                newPassword,
                12
            );


        // Update password using phone number
        const result = await pool.query(
            `
            UPDATE customer

            SET passwordhash = $1

            WHERE phone = $2

            RETURNING
                customerid,
                email,
                phone
            `,
            [
                hashedPassword,
                phoneKey
            ]
        );


        if (result.rows.length === 0) {

            return res.status(404).json({

                error:
                    "Customer account not found."

            });

        }


        // Remove used OTP
        resetCodes.delete(phoneKey);


        res.json({

            success: true,

            message:
                "Password reset successfully. You can now sign in."

        });


    } catch (error) {

        console.error(
            "Reset password error:"
        );

        console.error(error);


        res.status(500).json({

            error:
                "Failed to reset password."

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



// ========================================================
// PHASE 1 — HOTEL MANAGEMENT
// ========================================================

// GET ALL HOTELS
app.get("/api/hotels", async (req, res) => {

    try {

        const result = await pool.query(
            `
            SELECT
                h.hotelid,
                h.name,
                h.description,
                h.pricepernight,
                h.rating,
                h.image,
                h.locationid,
                l.name AS locationname
            FROM hotel h
            LEFT JOIN location l
                ON h.locationid = l.locationid
            ORDER BY h.hotelid DESC
            `
        );

        res.json(result.rows);

    } catch (error) {

        console.error("Error fetching hotels:");
        console.error(error);

        res.status(500).json({
            error: "Failed to fetch hotels."
        });

    }

});


// CREATE HOTEL
app.post("/api/hotels", async (req, res) => {

    const {
        name,
        description,
        pricepernight,
        rating,
        image,
        locationid
    } = req.body;


    if (
        !name ||
        pricepernight === undefined ||
        pricepernight === ""
    ) {

        return res.status(400).json({
            error:
                "Hotel name and price per night are required."
        });

    }


    try {

        const result = await pool.query(
            `
            INSERT INTO hotel
            (
                name,
                description,
                pricepernight,
                rating,
                image,
                locationid
            )
            VALUES
            (
                $1,
                $2,
                $3,
                $4,
                $5,
                $6
            )
            RETURNING
                hotelid,
                name,
                description,
                pricepernight,
                rating,
                image,
                locationid
            `,
            [
                name.trim(),
                description || null,
                pricepernight,
                rating === ""
                    || rating === undefined
                    ? null
                    : rating,
                image || null,
                locationid || null
            ]
        );


        res.status(201).json({

            message:
                "Hotel created successfully.",

            hotel:
                result.rows[0]

        });


    } catch (error) {

        console.error("Error creating hotel:");
        console.error(error);


        if (error.code === "23503") {

            return res.status(400).json({

                error:
                    "The selected location does not exist."

            });

        }


        res.status(500).json({

            error:
                "Failed to create hotel."

        });

    }

});


// UPDATE HOTEL
app.put("/api/hotels/:id", async (req, res) => {

    const hotelId =
        Number(req.params.id);


    const {
        name,
        description,
        pricepernight,
        rating,
        image,
        locationid
    } = req.body;


    if (!hotelId) {

        return res.status(400).json({
            error: "Invalid hotel ID."
        });

    }


    if (
        !name ||
        pricepernight === undefined ||
        pricepernight === ""
    ) {

        return res.status(400).json({

            error:
                "Hotel name and price per night are required."

        });

    }


    try {

        const result = await pool.query(
            `
            UPDATE hotel

            SET
                name = $1,
                description = $2,
                pricepernight = $3,
                rating = $4,
                image = $5,
                locationid = $6

            WHERE hotelid = $7

            RETURNING
                hotelid,
                name,
                description,
                pricepernight,
                rating,
                image,
                locationid
            `,
            [
                name.trim(),
                description || null,
                pricepernight,
                rating === ""
                    || rating === undefined
                    ? null
                    : rating,
                image || null,
                locationid || null,
                hotelId
            ]
        );


        if (result.rows.length === 0) {

            return res.status(404).json({
                error: "Hotel not found."
            });

        }


        res.json({

            message:
                "Hotel updated successfully.",

            hotel:
                result.rows[0]

        });


    } catch (error) {

        console.error("Error updating hotel:");
        console.error(error);


        if (error.code === "23503") {

            return res.status(400).json({

                error:
                    "The selected location does not exist."

            });

        }


        res.status(500).json({

            error:
                "Failed to update hotel."

        });

    }

});


// DELETE HOTEL
app.delete("/api/hotels/:id", async (req, res) => {

    const hotelId =
        Number(req.params.id);


    if (!hotelId) {

        return res.status(400).json({
            error: "Invalid hotel ID."
        });

    }


    try {

        const result = await pool.query(
            `
            DELETE FROM hotel

            WHERE hotelid = $1

            RETURNING
                hotelid,
                name
            `,
            [hotelId]
        );


        if (result.rows.length === 0) {

            return res.status(404).json({
                error: "Hotel not found."
            });

        }


        res.json({

            message:
                "Hotel deleted successfully.",

            hotel:
                result.rows[0]

        });


    } catch (error) {

        console.error("Error deleting hotel:");
        console.error(error);


        if (error.code === "23503") {

            return res.status(409).json({

                error:
                    "This hotel cannot be deleted because it is being used elsewhere."

            });

        }


        res.status(500).json({

            error:
                "Failed to delete hotel."

        });

    }

});


// ========================================================
// PHASE 2 — BOOKING ORDERS
// ========================================================

// --------------------------------------------------------
// CREATE BOOKING ORDER
// --------------------------------------------------------

app.post("/api/booking-orders", async (req, res) => {

    const {
        customerid,
        items
    } = req.body;


    // ==========================================
    // BASIC VALIDATION
    // ==========================================

    if (
        !customerid ||
        !Array.isArray(items) ||
        items.length === 0
    ) {

        return res.status(400).json({
            error:
                "Customer ID and at least one booking item are required."
        });

    }


    const client = await pool.connect();


    try {

        // ==========================================
        // START DATABASE TRANSACTION
        // ==========================================

        await client.query("BEGIN");


        // ==========================================
        // VERIFY CUSTOMER
        // ==========================================

        const customerResult = await client.query(
            `
            SELECT
                customerid,
                firstname,
                lastname,
                email
            FROM customer
            WHERE customerid = $1
            `,
            [customerid]
        );


        if (customerResult.rows.length === 0) {

            await client.query("ROLLBACK");

            return res.status(404).json({
                error: "Customer not found."
            });

        }


        const customer =
            customerResult.rows[0];


        // ==========================================
        // CREATE EMPTY BOOKING ORDER
        // ==========================================

        const orderResult = await client.query(
            `
            INSERT INTO bookingorder
            (
                customerid,
                totalamount,
                status
            )
            VALUES
            (
                $1,
                0,
                'Pending'
            )
            RETURNING
                orderid,
                customerid,
                orderdate,
                totalamount,
                status
            `,
            [customerid]
        );


        const order =
            orderResult.rows[0];


        let calculatedTotal = 0;

        const createdBookings = [];


        // ==========================================
        // PROCESS EACH BOOKING ITEM
        // ==========================================

        for (const item of items) {

            const sessionId =
                Number(item.sessionid);

            const numberOfPeople =
                Number(item.numberofpeople);


            // ------------------------------------------
            // Validate item
            // ------------------------------------------

            if (
                !Number.isInteger(sessionId) ||
                sessionId <= 0 ||
                !Number.isInteger(numberOfPeople) ||
                numberOfPeople <= 0
            ) {

                throw new Error(
                    "Invalid booking item."
                );

            }


            // ==========================================
            // GET SESSION + ACTIVITY PRICE
            // ==========================================

            const sessionResult =
                await client.query(
                    `
                    SELECT
                        s.sessionid,
                        s.activityid,
                        s.sessiondate,
                        s.starttime,
                        s.endtime,
                        s.capacity,
                        s.availablespaces,
                        s.status,

                        a.name AS activityname,
                        a.price AS activityprice

                    FROM activitysession s

                    INNER JOIN activity a
                        ON s.activityid = a.activityid

                    WHERE s.sessionid = $1

                    FOR UPDATE
                    `,
                    [sessionId]
                );


            if (sessionResult.rows.length === 0) {

                throw new Error(
                    `Session ${sessionId} not found.`
                );

            }


            const session =
                sessionResult.rows[0];


            // ==========================================
            // CHECK SESSION STATUS
            // ==========================================

            if (
                session.status.toLowerCase() !==
                "available"
            ) {

                throw new Error(
                    `Session for ${session.activityname} is not available.`
                );

            }


            // ==========================================
            // CHECK AVAILABLE SPACES
            // ==========================================

            if (
                numberOfPeople >
                Number(session.availablespaces)
            ) {

                throw new Error(
                    `Not enough spaces available for ${session.activityname}.`
                );

            }


            // ==========================================
            // CALCULATE BOOKING TOTAL
            // ==========================================

            const unitPrice =
                Number(session.activityprice);

            const bookingTotal =
                unitPrice * numberOfPeople;


            calculatedTotal += bookingTotal;


            // ==========================================
            // CREATE BOOKING
            // ==========================================

            const bookingResult =
                await client.query(
                    `
                    INSERT INTO booking
                    (
                        customerid,
                        sessionid,
                        numberofpeople,
                        totalamount,
                        status,
                        orderid
                    )
                    VALUES
                    (
                        $1,
                        $2,
                        $3,
                        $4,
                        'Pending',
                        $5
                    )
                    RETURNING
                        bookingid,
                        customerid,
                        sessionid,
                        bookingdate,
                        numberofpeople,
                        totalamount,
                        status,
                        orderid
                    `,
                    [
                        customerid,
                        sessionId,
                        numberOfPeople,
                        bookingTotal,
                        order.orderid
                    ]
                );


            const booking =
                bookingResult.rows[0];


            // ==========================================
            // REDUCE AVAILABLE SPACES
            // ==========================================

            const newAvailableSpaces =
                Number(session.availablespaces) -
                numberOfPeople;


            await client.query(
                `
                UPDATE activitysession
                SET
                    availablespaces = $1,

                    status =
                        CASE
                            WHEN $1 = 0
                            THEN 'Full'
                            ELSE status
                        END

                WHERE sessionid = $2
                `,
                [
                    newAvailableSpaces,
                    sessionId
                ]
            );


            // ==========================================
            // STORE BOOKING RESPONSE
            // ==========================================

            createdBookings.push({

                bookingid:
                    booking.bookingid,

                sessionid:
                    session.sessionid,

                activityid:
                    session.activityid,

                activityname:
                    session.activityname,

                sessiondate:
                    session.sessiondate,

                starttime:
                    session.starttime,

                endtime:
                    session.endtime,

                numberofpeople:
                    numberOfPeople,

                unitprice:
                    unitPrice,

                totalamount:
                    bookingTotal,

                status:
                    booking.status

            });

        }


        // ==========================================
        // UPDATE ORDER TOTAL
        // ==========================================

        const updatedOrderResult =
            await client.query(
                `
                UPDATE bookingorder

                SET
                    totalamount = $1

                WHERE orderid = $2

                RETURNING
                    orderid,
                    customerid,
                    orderdate,
                    totalamount,
                    status
                `,
                [
                    calculatedTotal,
                    order.orderid
                ]
            );


        const updatedOrder =
            updatedOrderResult.rows[0];


        // ==========================================
        // COMMIT TRANSACTION
        // ==========================================

        await client.query("COMMIT");


        // ==========================================
        // SUCCESS RESPONSE
        // ==========================================

        res.status(201).json({

            message:
                "Booking order created successfully.",

            order:
                updatedOrder,

            customer: {

                customerid:
                    customer.customerid,

                firstname:
                    customer.firstname,

                lastname:
                    customer.lastname,

                email:
                    customer.email

            },

            bookings:
                createdBookings

        });


    } catch (error) {

        // ==========================================
        // ROLLBACK
        // ==========================================

        await client.query("ROLLBACK");


        console.error(
            "Booking order creation error:"
        );

        console.error(error);


        // ==========================================
        // CLIENT-FRIENDLY ERRORS
        // ==========================================

        if (
            error.message.includes(
                "not found"
            ) ||
            error.message.includes(
                "Not enough spaces"
            ) ||
            error.message.includes(
                "not available"
            ) ||
            error.message.includes(
                "Invalid booking item"
            )
        ) {

            return res.status(400).json({
                error: error.message
            });

        }


        // ==========================================
        // SERVER ERROR
        // ==========================================

        res.status(500).json({

            error:
                "Failed to create booking order."

        });


    } finally {

        client.release();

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