const express = require("express");
const router = express.Router();
const db = require("../config/db");
const generateReceipt = require("../utils/receipt");

// PROCESS TRANSACTION
router.post("/", (req, res) => {
  const { order_id, cashier_id, fuel_id, liters, total } = req.body;

  // Save transaction
  db.query(
    "INSERT INTO transactions (order_id,cashier_id,total_amount) VALUES (?,?,?)",
    [order_id, cashier_id, total]
  );

  // Deduct stock
  db.query(
    "UPDATE fuel_types SET stock_liters = stock_liters - ? WHERE id=?",
    [liters, fuel_id]
  );

  // Check stock
  db.query(
    "SELECT stock_liters FROM fuel_types WHERE id=?",
    [fuel_id],
    (err, result) => {
      if (result[0].stock_liters < 100) {
        db.query(
          "INSERT INTO alerts (message) VALUES (?)",
          ["⚠️ Fuel is below 100 liters"]
        );
      }
    }
  );

  // Generate receipt
  generateReceipt({
    id: order_id,
    fuel: fuel_id,
    liters,
    total
  });

  res.json({ message: "Transaction completed" });
});

module.exports = router;