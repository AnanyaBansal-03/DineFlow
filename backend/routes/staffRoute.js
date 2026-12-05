const express = require("express");
const {
    listStaff,
    approveUser,
    rejectUser,
    changeRole,
    changeStatus,
} = require("../controllers/staffController");
const { requireRole } = require("../middlewares/tokenVerification");

const router = express.Router();

// Everything here is for Admins only
router.use(requireRole("Admin"));

router.get("/", listStaff);
router.put("/:id/approve", approveUser);
router.delete("/:id", rejectUser);
router.put("/:id/role", changeRole);
router.put("/:id/status", changeStatus);

module.exports = router;
