const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { verifyToken, authorize } = require("../middleware/auth");
const PDFDocument = require("pdfkit");


// CREATE SALE
router.post("/", verifyToken, authorize("cashier"), (req, res) => {
  const { fuel_id, liters, total_amount } = req.body;

  const updateQuery = `
    UPDATE fuel_types
    SET stock_liters = stock_liters - ?
    WHERE id = ? AND stock_liters >= ?
  `;

  db.query(updateQuery, [liters, fuel_id, liters], (err, result) => {
    if (result.affectedRows === 0)
      return res.status(400).json({ message: "Not enough stock" });

    db.query(
      "INSERT INTO sales (fuel_id, liters, total_amount) VALUES (?,?,?)",
      [fuel_id, liters, total_amount],
      err2 => {
        if (err2) return res.status(500).json(err2);

        // ALERT
        db.query(
          "SELECT stock_liters FROM fuel_types WHERE id=?",
          [fuel_id],
          (err3, r) => {
            if (r[0].stock_liters < 100) {
              db.query(
                "INSERT INTO alerts (message) VALUES (?)",
                ["⚠️ Low fuel stock"]
              );
            }
          }
        );

        res.json({ message: "Transaction complete" });
      }
    );
  });
});

// GET SALES
router.get("/", (req, res) => {
  db.query(`
    SELECT s.id, f.name AS fuel, s.liters, s.total_amount, s.created_at
    FROM sales s
    JOIN fuel_types f ON s.fuel_id = f.id
  `, (err, result) => {
    res.json(result);
  });
});

// SUMMARY
router.get("/summary", (req, res) => {
  db.query(`
    SELECT 
      SUM(total_amount) totalSales,
      SUM(liters) totalLiters,
      COUNT(*) totalTransactions
    FROM sales
  `, (err, result) => {
    res.json(result[0]);
  });
});

// 🔹 GENERATE REPORT (PDF)
router.get("/report", (req, res) => {
  db.query(`
    SELECT f.name AS fuel, s.liters, s.total_amount, s.created_at
    FROM sales s
    JOIN fuel_types f ON s.fuel_id = f.id
  `, (err, result) => {

    if (err) return res.status(500).json(err);

    const doc = new PDFDocument();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "inline; filename=report.pdf");

    doc.pipe(res);

    doc.fontSize(18).text("Gas Station Sales Report", { align: "center" });
    doc.moveDown();

    result.forEach(s => {
      doc.text(`Fuel: ${s.fuel}`);
      doc.text(`Liters: ${s.liters}`);
      doc.text(`Total: ₱${s.total_amount}`);
      doc.text(`Date: ${s.created_at}`);
      doc.moveDown();
    });

    doc.end();
  });
});

router.post("/process-order", (req, res) => {
  const { order_id } = req.body;

  // 1. Get order details
  db.query(
    "SELECT * FROM orders WHERE id=?",
    [order_id],
    (err, result) => {

      if (result.length === 0)
        return res.status(404).json({ message: "Order not found" });

      const order = result[0];

      // 2. Get fuel price
      db.query(
        "SELECT price_per_liter FROM fuel_types WHERE id=?",
        [order.fuel_id],
        (err2, fuelRes) => {

          const price = fuelRes[0].price_per_liter;
          const total = price * order.liters;

          // 3. Deduct stock safely
          db.query(
            `UPDATE fuel_types
             SET stock_liters = stock_liters - ?
             WHERE id=? AND stock_liters >= ?`,
            [order.liters, order.fuel_id, order.liters],
            (err3, updateRes) => {

              if (updateRes.affectedRows === 0)
                return res.status(400).json({ message: "Not enough stock" });

              // 4. Insert into sales
              db.query(
                "INSERT INTO sales (order_id, fuel_id, liters, total_amount) VALUES (?,?,?,?)",
                [order.id, order.fuel_id, order.liters, total],
                (err4) => {

                  // 5. Update order status
                  db.query(
                    "UPDATE orders SET status='completed' WHERE id=?",
                    [order.id]
                  );

                  res.json({ message: "Order processed" });
                }
              );
            }
          );
        }
      );
    }
  );
});

module.exports = router;