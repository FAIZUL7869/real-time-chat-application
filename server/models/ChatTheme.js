
const mongoose = require("mongoose");

const chatThemeSchema = new mongoose.Schema(
    {
        chatId: {
            type: String,
            required: true,
            unique: true,
        },

        participants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true,
            },
        ],

        theme: {
            type: String,
            default: "default",
        },

        backgroundImage: {
            type: String,
            default: "",
        },

        backgroundColor: {
            type: String,
            default: "",
        },

        bubbleColor: {
            type: String,
            default: "",
        },

        brightness: {
            type: Number,
            default: 100,
            min: 20,
            max: 100,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("ChatTheme", chatThemeSchema);
