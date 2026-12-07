
const mongoose = require("mongoose");
const ChatTheme = require("../models/ChatTheme");
const User = require("../models/User");
const { getIO, getReceiverSocket } = require("../socket");

// Generate the same chat ID for both participants
const createChatId = (userId1, userId2) => {
    return [userId1.toString(), userId2.toString()]
        .sort()
        .join("_");
};

// Get shared chat theme
const getChatTheme = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUserId = req.user._id.toString();

        if (
            !mongoose.Types.ObjectId.isValid(userId) ||
            userId === currentUserId
        ) {
            return res.status(400).json({
                message: "Invalid conversation user",
            });
        }

        const otherUser = await User.findById(userId);

        if (!otherUser) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const chatId = createChatId(currentUserId, userId);

        const chatTheme = await ChatTheme.findOne({
            chatId,
            participants: {
                $all: [currentUserId, userId],
                $size: 2,
            },
        });

        if (!chatTheme) {
            return res.status(200).json({
                theme: "default",
                backgroundImage: "",
                backgroundColor: "",
                bubbleColor: "",
                brightness: 100,
            });
        }

        return res.status(200).json({
            theme: chatTheme.theme,
            backgroundImage: chatTheme.backgroundImage,
            backgroundColor: chatTheme.backgroundColor,
            bubbleColor: chatTheme.bubbleColor,
            brightness: chatTheme.brightness,
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message,
        });
    }
};

// Update shared chat theme
const updateChatTheme = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUserId = req.user._id.toString();

        if (
            !mongoose.Types.ObjectId.isValid(userId) ||
            userId === currentUserId
        ) {
            return res.status(400).json({
                message: "Invalid conversation user",
            });
        }

        const otherUser = await User.findById(userId);

        if (!otherUser) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const {
            theme = "default",
            backgroundImage = "",
            backgroundColor = "",
            bubbleColor = "",
            brightness = 100,
        } = req.body;

        if (
            typeof theme !== "string" ||
            typeof backgroundImage !== "string" ||
            typeof backgroundColor !== "string" ||
            typeof bubbleColor !== "string" ||
            !Number.isFinite(Number(brightness)) ||
            Number(brightness) < 20 ||
            Number(brightness) > 100
        ) {
            return res.status(400).json({
                message: "Invalid theme settings",
            });
        }

        const chatId = createChatId(currentUserId, userId);

        const themeData = {
            theme,
            backgroundImage,
            backgroundColor,
            bubbleColor,
            brightness: Number(brightness),
        };

        let chatTheme = await ChatTheme.findOne({ chatId });

        if (!chatTheme) {
            chatTheme = new ChatTheme({
                chatId,
                participants: [currentUserId, userId],
                ...themeData,
            });
        } else {
            const isParticipant =
                chatTheme.participants.some(
                    (participant) =>
                        participant.toString() === currentUserId
                ) &&
                chatTheme.participants.some(
                    (participant) =>
                        participant.toString() === userId
                );

            if (!isParticipant) {
                return res.status(403).json({
                    message: "Not authorized",
                });
            }

            Object.assign(chatTheme, themeData);
        }

        await chatTheme.save();

        // Notify both participants after successful database save
        const io = getIO();

        [currentUserId, userId].forEach((participantId) => {
            const socketId = getReceiverSocket(participantId);

            if (socketId) {
                io.to(socketId).emit("chatThemeUpdated", {
                    chatId,
                    ...themeData,
                });
            }
        });

        return res.status(200).json({
            message: "Shared chat theme updated successfully",
            ...themeData,
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    getChatTheme,
    updateChatTheme,
};
