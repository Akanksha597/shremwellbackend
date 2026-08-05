const express = require("express");
const router = express.Router();
const teamController = require("../controllers/teamController");
const { protect } = require("../middleware/authMiddleware");
const parser = require("../middleware/upload"); // Multer middleware

// Add member with file upload
router.post("/add/:userId", protect, parser.single("photo"), teamController.addTeamMember);


// Update member with optional file upload
router.put("/update/:userId/:memberId", protect, parser.single("photo"), teamController.updateTeamMember);

// Delete member
router.delete("/delete/:userId/:memberId", protect, teamController.deleteTeamMember);

// Get members
router.get("/all/:userId", protect, teamController.getTeamMembers);


module.exports = router;