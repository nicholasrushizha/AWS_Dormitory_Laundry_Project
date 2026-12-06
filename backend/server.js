
require("dotenv").config(); // Loads .env variables into process.env

const pool = require("./database/connection");


const express = require("express");
const path = require("path");
const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);

const app = express();
const PORT = process.env.PORT || 3000;

// Location of our frontend files
//const frontendPath = path.join(__dirname, "..", "frontend");
const frontendPath = path.join(__dirname, "..");

// Allow the backend to understand JSON requests
app.use(express.json());


// Admin login sessions stored in PostgreSQL
app.use(session({
    store: new pgSession({
        pool: pool,
        tableName: "user_sessions",
        createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 8 * 60 * 60 * 1000
    }
}));


// First API endpoint: checks whether our backend is running
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Laundry management backend is running!"
    });
});


// Admin login
app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;

    if (!password || password !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({
            error: "Incorrect admin password"
        });
    }

    req.session.isAdmin = true;

    req.session.save((error) => {
        if (error) {
            console.error("Session save error:", error);

            return res.status(500).json({
                error: "Could not create admin session"
            });
        }

        res.json({
            success: true,
            message: "Admin login successful"
        });
    });
});

// Admin logout
app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error("Session destroy error:", error);

            return res.status(500).json({
                error: "Could not log out"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            success: true,
            message: "Admin logout successful"
        });
    });
});


// Check whether an admin session is active
app.get("/api/admin/status", (req, res) => {
    res.json({
        isAdmin: req.session && req.session.isAdmin === true
    });
});


// Protect admin-only API routes
function requireAdmin(req, res, next) {
    if (req.session && req.session.isAdmin === true) {
        return next();
    }

    return res.status(401).json({
        error: "Admin authentication required"
    });
}


app.patch("/api/machines/:id", requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        // const {
        //     status,
        //     ownerName,
        //     paymentStatus,
        //     startedAt,
        //     endTime
        // } = req.body;
        const {
            status,
            ownerName,
            paymentStatus,
            startedAt,
            endTime,
            fee,
            durationMins
        } = req.body;

        const result = await pool.query(
           
                                // UPDATE machines
                                // SET
                                //     status = $1,
                                //     owner_name = $2,
                                //     payment_status = $3,
                                //     started_at = $4,
                                //     end_time = $5
                                // WHERE id = $6
                                // RETURNING
                                //     id,
                                //     name,
                                //     type,
                                //     number,
                                //     status,
                                //     owner_name AS "ownerName",
                                //     payment_status AS "paymentStatus",
                                //     fee,
                                //     started_at AS "startedAt",
                                //     end_time AS "endTime",
            
                            //     duration_mins AS "durationMins"
           

             `
            UPDATE machines
            SET
                status = COALESCE($1, status),
                owner_name = COALESCE($2, owner_name),
                payment_status = COALESCE($3, payment_status),
                started_at = COALESCE($4, started_at),
                end_time = COALESCE($5, end_time),
                fee = COALESCE($6, fee),
                duration_mins = COALESCE($7, duration_mins)
            WHERE id = $8
            RETURNING
                id,
                name,
                type,
                number,
                status,
                owner_name AS "ownerName",
                payment_status AS "paymentStatus",
                fee,
                started_at AS "startedAt",
                end_time AS "endTime",
                duration_mins AS "durationMins"
            `,
            // [
            //     status,
            //     ownerName,
            //     paymentStatus,
            //     startedAt,
            //     endTime,
            //     id
            // ]
            [
                status,
                ownerName,
                paymentStatus,
                startedAt,
                endTime,
                fee ?? null,
                durationMins ?? null,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Machine not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to update machine"
        });
    }
});


// Serve the frontend website
// app.get("/", (req, res) => {
//     res.sendFile(path.join(frontendPath, "index.html"));
// });
app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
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

// quering the database for all machines 
pool.query("SELECT * FROM machines")
    .then(result => {
        console.log("Machines:", result.rows);
    })
    .catch(error => {
        console.error("Database query failed:", error.message);
    });


//api endpoint to get all machines
// app.get("/api/machines", async (req, res) => {
//     try {
//         const result = await pool.query("SELECT * FROM machines");

//         res.json(result.rows);
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({
//             error: "Failed to fetch machines"
//         });
//     }
// });

//api endpoint to get all machines
app.get("/api/machines", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                name,
                type,
                number,
                status,
                owner_name AS "ownerName",
                payment_status AS "paymentStatus",
                fee,
                started_at AS "startedAt",
                end_time AS "endTime",
                duration_mins AS "durationMins"
            FROM machines
            ORDER BY type, number
        `);

        res.json(result.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to fetch machines"
        });
    }
});

//api endpoint to get all debts
app.get("/api/debts", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                student_name AS "ownerName",
                amount AS fee,
                status,
                machine_name AS "machineName",
                used_at AS "usedAt",
                created_at AS "createdAt"
            FROM debts
            WHERE status = 'unpaid'
            ORDER BY created_at DESC
        `);

        res.json(result.rows);

    } catch (error) {
        console.error("Debt loading error:", error);

        res.status(500).json({
            error: "Failed to fetch debts"
        });
    }
});

//post api endpoint to create a new debt
app.post("/api/debts", requireAdmin, async (req, res) => {
    try {
        const {
            ownerName,
            machineName,
            fee,
            usedAt,
            createdAt
        } = req.body;

        const result = await pool.query(
            `
            INSERT INTO debts (
                student_name,
                amount,
                status,
                machine_name,
                used_at,
                created_at
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING
                id,
                student_name AS "ownerName",
                amount AS fee,
                status,
                machine_name AS "machineName",
                used_at AS "usedAt",
                created_at AS "createdAt"
            `,
            [
                ownerName,
                fee,
                "unpaid",
                machineName,
                usedAt,
                createdAt
            ]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        console.error("Debt creation error:", error);

        res.status(500).json({
            error: "Failed to create debt"
        });
    }
});

//api endpoint to update a debt's status to "paid"
app.patch("/api/debts/:id", requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
            UPDATE debts
            SET status = 'paid'
            WHERE id = $1
            RETURNING
                id,
                student_name AS "ownerName",
                amount AS fee,
                status,
                machine_name AS "machineName",
                used_at AS "usedAt",
                created_at AS "createdAt"
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Debt not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error("Debt payment update error:", error);

        res.status(500).json({
            error: "Failed to update debt"
        });
    }
});

// // Start the local server
// app.listen(PORT, "127.0.0.1", () => {
//     console.log(`Server running at http://localhost:${PORT}`);
// });

// Start the server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
