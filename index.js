const express = require("express");
const bodyParser = require("body-parser");
const { pool, initDb } = require("./db");
const cors = require("cors");
const authRouter = require("./routes/auth");
const messagesRouter = require("./routes/messages");
const miscRouter = require("./routes/misc");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(bodyParser.json());

const nodeEnv = process.env.NODE_ENV || "development";
const devOpen = nodeEnv !== "production";
const defaultProdOrigin = "http://localhost:5173";
const allowedOrigin = process.env.FRONTEND_ORIGIN || defaultProdOrigin;

const corsOptions = devOpen
    ? { origin: true, credentials: true }
    : { origin: allowedOrigin, credentials: true };

app.use(cors(corsOptions));

app.use((req, res, next) => {
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});



app.use("/api/auth", authRouter);
app.use("/api/messages", messagesRouter);
app.use("/api", miscRouter);



app.get("/", (req, res) => {
    res.send("Mano Cigars Backend running");
});

initDb()
    .then(() => {
        console.log("Database initialized");
        app.listen(PORT, () => {
            console.log(`Server listening on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Failed to initialize database", err);
        process.exit(1);
    });


