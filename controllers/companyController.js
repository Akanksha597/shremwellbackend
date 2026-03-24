const Company = require("../models/CompanyModel");


// ================= ADD COMPANY =================
exports.addCompany = async (req, res) => {
  try {
    const { companyName, companyCode, hierarchicalLevel, relationType } = req.body;

    const company = await Company.create({
      companyName,
      companyCode,
      hierarchicalLevel,
      relationType,
      createdBy: req.user.id   // 🔥 store admin id
    });

    res.json({
      message: "Company added successfully",
      company,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ================= GET ALL COMPANIES =================
exports.getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });

    res.json(companies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ================= GET SINGLE COMPANY =================
exports.getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    res.json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ================= UPDATE COMPANY =================
exports.updateCompany = async (req, res) => {
  try {
    const { companyName, companyCode, hierarchicalLevel, relationType } = req.body;

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { companyName, companyCode, hierarchicalLevel, relationType },
      { new: true }
    );

    res.json({
      message: "Company updated successfully",
      company,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// ================= DELETE COMPANY =================
exports.deleteCompany = async (req, res) => {
  try {
    await Company.findByIdAndDelete(req.params.id);

    res.json({ message: "Company deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};