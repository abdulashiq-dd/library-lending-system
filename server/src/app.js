const express = require("express");
const cors = require("cors");

const app = express();
const authRoutes = require("./routes/authroutes");
const librarianRoutes = require("./routes/librarianroutes");
const bookRoutes = require("./routes/bookroutes");
const loanRoutes = require("./routes/loanroutes");
const memberRoutes = require("./routes/memberroutes");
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

// books routes
app.use("/api/books", bookRoutes);

// loan routes
app.use("/api/loans", loanRoutes);

// member routes
app.use("/api/members", memberRoutes);

// Handle undefined routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});



module.exports = app;