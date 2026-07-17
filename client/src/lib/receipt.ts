import { jsPDF } from "jspdf";

export type ReceiptData = {
  organizationName: string;
  receiptNumber: string;
  memberName: string;
  mobile: string;
  category: string;
  amount: string;
  paymentDate: string;
  paymentMode: string;
  referenceNumber: string;
  whatsappText: string;
  emailText: string;
  invoice: { title: string; lines: string[] };
};

export function downloadReceiptPdf(receipt: ReceiptData) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(receipt.invoice.title, 14, 20);
  doc.setFontSize(11);
  receipt.invoice.lines.forEach((line, index) => {
    doc.text(line, 14, 34 + index * 8);
  });
  doc.text("This is a computer generated receipt.", 14, 34 + receipt.invoice.lines.length * 8 + 12);
  doc.save(`${receipt.receiptNumber}.pdf`);
}

export function openWhatsAppReceipt(receipt: ReceiptData, mobile?: string) {
  const phone = (mobile || "").replace(/\D/g, "");
  const text = encodeURIComponent(receipt.whatsappText);
  const url = phone
    ? `https://wa.me/91${phone}?text=${text}`
    : `https://wa.me/?text=${text}`;
  window.open(url, "_blank");
}

export function openEmailReceipt(receipt: ReceiptData) {
  const subject = encodeURIComponent(
    `${receipt.organizationName} Receipt ${receipt.receiptNumber}`
  );
  const body = encodeURIComponent(receipt.emailText);
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
}

export function printInvoice(receipt: ReceiptData) {
  const html = `
    <html><head><title>${receipt.receiptNumber}</title>
    <style>body{font-family:Arial,sans-serif;padding:24px}h1{font-size:20px}p{margin:6px 0}</style>
    </head><body>
    <h1>${receipt.invoice.title}</h1>
    ${receipt.invoice.lines.map((line) => `<p>${line}</p>`).join("")}
    <script>window.print()</script>
    </body></html>
  `;
  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(html);
  win.document.close();
}
