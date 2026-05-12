const PDFDocument = require("pdfkit");
const fs = require("fs");

function generateReceipt(data) {
  const doc = new PDFDocument();

  const filePath = `receipt_${data.id}.pdf`;
  doc.pipe(fs.createWriteStream(filePath));

  doc.fontSize(18).text("Gasoline Station Receipt", { align: "center" });
  doc.moveDown();

  doc.text(`Transaction ID: ${data.id}`);
  doc.text(`Fuel Type: ${data.fuel}`);
  doc.text(`Liters: ${data.liters}`);
  doc.text(`Total: ₱${data.total}`);

  doc.end();
}

module.exports = generateReceipt;