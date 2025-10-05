const { Router } = require("express");
const { pool } = require("../db");
const { authenticateJWT } = require("../middleware/auth");

const router = Router();

router.get("/", async (req, res) => {
    try {
        const { rows } = await pool.query("SELECT id, content, created_at FROM messages ORDER BY id DESC LIMIT 100");
        res.json(rows);
    } catch (err) {
        console.error("GET /api/messages failed", err);
        res.status(500).json({ error: "Failed to fetch messages" });
    }
});

router.post("/", authenticateJWT, async (req, res) => {
    const { content } = req.body || {};
    if (!content || typeof content !== "string") {
        return res.status(400).json({ error: "content (string) is required" });
    }
    try {
        const { rows } = await pool.query(
            "INSERT INTO messages (content) VALUES ($1) RETURNING id, content, created_at",
            [content]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error("POST /api/messages failed", err);
        res.status(500).json({ error: "Failed to create message" });
    }
});

module.exports = router;



