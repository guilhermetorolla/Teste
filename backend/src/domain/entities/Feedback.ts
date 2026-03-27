export type FeedbackStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Feedback {
  id: string;
  senderId: string;
  receiverId: string;
  departmentId: string | null;
  cultureValueId: string;
  message: string;
  coins: number;
  status: FeedbackStatus;
  approvedById: string | null;
  approvedAt: Date | null;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateFeedbackInput = Pick<
  Feedback,
  "senderId" | "receiverId" | "departmentId" | "cultureValueId" | "message" | "coins"
>;
