const User = require("../models/User");

// Add team member
const { uploadFile } = require("../utils/cloudinary"); // correct file

exports.addTeamMember = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const {
      name, companyName, compCode,  currentLevel,
       upcomingLevel,
      currentLocation, serviceLocation, whichLocation,
      dob, mobile, whatsapp, email,
      upline, uplineName, uplineCode,
      saoName, saoCode, sgoName, sgoCode,
      referredBy,
      referenceCode,
      
    } = req.body;

    // Handle uploaded file via multer
    let photoUrl = "";
    if (req.file) {
      const result = await uploadFile(req.file.buffer, 'teamMembers');
      photoUrl = result.url;
    }

    const newMember = {
      name,
      photo: photoUrl,
      companyName,
      compCode,
      currentLevel,
      upcomingLevel,
      currentLocation,
      serviceLocation,
      whichLocation,
      dob,
      mobile,
      whatsapp,
      email,
      upline,
      uplineName,
      uplineCode,
      saoName,
      saoCode,
      sgoName,
      sgoCode,
      referredBy,
      referenceCode,
      addedBy: req.user.id,
    };

    user.teamMembers.push(newMember);
    console.log("===========");
console.log("upline:", upline);
console.log("newMember:", newMember);
console.log("Existing Members:", user.teamMembers);
console.log("===========");
    user.teamSize = user.teamMembers.length;
    await user.save();

    res.status(201).json({ message: "Team member added", teamMembers: user.teamMembers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update team member
exports.updateTeamMember = async (req, res) => {
  try {
    const { userId, memberId } = req.params;
    const updatedData = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const memberIndex = user.teamMembers.findIndex(m => m._id.toString() === memberId);
    if (memberIndex === -1) return res.status(404).json({ message: "Team member not found" });

    // Validate upline if present
    if (updatedData.upline) {
const validUplines = ["R1", "R2"];
      if (!validUplines.includes(updatedData.upline)) {
        return res.status(400).json({ message: "Invalid upline type" });
      }
    }

    user.teamMembers[memberIndex] = {
      ...user.teamMembers[memberIndex]._doc,
      ...updatedData
    };
    await user.save();

    res.json({ message: "Team member updated", teamMembers: user.teamMembers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete team member
exports.deleteTeamMember = async (req, res) => {
  try {
    const { userId, memberId } = req.params;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.teamMembers = user.teamMembers.filter(m => m._id.toString() !== memberId);
    user.teamSize = user.teamMembers.length;
    await user.save();

    res.json({ message: "Team member removed", teamMembers: user.teamMembers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all team members
exports.getTeamMembers = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ teamMembers: user.teamMembers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.getContactByMobile = async (req, res) => {
  try {
    const { mobile } = req.params;

    const contact = await Contact.findOne({ mobile });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    res.json({
      success: true,
      data: contact,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};