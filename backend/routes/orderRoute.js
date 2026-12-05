const express = require("express");

const {
  addOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  addItemToOrder,
  decreaseItemQuantity,
  updatePaymentMethod, // Add this
} = require("../controllers/orderController");

const { requireActive, requireRole } = require("../middlewares/tokenVerification");

const router = express.Router();

// ============================
// Base Routes
// ============================

router
  .route("/")
  .post(requireRole("Admin", "Waiter"), addOrder)
  .get(requireActive, getOrders);

router
  .route("/:id")
  .get(requireActive, getOrderById)
  // Kitchen can change the order status only (checked inside updateOrder)
  .put(requireActive, updateOrder)
  .delete(requireRole("Admin"), deleteOrder);

// ============================
// Item Management Routes
// ============================

// Add item (increase if exists)
router.post("/:id/add-item", requireRole("Admin", "Waiter"), addItemToOrder);

// Decrease item quantity
router.put("/:id/decrease-item", requireRole("Admin", "Waiter"), decreaseItemQuantity);

// ============================
// 💳 PAYMENT ROUTE (Simplified)
// ============================

// Update payment method
router.put("/:id/payment-method", requireRole("Admin", "Waiter"), updatePaymentMethod);

module.exports = router;