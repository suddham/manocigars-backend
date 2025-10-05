const jwt = require("jsonwebtoken");

function authenticateJWT(req, res, next) {
    const authHeader = req.headers["authorization"] || "";
    const [scheme, token] = authHeader.split(" ");

    
    console.log("🚀 ~ :7 ~ authenticateJWT ~ authHeader:", authHeader);
    console.log("🚀 ~ :7 ~ authenticateJWT ~ scheme, token:", scheme, token);
    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ error: "Missing or invalid Authorization header" });
    }
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
        req.user = payload;
        return next();
    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired token" });
    }
}

module.exports = { authenticateJWT };



