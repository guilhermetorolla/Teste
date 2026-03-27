// src/domain/entities/MuralEvent.ts

export type MuralEventType = "FEEDBACK_APPROVED" | "ACHIEVEMENT" | "ANNOUNCEMENT" | "CUSTOM";

export interface MuralEvent {
  id: string;
  type: MuralEventType;
  feedbackId: string | null;
  title: string;
  message: string;
  imageUrl: string | null;
  authorName: string | null;
  recipientName: string | null;
  highlight: boolean;
  active: boolean;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateMuralEventInput = Omit<MuralEvent, "id" | "createdAt" | "updatedAt">;
export type UpdateMuralEventInput = Partial<Omit<MuralEvent, "id" | "createdAt" | "updatedAt">>;
