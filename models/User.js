const mongoose = require("mongoose");

const teamMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  photo: String,
  companyName: { type: String, required: true },
  compCode: String,
  currentLevel: String,
  upcomingLevel: String,
  currentLocation: String,
  serviceLocation: [String],
  whichLocation: [String],
  dob: Date,
  mobile: String,
  whatsapp: String,
  email: String,

  upline: {
    type: String,
    enum: ["SAO", "SGO", "SSG", "SEL"],
  },

  uplineName: String,
  uplineCode: String,

  // Downline
  saoName: String,
  saoCode: String,
  sgoName: String,
  sgoCode: String,
  ssgCode: String,
  ssgName: String,

  referredBy: String,
  referenceCode: String,
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true, unique: true },
    whatsapp: String,
    currentLocation: String,
    serviceLocation: [String],
    whichLocation: [String],
    companyName: { type: String, required: true },
    employeeCode: { type: String },
    hierarchicalLevel: { type: String },
    relationType: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    password: { type: String, required: true },
    role: { type: String, enum: ["admin", "user"], default: "user" },
    currentLevel: String,
    upcomingLevel: String,
    teamSize: { type: Number, default: 0 },
    totalActive: { type: Number, default: 0 },
    totalInactive: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },   // ⭐ NEW
    otp: String,                                     // ⭐ NEW
    otpExpire: Date,


    // **Array of team members**
    teamMembers: [teamMemberSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);