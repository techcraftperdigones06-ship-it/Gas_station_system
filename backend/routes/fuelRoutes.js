const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET
router.get("/", (req, res) => {
  db.query("SELECT * FROM fuel_types", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

// ADD
router.post("/", (req, res) => {
  const { name, price_per_liter, stock_liters } = req.body;

  db.query(
    "INSERT INTO fuel_types (name,price_per_liter,stock_liters) VALUES (?,?,?)",
    [name, price_per_liter, stock_liters],
    err => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Fuel added" });
    }
  );
});

// CHECK STOCK
router.post("/check-stock", (req, res) => {
  const { fuel_id, liters } = req.body;

  db.query(
    "SELECT stock_liters FROM fuel_types WHERE id=?",
    [fuel_id],
    (err, result) => {
      const stock = result[0].stock_liters;

      if (liters > stock) return res.json({ allowed: false, stock });

      res.json({ allowed: true, stock });
    }
  );
});

module.exports = router;