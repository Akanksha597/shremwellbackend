// controllers/authController.js
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const Contact = require("../models/ContactModel");

// Email transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.register = async (req, res) => {
  try {
    const { email } = req.body;

    const record = global.signupOtpStore?.[email];

    if (!record || !record.verified) {
      return res.status(400).json({
        message: "Verify OTP first",
      });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = await User.create({
      ...req.body,
      password: hashedPassword,
    });

    // Automatically connect all existing contacts
    await Contact.updateMany(
      {
        mobile: user.phone.trim(),
      },
      {
        $set: {
          accountId: user._id,
        },
      }
    );

    delete global.signupOtpStore[email];

    res.json({
      message: "Registered successfully",
      user,
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};
// ================= LOGIN =================
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        companyName: user.companyName,
        companyCode: user.companyCode,
        hierarchicalLevel: user.hierarchicalLevel,
        relationType: user.relationType,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= VERIFY OTP =================
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({
      email,
      otp,
      otpExpire: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ message: "Invalid or expired OTP" });

    res.json({ message: "OTP verified successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// controllers/authController.js

// ================= VERIFY EMAIL =================
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    // Example logic: find user by email token
    const user = await User.findOne({ emailToken: token });
    if (!user) return res.status(400).json({ message: "Invalid token" });

    user.isVerified = true;
    user.emailToken = null;
    await user.save();

    res.json({ message: "Email verified successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= FORGOT PASSWORD =================
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.otp = otp;
    user.otpExpire = Date.now() + 5 * 60 * 1000; // 5 minutes
    await user.save();

    await transporter.sendMail({
      to: email,
      subject: "Password Reset OTP",
      html: `<h2>Your OTP is: ${otp}</h2><p>Valid for 5 minutes</p>`,
    });

    res.json({ message: "OTP sent to email" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= RESET PASSWORD =================
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({
      email,
      otp,
      otpExpire: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ message: "Invalid or expired OTP" });

    user.password = await bcrypt.hash(newPassword, 10);
    user.otp = null;
    user.otpExpire = null;

    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= UPDATE PROFILE =================
exports.updateProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedUser = await User.findByIdAndUpdate(id, req.body, { new: true });

    res.json({
      message: "Profile updated",
      user: updatedUser,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ================= GET PROFILE =================
exports.getProfile = async (req, res) => {
  try {

    const { id } = req.params;

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "Profile fetched",
      user,
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

// ================= GET ALL USERS =================
exports.getAllProfiles = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.json({
      message: "All profiles fetched",
      count: users.length,
      users,
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

// DO NOT use User model here
exports.sendSignupOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser && existingUser.password) {
      return res.status(400).json({ message: "User already exists" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // ✅ store in memory (simple way)
    global.signupOtpStore = global.signupOtpStore || {};
    global.signupOtpStore[email] = {
      otp,
      expire: Date.now() + 5 * 60 * 1000,
    };

    await transporter.sendMail({
      to: email,
      subject: "Signup OTP",
      html: `<h2>Your OTP is: ${otp}</h2>`,
    });

    res.json({ message: "OTP sent" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.verifySignupOtp = async (req, res) => {
  const { email, otp } = req.body;

  const record = global.signupOtpStore?.[email];

  if (!record) {
    return res.status(400).json({ message: "OTP not found" });
  }

  if (record.expire < Date.now()) {
    return res.status(400).json({ message: "OTP expired" });
  }

  if (record.otp !== otp) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

  // mark verified
  global.signupOtpStore[email].verified = true;

  res.json({ message: "OTP verified" });
};