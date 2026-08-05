const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const { protect } = require("../middleware/authMiddleware");

const {
  createContact,
  getContacts,
  getSingleContact,
  updateContact,
  deleteContact,
  importContacts,
  useExistingContact,
  checkMobile,
  getContactByMobile,
  getBirthdayContacts,
} = require("../controllers/contactController");

router.post("/", protect, createContact);

router.get("/", protect, getContacts);

router.get("/contact-by-mobile/:mobile", protect, getContactByMobile);

router.get("/birthday-dashboard", protect, getBirthdayContacts);

router.get("/:id", protect, getSingleContact);

router.put("/:id", protect, updateContact);

router.delete("/:id", protect, deleteContact);

router.post("/use-existing", protect, useExistingContact);
router.post(
  "/check-mobile",protect, checkMobile);

router.post(
  "/import",
  protect,
  upload.single("file"),
  importContacts
);

module.exports = router;