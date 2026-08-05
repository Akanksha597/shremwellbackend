const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
    {
        firstName: String,
        lastName: String,
        nickname: String,

        mobile: {
            type: String,
            required: true,
            unique: true
        },

        alternateMobile: String,
        whatsappNumber: String,
        email: String,

        currentLocation: String,

        workLocation: [String],

        whichLocation: [String],

        contactLevel: String,

        relationType: String,


        publicNote: {
            type: String,
            default: ""
        },

        upline: String,

        uplineName: String,

        uplineCode: String,

        saoName: String,

        saoCode: String,

        sgoName: String,

        sgoCode: String,

        ssgName: String,

        ssgCode: String,

        dateOfBirth: {
            type: Date,
            default: null
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        accountId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }

    },
    {
        timestamps: true
    });

module.exports = mongoose.model("Contact", contactSchema);