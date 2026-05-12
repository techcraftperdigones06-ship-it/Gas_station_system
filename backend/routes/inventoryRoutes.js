const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", (req, res) => {
  db.query("SELECT * FROM fuel_types", (err, result) => {
    res.json(result);
  });
});

module.exports = router;