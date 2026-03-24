

const User = require("../models/User");
const cloudinary = require("../utils/cloudinaryConfig");
const streamifier = require("streamifier");

/* ================= SAVE / UPDATE PROFILE ================= */
exports.saveUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const allowedUpdates = [
      "profile",
      "communication",
      "profession",
      "bank",
      "familyDetails",
      "medical",
      "financial",
      "nominee"
    ];

    const updateData = {};

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    /* ✅ Upload Profile Image to Cloudinary */
    if (req.file) {
      const uploadFromBuffer = (fileBuffer) => {
        return new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder: "profile_images",
            },
            (error, result) => {
              if (result) resolve(result);
              else reject(error);
            }
          );
          streamifier.createReadStream(fileBuffer).pipe(stream);
        });
      };

      const result = await uploadFromBuffer(req.file.buffer);

      updateData.profileImage = {
        public_id: result.public_id,
        url: result.secure_url,
      };
    }

    /* ✅ Auto-calculate age */
    if (updateData.profile?.dob) {
      const dob = new Date(updateData.profile.dob);
      const ageDiff = Date.now() - dob.getTime();
      updateData.profile.age = Math.floor(
        ageDiff / (1000 * 60 * 60 * 24 * 365.25)
      );
    }

    /* ✅ Nominee validation */
    if (updateData.nominee?.percentage !== undefined) {
      if (updateData.nominee.percentage !== 100) {
        return res.status(400).json({
          message: "Nominee percentage must be exactly 100%",
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};


/* ================= GET FULL PROFILE ================= */
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("quizResults.quizId", "title totalQuestions");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error("GET PROFILE ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};
