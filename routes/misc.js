const { Router } = require("express");

const router = Router();

router.get("/test", (req, res) => {
    res.json({ ok: true, message: "Backend is up" });
});

module.exports = router;



