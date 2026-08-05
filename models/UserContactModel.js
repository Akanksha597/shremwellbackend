const mongoose = require("mongoose");

const userContactSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    contact: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contact",
      required: true,
    },

    // Personal note (visible only to this user)
    personalNote: {
      type: String,
      default: "",
    },

    isOwner: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

userContactSchema.index(
  {
    user: 1,
    contact: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model("UserContact", userContactSchema);