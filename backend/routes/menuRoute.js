const express = require("express");
const { 
  getMenu, 
  addMenuItem, 
  updateMenuItem, 
  deleteMenuItem 
} = require("../controllers/menuController");
const { requireActive, requireRole } = require("../middlewares/tokenVerification");

const router = express.Router();

// Everyone approved can read; only Admin can change
router.get("/", requireActive, getMenu);
router.post("/", requireRole("Admin"), addMenuItem);
router.put("/:id", requireRole("Admin"), updateMenuItem);
router.delete("/:id", requireRole("Admin"), deleteMenuItem);

module.exports = router;
