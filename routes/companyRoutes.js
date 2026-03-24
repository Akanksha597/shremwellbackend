const express = require("express");
const router = express.Router();
const companyController = require("../controllers/companyController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// ADMIN
router.post("/add", protect, adminOnly, companyController.addCompany);
router.put("/update/:id", protect, adminOnly, companyController.updateCompany);
router.delete("/delete/:id", protect, adminOnly, companyController.deleteCompany);

// PUBLIC (for signup dropdown)
router.get("/public", companyController.getCompanies);

// PROTECTED
router.get("/", protect, companyController.getCompanies);
router.get("/:id", protect, companyController.getCompany);

module.exports = router;