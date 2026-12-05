const express = require("express");
const { 
  addCategory, 
  getCategories, 
  updateCategory, 
  deleteCategory 
} = require("../controllers/categoryController");
const { requireActive, requireRole } = require("../middlewares/tokenVerification");

const router = express.Router();

// Everyone approved can read; only Admin can change
router.get("/", requireActive, getCategories);
router.post("/", requireRole("Admin"), addCategory);
router.put("/:id", requireRole("Admin"), updateCategory);
router.delete("/:id", requireRole("Admin"), deleteCategory);

module.exports = router;
