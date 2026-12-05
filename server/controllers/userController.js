const User = require("../models/User");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");
const { getIO } = require("../socket");
// Get Logged-in User Profile
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");

        res.json({
            message: "Profile fetched successfully",
            user,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Update Logged-in User Profile
const updateProfile = async (req, res) => {
    try {
        const user = req.user;

        user.name = req.body.name || user.name;
        user.bio = req.body.bio || user.bio;
        user.profilePic = req.body.profilePic || user.profilePic;

        const updatedUser = await user.save();

        res.json({
            message: "Profile updated successfully",
            user: updatedUser,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// Upload Profile Picture
const uploadProfilePic = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image",
            });
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(req.file.mimetype)) {
            return res.status(400).json({
                message: "Only JPG, PNG and WEBP images are allowed",
            });
        }

        const streamUpload = () =>
            new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: "soulmate-chat/profile-pictures",
                        transformation: [
                            {
                                width: 800,
                                height: 800,
                                crop: "limit",
                            },
                        ],
                    },
                    (error, result) => {
                        if (result) resolve(result);
                        else reject(error);
                    }
                );

                streamifier
                    .createReadStream(req.file.buffer)
                    .pipe(stream);
            });

        const result = await streamUpload();

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        user.profilePic = result.secure_url;

        const updatedUser = await user.save();

        const updatedProfile = {
            userId: updatedUser._id.toString(),
            profilePic: updatedUser.profilePic,
        };

        const io = getIO();
        io.emit("profileUpdated", updatedProfile);

        res.status(200).json({
            message: "Profile picture updated successfully",
            user: {
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                bio: updatedUser.bio,
                profilePic: updatedUser.profilePic,
            },
        });
    } catch (error) {
        console.error("Profile picture upload error:", error);

        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    uploadProfilePic,
};