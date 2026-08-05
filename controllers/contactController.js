const Contact = require("../models/ContactModel");
const UserContact = require("../models/UserContactModel");
const User = require("../models/User");
const XLSX = require("xlsx");

// ===============================
// CREATE CONTACT
// ===============================
// ===============================
// CREATE CONTACT
// ===============================
exports.createContact = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      nickname,
      mobile,
      alternateMobile,
      whatsappNumber,
      email,
      currentLocation,
      workLocation,
      whichLocation,
      contactLevel,
      relationType,
      personalNote,
      publicNote,
      upline,
      uplineName,
      uplineCode,
      saoName,
      saoCode,
      sgoName,
      sgoCode,
      ssgName,
      ssgCode,
      dateOfBirth,
    } = req.body;

    if (!mobile) {
      return res.status(400).json({
        success: false,
        message: "Mobile number is required",
      });
    }

    const userId = req.user.id;

    // Check if contact already exists
    // Check if contact already exists
let contact = await Contact.findOne({ mobile });

if (contact) {
  // Check whether this user already has this contact
  const alreadyAdded = await UserContact.findOne({
    user: userId,
    contact: contact._id,
  });

  if (alreadyAdded) {
    return res.status(400).json({
      success: false,
      message: "Contact already exists in your list.",
    });
  }

  // Create mapping for current user
  await UserContact.create({
    user: userId,
    contact: contact._id,
    personalNote,
    isOwner: false,
  });

  return res.status(200).json({
    success: true,
    message: "Contact added successfully.",
    data: contact,
  });
}

    // Check whether this mobile belongs to a registered user
    const existingUser = await User.findOne({
      phone: mobile,
    });

  contact = await Contact.create({
  firstName,
  lastName,
  nickname,
  mobile,
  alternateMobile,
  whatsappNumber,
  email,
  currentLocation,
  dateOfBirth,

  workLocation: Array.isArray(workLocation)
    ? workLocation
    : workLocation
    ? [workLocation]
    : [],

  whichLocation: Array.isArray(whichLocation)
    ? whichLocation
    : whichLocation
    ? [whichLocation]
    : [],

  contactLevel,
  relationType,
  publicNote,

  upline,
  uplineName,
  uplineCode,

  saoName,
  saoCode,

  sgoName,
  sgoCode,

  ssgName,
  ssgCode,

  createdBy: userId,

  // Automatically link registered user
  accountId: existingUser ? existingUser._id : null,
});

    // Create User Contact Mapping
    await UserContact.create({
      user: userId,
      contact: contact._id,
      personalNote,
      isOwner: true,
    });

    return res.status(201).json({
      success: true,
      message: "Contact Created Successfully",
      data: contact,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// USE EXISTING CONTACT
// ===============================
exports.useExistingContact = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      contactId,
      personalNote,
    } = req.body;

    const alreadyAdded = await UserContact.findOne({
      user: userId,
      contact: contactId,
    });

    if (alreadyAdded) {
      return res.status(400).json({
        success: false,
        message: "Already added.",
      });
    }

    await UserContact.create({
      user: userId,
      contact: contactId,
      personalNote,
      isOwner: false,
    });

    return res.status(200).json({
      success: true,
      message: "Contact added successfully.",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// GET CONTACT LIST
// ===============================
exports.getContacts = async (req, res) => {
  try {
    const contacts = await UserContact.find({
      user: req.user.id,
    })
      .populate({
        path: "contact",
        populate: {
          path: "accountId",
          select:
            "name phone email companyName employeeCode hierarchicalLevel relationType",
        },
      })
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// GET SINGLE CONTACT
// ===============================
exports.getSingleContact = async (req, res) => {
  try {
    const userContact = await UserContact.findOne({
      user: req.user.id,
      contact: req.params.id,
    }).populate({
      path: "contact",
      populate: {
        path: "accountId",
        select:
          "name phone email companyName employeeCode hierarchicalLevel relationType",
      },
    });

    if (!userContact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...userContact.contact.toObject(),
        personalNote: userContact.personalNote,
      },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// UPDATE CONTACT
// ===============================
exports.updateContact = async (req, res) => {
  try {
    const {
      personalNote,
      mobile,
    } = req.body;

    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    Object.assign(contact, req.body);

    // Update accountId if mobile belongs to registered user
    if (mobile) {
      const existingUser = await User.findOne({
        phone: mobile,
      });

      contact.accountId = existingUser ? existingUser._id : null;
    }

    await contact.save();

    // Update personal note only for current user
    if (personalNote !== undefined) {
      await UserContact.findOneAndUpdate(
        {
          user: req.user.id,
          contact: contact._id,
        },
        {
          personalNote,
        }
      );
    }

    return res.status(200).json({
      success: true,
      message: "Contact Updated Successfully",
      data: contact,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// DELETE CONTACT
// ===============================
exports.deleteContact = async (req, res) => {
  try {
    const contactId = req.params.id;

    // Remove mapping
    await UserContact.deleteOne({
      user: req.user.id,
      contact: contactId,
    });

    // Check whether other users still use this contact
    const remaining = await UserContact.countDocuments({
      contact: contactId,
    });

    // Delete master contact only if unused
    if (remaining === 0) {
      await Contact.findByIdAndDelete(contactId);
    }

    return res.status(200).json({
      success: true,
      message: "Contact Deleted Successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// IMPORT CONTACTS
// ===============================
exports.importContacts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an Excel file.",
      });
    }

    const userId = req.user.id;

    const workbook = XLSX.read(req.file.buffer);

    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json(sheet);

    let imported = 0;
    let skipped = 0;

    for (const row of rows) {
      const mobile = String(
        row["Phone 1 - Value"] || ""
      ).trim();

      if (!mobile) {
        skipped++;
        continue;
      }

      const contactData = {
        firstName: row["First Name"] || "",
        lastName: row["Last Name"] || "",
        nickname: row["Nickname"] || "",

        mobile,

        alternateMobile: row["Alternate Mobile"] || "",
        whatsappNumber: row["Whatsapp Number"] || "",
        email: row["Email"] || "",

        currentLocation: row["Current Location"] || "",

        dateOfBirth: row["Date of Birth"]
          ? new Date(row["Date of Birth"])
          : null,

        workLocation: row["Work Location"]
          ? String(row["Work Location"])
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean)
          : [],

        whichLocation: row["Which Location"]
          ? String(row["Which Location"])
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean)
          : [],

        contactLevel: row["Contact Level"] || "",
        relationType: row["Relation Type"] || "",

        publicNote: row["Public Note"] || "",

        upline: row["Upline"] || "",
        uplineName: row["Upline Name"] || "",
        uplineCode: row["Upline Code"] || "",

        saoName: row["SAO Name"] || "",
        saoCode: row["SAO Code"] || "",

        sgoName: row["SGO Name"] || "",
        sgoCode: row["SGO Code"] || "",

        ssgName: row["SSG Name"] || "",
        ssgCode: row["SSG Code"] || "",

        createdBy: userId,
      };

      let contact = await Contact.findOne({
        mobile,
      });

      if (!contact) {
        contact = await Contact.create(contactData);
        imported++;

        // Auto connect registered account
        const existingUser = await User.findOne({
          phone: mobile,
        });

        if (existingUser) {
          contact.accountId = existingUser._id;
          await contact.save();
        }
      } else {
        skipped++;
      }

      const alreadyMapped = await UserContact.findOne({
        user: userId,
        contact: contact._id,
      });

      if (!alreadyMapped) {
        await UserContact.create({
          user: userId,
          contact: contact._id,
          isOwner:
            contact.createdBy?.toString() ===
            userId,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Contacts Imported Successfully",
      imported,
      skipped,
      total: rows.length,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// ===============================
// CHECK MOBILE
// ===============================
exports.checkMobile = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({
        success: false,
        message: "Mobile number is required",
      });
    }

    // Check if registered user exists
    const existingUser = await User.findOne({ phone: mobile });

    // Check Contact table
    const contact = await Contact.findOne({ mobile });

    if (!contact) {
      return res.status(200).json({
        success: true,
        exists: false,
        isUser: !!existingUser,
        user: existingUser || null,
      });
    }

    const alreadyAdded = await UserContact.findOne({
      user: req.user.id,
      contact: contact._id,
    });

    return res.status(200).json({
      success: true,
      exists: true,
      isUser: !!existingUser,
      alreadyAdded: !!alreadyAdded,
      data: contact,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// GET CONTACT BY MOBILE
// ===============================
exports.getContactByMobile = async (req, res) => {
  try {
    const { mobile } = req.params;

    const contact = await Contact.findOne({ mobile }).populate({
      path: "accountId",
      select:
        "name phone email companyName employeeCode hierarchicalLevel relationType",
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ===============================
// GET BIRTHDAY CONTACTS
// ===============================
exports.getBirthdayContacts = async (req, res) => {
  try {
    const { type } = req.query;

    const userContacts = await UserContact.find({
      user: req.user.id,
    }).populate("contact");

    const today = new Date();

    const filtered = userContacts
      .map((item) => item.contact)
      .filter((contact) => {
        if (!contact || !contact.dateOfBirth) return false;

        const dob = new Date(contact.dateOfBirth);

        if (type === "today") {
          return (
            dob.getDate() === today.getDate() &&
            dob.getMonth() === today.getMonth()
          );
        }

        if (type === "month") {
          return dob.getMonth() === today.getMonth();
        }

        if (type === "week") {
          const birthday = new Date(
            today.getFullYear(),
            dob.getMonth(),
            dob.getDate()
          );

          const start = new Date(today);
          start.setHours(0, 0, 0, 0);
          start.setDate(today.getDate() - today.getDay());

          const end = new Date(start);
          end.setDate(start.getDate() + 6);
          end.setHours(23, 59, 59, 999);

          return birthday >= start && birthday <= end;
        }

        return false;
      });

    return res.status(200).json({
      success: true,
      count: filtered.length,
      data: filtered,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};