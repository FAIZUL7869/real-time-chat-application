const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const { initializeSocket } = require("./socket");

const authRoutes = require("./routes/authRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const messageRoutes = require("./routes/messageRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
    },
});

// Initialize Socket.IO
initializeSocket(io);

// Connect MongoDB
connectDB();
// HTTP Request Monitoring
app.use((req, res, next) => {
    const startTime = Date.now();

    console.log(`➡️ ${req.method} ${req.originalUrl}`);

    res.on("finish", () => {
        console.log(
            `⬅️ ${req.method} ${req.originalUrl} - ${res.statusCode} - ${Date.now() - startTime}ms`
        );
    });

    next();
});
// Middleware
app.use(cors({
    origin: [
        "http://localhost:5174",
        "http://localhost:5175",
        "http://192.168.1.6:5174",
        "https://soulmate-chat-seven.vercel.app",
        "https://soulmate-chat-git-voice-calling-faizul7869s-projects.vercel.app"
    ],
    credentials: true,
}));
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/chat", chatRoutes);

// Test Route
app.get("/", (req, res) => {
    res.send("SoulMate Chat Backend is Running 🚀");
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});
