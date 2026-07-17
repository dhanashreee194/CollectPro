-- Preserve payment history: member delete must not cascade-remove payments.
ALTER TABLE "Payment" DROP CONSTRAINT IF EXISTS "Payment_memberId_fkey";

ALTER TABLE "Payment"
ADD CONSTRAINT "Payment_memberId_fkey"
FOREIGN KEY ("memberId") REFERENCES "Member"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;
