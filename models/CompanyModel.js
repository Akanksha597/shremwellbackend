const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
    },

    companyCode: {
      type: String,
      required: true,
      unique: true,
    },

    hierarchicalLevel: {
      type: String,
      required: true,
    },

    relationType: {
      type: String,
      enum: ["R2", "R3"],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Company", companySchema);