const express = require('express');
const bcrypt = require('bcrypt');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const { sql, connectDB } = require('./db');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the WanderXPlore website
app.use(express.static(path.join(__dirname, '..')));


// ======================================================
// IMAGE UPLOAD SETTINGS
// ======================================================

// Use your existing IMGSSS folder
const uploadFolder = path.join(__dirname, '..', 'IMGSSS');

// Make sure IMGSSS exists
if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

// Give uploaded images unique names
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadFolder);
    },

    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname);

        const uniqueName =
            Date.now() +
            '-' +
            Math.round(Math.random() * 1000000) +
            extension;

        cb(null, uniqueName);
    }
});

// Only allow image files
const upload = multer({
    storage: storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: function (req, file, cb) {

        const allowedTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp'
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPG, JPEG, PNG and WEBP images are allowed.'));
        }
    }
});


// ======================================================
// REGISTRATION ROUTE
// ======================================================

app.post('/register', async function(req, res) {

    const username = req.body.username;
    const email = req.body.email;
    const password = req.body.password;

    try {

        const passwordHash = await bcrypt.hash(password, 10);

        const pool = await connectDB();

        await pool.request()
            .input('Username', sql.NVarChar(50), username)
            .input('Email', sql.NVarChar(100), email)
            .input('PasswordHash', sql.NVarChar(255), passwordHash)
            .query(`
                INSERT INTO Users (Username, Email, PasswordHash)
                VALUES (@Username, @Email, @PasswordHash)
            `);

        res.json({
            success: true
        });

    } catch (error) {

        console.error('Registration error:', error);

        if (error.number === 2601 || error.number === 2627) {

            res.status(409).json({
                success: false,
                message: 'Username or email already exists.'
            });

        } else {

            res.status(500).json({
                success: false,
                message: 'Registration failed.'
            });
        }
    }
});


// ======================================================
// ADD ACTIVITY
// ======================================================

app.post(
    '/api/activities',
    upload.single('activityImage'),
    async function(req, res) {

        let uploadedFilePath = null;

        try {

            const {
                category,
                title,
                province,
                activityType,
                activityOptions,
                entrance
            } = req.body;

            // Check that an image was selected
            if (!req.file) {

                return res.status(400).json({
                    success: false,
                    message: 'Please select an image.'
                });
            }

            uploadedFilePath = req.file.path;

            // Image path that will be stored in SQL Server
            const imageURL = '/IMGSSS/' + req.file.filename;

            const pool = await connectDB();

            await pool.request()

                .input(
                    'Category',
                    sql.VarChar(50),
                    category
                )

                .input(
                    'Title',
                    sql.VarChar(150),
                    title
                )

                .input(
                    'Province',
                    sql.VarChar(100),
                    province
                )

                .input(
                    'ActivityType',
                    sql.VarChar(150),
                    activityType
                )

                .input(
                    'ActivityOptions',
                    sql.VarChar(500),
                    activityOptions
                )

                .input(
                    'Entrance',
                    sql.VarChar(500),
                    entrance
                )

                .input(
                    'ImageURL',
                    sql.VarChar(500),
                    imageURL
                )

                .query(`
                    INSERT INTO Activities
                    (
                        Category,
                        Title,
                        Province,
                        ActivityType,
                        ActivityOptions,
                        Entrance,
                        ImageURL
                    )

                    VALUES
                    (
                        @Category,
                        @Title,
                        @Province,
                        @ActivityType,
                        @ActivityOptions,
                        @Entrance,
                        @ImageURL
                    )
                `);

            res.json({
                success: true,
                message: 'Activity added successfully.',
                imageURL: imageURL
            });

        } catch (error) {

            console.error('Add activity error:', error);

            // If database saving fails, remove uploaded image
            if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
                fs.unlinkSync(uploadedFilePath);
            }

            res.status(500).json({
                success: false,
                message: 'Activity could not be saved.'
            });
        }
    }
);


// ======================================================
// GET ALL ACTIVITIES
// ======================================================

app.get('/api/activities', async function(req, res) {

    try {

        const pool = await connectDB();

        const result = await pool.request().query(`
            SELECT
                ActivityID,
                Category,
                Title,
                Province,
                ActivityType,
                ActivityOptions,
                Entrance,
                ImageURL,
                CreatedAt
            FROM Activities
            ORDER BY ActivityID DESC
        `);

        res.json({
            success: true,
            activities: result.recordset
        });

    } catch (error) {

        console.error('Get activities error:', error);

        res.status(500).json({
            success: false,
            message: 'Activities could not be loaded.'
        });
    }
});


// ======================================================
// MULTER ERROR HANDLER
// ======================================================

app.use(function(error, req, res, next) {

    if (error instanceof multer.MulterError) {

        if (error.code === 'LIMIT_FILE_SIZE') {

            return res.status(400).json({
                success: false,
                message: 'Image is too large. Maximum size is 5MB.'
            });
        }

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error) {

        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    next();
});


// ======================================================
// START SERVER
// ======================================================

async function startServer() {

    try {

        await connectDB();

        app.listen(3000, function() {

            console.log(
                'WanderXPlore server is running on port 3000'
            );

        });

    } catch (error) {

        console.error('Server could not start.');

    }
}

startServer();