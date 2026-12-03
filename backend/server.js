
require("dotenv").config(); // Loads .env variables into process.env

const pool = require("./database/connection");


const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Location of our frontend files
const frontendPath = path.join(__dirname, "..", "frontend");

// Allow the backend to understand JSON requests
app.use(express.json());

// First API endpoint: checks whether our backend is running
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Laundry management backend is running!"
    });
});

// Serve the frontend website
app.use(express.static(frontendPath));

// quering the database to check if the connection is successful
// pool.query("SELECT NOW()")
//     .then(() => {
//         console.log("PostgreSQL connected!");
//     })
//     .catch((error) => {
//         console.error("PostgreSQL connection failed:", error.message);
//     });

// quering the database for machines 
pool.query("SELECT * FROM machines")
    .then(result => {
        console.log("Machines:", result.rows);
    })
    .catch(error => {
        console.error("Database query failed:", error.message);
    });

// Start the local server
app.listen(PORT, "127.0.0.1", () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
