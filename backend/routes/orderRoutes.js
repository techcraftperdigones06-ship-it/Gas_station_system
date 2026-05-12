const express = require("express");
const router = express.Router();
const db = require("../config/db");

// CREATE ORDER
router.post("/", (req, res) => {
  const { customer_id, fuel_id, liters } = req.body;

  db.query(
    "INSERT INTO orders (customer_id, fuel_id, liters, status) VALUES (?,?,?,?)",
    [customer_id, fuel_id, liters, "pending"],
    (err, result) => {
      if (err) return res.status(500).json(err);
      // ✅ Return the new order ID so customer.html polling works
      res.json({ message: "Order placed", id: result.insertId });
    }
  );
});

// GET ALL ORDERS — used by customer.html to detect when status becomes "completed"
router.get("/", (req, res) => {
  const query = `
    SELECT 
      o.id,
      o.customer_id,
      o.fuel_id,
      f.name AS fuel_name,
      o.liters,
      o.status,
      o.created_at
    FROM orders o
    JOIN fuel_types f ON o.fuel_id = f.id
    ORDER BY o.id DESC
  `;
  db.query(query, (err, result) => {
    if (err) {
      console.error("ORDER FETCH ERROR:", err);
      return res.status(500).json({ message: "Failed to load orders" });
    }
    res.json(result);
  });
});

// GET PENDING ORDERS ONLY — used by cashier.html
router.get("/pending", (req, res) => {
  const query = `
    SELECT 
      o.id,
      o.customer_id,
      o.fuel_id,
      f.name AS fuel_name,
      o.liters,
      o.status,
      o.created_at
    FROM orders o
    JOIN fuel_types f ON o.fuel_id = f.id
    WHERE o.status = 'pending'
    ORDER BY o.id ASC
  `;
  db.query(query, (err, result) => {
    if (err) {
      console.error("ORDER FETCH ERROR:", err);
      return res.status(500).json({ message: "Failed to load orders" });
    }
    res.json(result);
  });
});

module.exports = router;
