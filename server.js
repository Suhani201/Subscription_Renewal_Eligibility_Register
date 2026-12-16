const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

const connectDB = require("./config/db");
const { checkSubscriptionEligibility } = require("./controllers/subscriptionController");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Handle malformed JSON safely
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON payload"
        });
    }
    return next(err);
});

// Serve Engine 3 Frontend
app.use(express.static(path.join(__dirname, "public")));

// Subscription routes (Engine 1)
app.use("/api/subscriptions", require("./routes/subscriptionRoutes"));

// Eligibility route (Engine 2 integration)
app.get("/api/eligibility/:id", checkSubscriptionEligibility);

// Unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();