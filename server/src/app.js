const express = require("express");
const cors = require("cors");

const app = express();
const authRoutes = require("./routes/authroutes");
const librarianRoutes = require("./routes/librarianroutes");



// Middleware
app.use(cors({
    origin: "http://localhost:4200"
}));



app.use(express.json());

// Health-check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Library Lending API is running"
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// librarianroutes
app.use("/api/librarians", librarianRoutes);

// Handle undefined routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});



module.exports = app;