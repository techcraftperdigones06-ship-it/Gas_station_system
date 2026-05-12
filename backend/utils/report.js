const PDFDocument = require("pdfkit");

function generateReport(res, sales) {
  const doc = new PDFDocument();

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "inline; filename=report.pdf");

  doc.pipe(res);

  doc.fontSize(20).text("Gas Station Sales Report", { align: "center" });
  doc.moveDown();

  sales.forEach(s => {
    doc.text(`Fuel: ${s.fuel_type} | Liters: ${s.liters} | Total: ₱${s.total_amount}`);
  });

  doc.end();
}

module.exports = generateReport;