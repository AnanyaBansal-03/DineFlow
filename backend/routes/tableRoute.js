const express = require("express");
const { addTable, getTables, updateTable } = require("../controllers/tableController");
const { requireActive, requireRole } = require("../middlewares/tokenVerification");

const router = express.Router();

router.route("/")
  .post(requireRole("Admin"), addTable)
  .get(requireActive, getTables);

router.route("/:id")
  .put(requireRole("Admin", "Waiter"), updateTable);

module.exports = router;
