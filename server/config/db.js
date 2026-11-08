const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
            connectTimeoutMS: 10000,
        });

        console.log("✅ MongoDB Connected");

    } catch (error) {
        console.error("❌ Database Connection Error:", error.message);
        process.exit(1);
    }
};

// Monitor MongoDB connection status
mongoose.connection.on("disconnected", () => {
    console.error("⚠️ MongoDB Disconnected");
});

mongoose.connection.on("reconnected", () => {
    console.log("✅ MongoDB Reconnected");
});

mongoose.connection.on("error", (error) => {
    console.error("❌ MongoDB Runtime Error:", error.message);
});

module.exports = connectDB;
