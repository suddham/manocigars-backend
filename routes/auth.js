const { Router } = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../db");

const router = Router();

router.post("/register", async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ error: "email and password are required" });
        }
        const existing = await pool.query("SELECT id FROM users WHERE email=$1", [email]);
        if (existing.rowCount > 0) {
            return res.status(409).json({ error: "Email already in use" });
        }
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);
        const { rows } = await pool.query(
            "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at",
            [email, passwordHash]
        );
        const user = rows[0];
        const token = jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET || "dev_secret", { expiresIn: "7d" });
        res.status(201).json({ user: { id: user.id, email: user.email }, token });
    } catch (err) {
        console.error("POST /api/auth/register failed", err);
        res.status(500).json({ error: "Registration failed" });
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ error: "email and password are required" });
        }
        const { rows } = await pool.query("SELECT id, email, password_hash FROM users WHERE email=$1", [email]);
        if (rows.length === 0) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        const user = rows[0];
        const ok = await bcrypt.compare(password, user.password_hash);
        if (!ok) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        const token = jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET || "dev_secret", { expiresIn: "7d" });
        res.json({ user: { id: user.id, email: user.email }, token });
    } catch (err) {
        console.error("POST /api/auth/login failed", err);
        res.status(500).json({ error: "Login failed" });
    }
});

module.exports = router;



