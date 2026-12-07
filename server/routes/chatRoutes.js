
const express = require("express");
const router = express.Router();

const { getUsers } = require("../controllers/chatController");
const {
    getChatTheme,
    updateChatTheme,
} = require("../controllers/themeController");

const { protect } = require("../middleware/authMiddleware");

router.get("/users", protect, getUsers);

// Chat theme routes
router.get("/theme/:userId", protect, getChatTheme);
router.put("/theme/:userId", protect, updateChatTheme);

module.exports = router;
