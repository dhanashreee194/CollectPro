import prisma from "../prisma/client";
import { AppError } from "../middleware/error.middleware";
import { getSettings } from "./settings.service";

function fillTemplate(template: string, values: Record<string, string>) {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{{${key}}}`, value),
    template
  );
}

export const getPaymentReceipt = async (paymentId: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      member: {
        include: { category: true },
      },
    },
  });

  if (!payment) throw new AppError("Payment not found", 404);

  const settings = await getSettings();
  const receiptNumber =
    payment.receiptNumber ||
    `RCP-${payment.createdAt.getFullYear()}${String(
      payment.createdAt.getMonth() + 1
    ).padStart(2, "0")}-${payment.id.slice(-6).toUpperCase()}`;

  if (!payment.receiptNumber) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { receiptNumber },
    });
  }

  const values = {
    organizationName: settings.data.organizationName,
    receiptNumber,
    memberName: payment.member.name,
    mobile: payment.member.mobile,
    category: payment.member.category.name,
    amount: Number(payment.amount).toLocaleString("en-IN"),
    paymentDate: payment.paymentDate.toLocaleDateString("en-IN"),
    paymentMode: payment.paymentMode,
    referenceNumber: payment.referenceNumber || "-",
    notes: payment.notes || "-",
  };

  return {
    success: true,
    data: {
      ...values,
      paymentId: payment.id,
      memberId: payment.memberId,
      amountRaw: Number(payment.amount),
      whatsappText: fillTemplate(
        settings.data.whatsappReceiptTemplate,
        values
      ),
      emailText: fillTemplate(settings.data.emailReceiptTemplate, values),
      invoice: {
        title: `${settings.data.organizationName} Payment Receipt`,
        lines: [
          `Receipt No: ${receiptNumber}`,
          `Member: ${values.memberName}`,
          `Mobile: ${values.mobile}`,
          `Category: ${values.category}`,
          `Amount: INR ${values.amount}`,
          `Date: ${values.paymentDate}`,
          `Mode: ${values.paymentMode}`,
          `Reference: ${values.referenceNumber}`,
        ],
      },
    },
  };
};
