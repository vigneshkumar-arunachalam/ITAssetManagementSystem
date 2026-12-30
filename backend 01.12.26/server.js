const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const authRoutes = require('./routes/auth');

// ✅ Keep the server alive — log errors instead of crashing
process.on("unhandledRejection", (reason, promise) => {
    console.error("❌ Unhandled Rejection at:", promise);
    console.error("Reason:", reason);
    console.error(reason?.stack || reason);
});

process.on("uncaughtException", (err) => {
    console.error("❌ Uncaught Exception:", err.message);
    console.error(err.stack);
});

dotenv.config();

const app = express();
const sequelize = require("./config/db");

// ===============================
// BASE URL CONFIGURATION
// ===============================
const BASE_URL = "/ASSETAPI/api/";

// Routes
const employeeRoutes = require("./routes/employeeRoutes");
const masterRoutes = require("./routes/masterRoutes");
const assetRoutes = require("./routes/assetRoutes");
const assetTransferRoutes = require("./routes/assetTransferRoutes");
const spareDetailsRoutes = require('./routes/spareDetailsRoutes');
const vendorRoutes = require('./routes/vendorRoutes');

const ticketRoutes=require('./routes/ticketRoutes');
const ticketGeneralRoutes=require('./routes/generalRoutes');


const configuredOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

// CORS Configuration
app.use(cors({
    origin: (origin, callback) => {
        const localDevelopmentOrigins = [
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'http://localhost:3000'
        ];
        callback(null, !origin || localDevelopmentOrigins.includes(origin) || configuredOrigins.includes(origin));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ✅ Request logger
app.use((req, res, next) => {
    console.log(`➡️  ${req.method} ${req.originalUrl}`);
    next();
});

// Home route
app.get(["/", "/ASSETAPI", "/ASSETAPI/"], (req, res) => {
    res.json({ success: true, message: "Asset Details API" });
});

// ===============================
// API ROUTES
// BASE_URL = /ASSETAPI/api/
// ===============================

app.use(BASE_URL, authRoutes);

// Employees
app.use(`${BASE_URL}employees`, employeeRoutes);

// Ticket Categories
app.use(`${BASE_URL}ticket-categories`, ticketGeneralRoutes);

// Ticket Sub-categories
app.use(`${BASE_URL}ticket-subcategories`, ticketGeneralRoutes);

// Master data
app.use(BASE_URL, masterRoutes);

//ticket category & sub-category routes

app.use(BASE_URL, ticketGeneralRoutes);




// Assets
app.use(`${BASE_URL}assets`, assetRoutes);

// Asset transfers
app.use(`${BASE_URL}asset-transfers`, assetTransferRoutes);

// Spare details
app.use(`${BASE_URL}spare-details`, spareDetailsRoutes);

// Vendors
app.use(`${BASE_URL}vendors`, vendorRoutes);

// ===============================
// 404 HANDLER — MUST BE LAST
// ===============================
app.use((req, res) => {
    console.log(`❌ 404 Not Found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({
        success: false,
        message: `Route Not Found: ${req.method} ${req.originalUrl}`
    });
});


// ===============================
// GLOBAL ERROR HANDLER
// ===============================
app.use((err, req, res, next) => {
    console.error("❌ Global Error Handler:");
    console.error(err.stack || err);
    res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
});

// ===============================
// START SERVER
// ===============================
const PORT = process.env.PORT || 5000;

(async () => {
    try {
        await sequelize.authenticate();
        console.log("✅ Database Connected");

        const db = require("./models");

        console.log(
            "📦 Models loaded:",
            Object.keys(db).filter(
                key => !["sequelize", "Sequelize"].includes(key)
            )
        );

        app.listen(PORT, () => {
            console.log(`🚀 Server Running: http://localhost:${PORT}`);
            console.log(`📌 Authentication Endpoint: http://localhost:${PORT}${BASE_URL}login`);
        });

    } catch (error) {
        console.error("❌ Startup Error:", error.message);
        console.error(error.stack);
        process.exit(1);
    }
})();
