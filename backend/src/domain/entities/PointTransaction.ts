export type TransactionType = "CREDIT" | "DEBIT";

export interface PointTransaction {
  id: string;
  userId: string;
  feedbackId: string;
  points: number;
  type: TransactionType;
  createdAt: Date;
}

export type CreatePointTransactionInput = Omit<PointTransaction, "id" | "createdAt">;
