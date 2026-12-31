const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const cors = require("cors");

// Load .env reliably regardless of IIS working directory
dotenv.config({ path: path.join(__dirname, ".env") });

const IS_PRODUCTION = process.env.NODE_ENV === "production";

// Keep the server alive — log errors instead of crashing
process.on("unhandledRejection", (reason, promise) => {
    console.error("❌ Unhandled Rejection at:", promise);
    console.error("Reason:", reason);
    console.error(reason?.stack || reason);
});

process.on("uncaughtException", (err) => {
    console.error("❌ Uncaught Exception:", err.message);
    console.error(err.stack);
});

const app = express();
const sequelize = require("./config/db");

// ===============================
// BASE URL CONFIGURATION
// ===============================
const BASE_URL = process.env.BASE_URL || "/ASSETAPI/api/";

// Routes
const authRoutes = require("./routes/auth");
const employeeRoutes = require("./routes/employeeRoutes");
const masterRoutes = require("./routes/masterRoutes");
const assetRoutes = require("./routes/assetRoutes");
const assetTransferRoutes = require("./routes/assetTransferRoutes");
const spareDetailsRoutes = require("./routes/spareDetailsRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const ticketGeneralRoutes = require("./routes/generalRoutes");

// ===============================
// CORS CONFIGURATION (LOCAL + PRODUCTION)
// ===============================
const configuredOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

const productionOrigins = [
    "https://10.15.100.31:443",
    "https://10.15.100.31",
    "http://10.15.100.31:80",
    "https://cacplglobal.com"
];

const localDevelopmentOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000"
];

const allowedOrigins = [
    ...productionOrigins,
    ...(!IS_PRODUCTION ? localDevelopmentOrigins : []),
    ...configuredOrigins
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS blocked for origin: ${origin}`));
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Request logger
app.use((req, res, next) => {
    console.log(`➡️  ${req.method} ${req.originalUrl}`);
    next();
});

// Home route
app.get(["/", "/ASSETAPI", "/ASSETAPI/"], (req, res) => {
    res.json({
        success: true,
        message: "Asset Details API",
        environment: IS_PRODUCTION ? "production" : "development"
    });
});

// ===============================
// API ROUTES (BASE_URL = /ASSETAPI/api/)
// ===============================
app.use(BASE_URL, authRoutes);
app.use(`${BASE_URL}employees`, employeeRoutes);
app.use(BASE_URL, masterRoutes);

// Ticket routes precede assets so /assets/search reaches ticket search
// instead of being interpreted as an asset ID.
app.use(BASE_URL, ticketRoutes);

app.use(`${BASE_URL}assets`, assetRoutes);
app.use(`${BASE_URL}asset-transfers`, assetTransferRoutes);
app.use(`${BASE_URL}spare-details`, spareDetailsRoutes);
app.use(`${BASE_URL}vendors`, vendorRoutes);

app.use(`${BASE_URL}ticket-categories`, ticketGeneralRoutes);
app.use(`${BASE_URL}ticket-subcategories`, ticketGeneralRoutes);
app.use(BASE_URL, ticketGeneralRoutes);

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
            if (IS_PRODUCTION) {
                console.log(`🚀 Production Server Running on port: ${PORT}`);
                console.log(`📌 Authentication Endpoint: ${BASE_URL}login`);
            } else {
                console.log(`🚀 Local Server Running: http://localhost:${PORT}`);
                console.log(`📌 Authentication Endpoint: http://localhost:${PORT}${BASE_URL}login`);
            }
        });

    } catch (error) {
        console.error("❌ Startup Error:", error.message);
        console.error(error.stack);
        process.exit(1);
    }
})();
