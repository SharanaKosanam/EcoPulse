const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();

app.use(cors());
app.use(express.json());

const SECRET_KEY = "ecopulse_secret_key";

// MySQL Connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Sharana@230906#SQL",
    database: "ecopulse"
});

db.connect((err) => {
    if (err) {
        console.log(err);
        return;
    }
    console.log("Connected to MySQL");
});


// =======================
// DASHBOARD API
// =======================
app.get("/", (req, res) => {

    db.query(
        `
        SELECT
            b.building_name,
            e.room_id,
            e.energy_used,
            e.log_date
        FROM energy_logs e
        JOIN buildings b
        ON e.building_id = b.building_id
        `,
        (err, rows) => {

            if (err) {
                console.log(err);
                return res.status(500).send("Database Error");
            }

            res.json(rows);
        }
    );
});


// =======================
// LOGIN API
// =======================
app.post("/login", (req, res) => {

    const { username, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE username = ?",
        [username],
        async (err, results) => {

            if (err) return res.status(500).send(err);

            if (results.length === 0) {
                return res.status(401).json({
                    message: "User not found"
                });
            }

            const user = results[0];

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(401).json({
                    message: "Wrong password"
                });
            }

            const token = jwt.sign(
                { id: user.id, role: user.role },
                SECRET_KEY,
                { expiresIn: "1h" }
            );

            res.json({
                message: "Login successful",
                token
            });
        }
    );
});


// =======================
// REGISTER API
// =======================
app.post("/register", async (req, res) => {

    const { username, password } = req.body;

    try {

        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            [username, hashedPassword],
            (err) => {

                if (err) {
                    return res.status(500).send(err);
                }

                res.json({
                    message: "User created successfully"
                });
            }
        );

    } catch (err) {
        res.status(500).send(err);
    }
});


// =======================
// ADD ENERGY API
// =======================
app.post("/add-energy", (req, res) => {

    const {
        room_id,
        building_id,
        energy_used,
        log_date
    } = req.body;

    db.query(
        `
        INSERT INTO energy_logs
        (room_id, building_id, energy_used, log_date)
        VALUES (?, ?, ?, ?)
        `,
        [room_id, building_id, energy_used, log_date],
        (err) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    message: "Database Error"
                });
            }

            res.json({
                message: "Record Added Successfully"
            });
        }
    );
});


// =======================
// BUILDING ANALYTICS
// =======================
app.get("/building-analytics", (req, res) => {

    db.query(
        `
        SELECT 
            b.building_name,
            SUM(e.energy_used) AS total_energy
        FROM energy_logs e
        JOIN buildings b
        ON e.building_id = b.building_id
        GROUP BY b.building_name
        ORDER BY total_energy DESC
        `,
        (err, rows) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    message: "Database Error"
                });
            }

            res.json(rows);
        }
    );
});


// =======================
// START SERVER
// =======================
app.listen(8080, () => {
    console.log("Server running on 8080");
}); 