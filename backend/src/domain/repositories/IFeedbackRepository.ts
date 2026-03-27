import type { Feedback, CreateFeedbackInput, FeedbackStatus } from "../entities/Feedback";
import type { PaginationOptions } from "./IUserRepository";

export interface FeedbackFilters {
  status?: FeedbackStatus;
  senderId?: string;
  receiverId?: string;
  departmentId?: string;
}

// Rich type com dados relacionados para respostas da API
export interface FeedbackWithRelations extends Feedback {
  sender: { id: string; name: string; avatarUrl: string | null };
  receiver: { id: string; name: string; avatarUrl: string | null; departmentId: string | null };
  cultureValue: { id: string; name: string };
  department: { id: string; name: string } | null;
}

export interface IFeedbackRepository {
  findById(id: string): Promise<FeedbackWithRelations | null>;
  findAll(
    filters?: FeedbackFilters,
    pagination?: PaginationOptions
  ): Promise<{ data: FeedbackWithRelations[]; total: number }>;
  create(input: CreateFeedbackInput): Promise<Feedback>;
  approve(id: string, approvedById: string, notes?: string): Promise<Feedback>;
  reject(id: string, reason: string): Promise<Feedback>;
}
