import type { IFeedbackRepository, FeedbackFilters } from "@domain/repositories/IFeedbackRepository";
import type { IUserRepository } from "@domain/repositories/IUserRepository";
import type { ICultureValueRepository } from "@domain/repositories/ICultureValueRepository";
import type { IPointTransactionRepository } from "@domain/repositories/IPointTransactionRepository";
import {
  NotFoundError,
  ValidationError,
  ConflictError,
  ForbiddenError,
} from "@shared/errors/AppError";
import { paginate, parsePagination } from "@shared/utils/pagination";

// ─── List Feedbacks ───────────────────────────────────────────────────────────

export class ListFeedbacksUseCase {
  constructor(private feedbackRepo: IFeedbackRepository) {}

  async execute(filters: FeedbackFilters, query: Record<string, unknown>) {
    const { page, limit } = parsePagination(query);
    const { data, total } = await this.feedbackRepo.findAll(filters, { page, limit });
    return paginate(data, total, page, limit);
  }
}

// ─── Get Feedback By ID ───────────────────────────────────────────────────────

export class GetFeedbackByIdUseCase {
  constructor(private feedbackRepo: IFeedbackRepository) {}

  async execute(id: string) {
    const feedback = await this.feedbackRepo.findById(id);
    if (!feedback) throw new NotFoundError("Feedback");
    return feedback;
  }
}

// ─── Create Feedback ──────────────────────────────────────────────────────────

interface CreateFeedbackInput {
  senderId: string;
  receiverId: string;
  departmentId?: string;
  cultureValueId: string;
  message: string;
  coins: number;
}

export class CreateFeedbackUseCase {
  constructor(
    private feedbackRepo: IFeedbackRepository,
    private userRepo: IUserRepository,
    private cultureValueRepo: ICultureValueRepository
  ) {}

  async execute(input: CreateFeedbackInput) {
    // Regra: sem auto-reconhecimento
    if (input.senderId === input.receiverId) {
      throw new ValidationError("Você não pode reconhecer a si mesmo.");
    }

    // Valida destinatário
    const receiver = await this.userRepo.findById(input.receiverId);
    if (!receiver) throw new NotFoundError("Colaborador destinatário");
    if (!receiver.active) throw new ValidationError("Não é possível reconhecer um usuário inativo.");

    // Valida valor cultural
    const value = await this.cultureValueRepo.findById(input.cultureValueId);
    if (!value) throw new NotFoundError("Valor cultural");
    if (!value.active) throw new ValidationError("Valor cultural inativo.");

    // Valida moedas
    if (input.coins < 1 || input.coins > 100) {
      throw new ValidationError("Moedas devem estar entre 1 e 100.");
    }

    return this.feedbackRepo.create({
      senderId: input.senderId,
      receiverId: input.receiverId,
      departmentId: input.departmentId ?? null,
      cultureValueId: input.cultureValueId,
      message: input.message,
      coins: input.coins,
    });
  }
}

// ─── Approve Feedback ─────────────────────────────────────────────────────────

export class ApproveFeedbackUseCase {
  constructor(
    private feedbackRepo: IFeedbackRepository,
    private pointRepo: IPointTransactionRepository
  ) {}

  async execute(feedbackId: string, approverId: string, notes?: string) {
    const feedback = await this.feedbackRepo.findById(feedbackId);
    if (!feedback) throw new NotFoundError("Feedback");

    // Regra: não pode aprovar o próprio feedback enviado
    if (feedback.senderId === approverId) {
      throw new ForbiddenError("Você não pode aprovar um feedback que você mesmo enviou.");
    }

    // Regra: impede aprovação dupla
    if (feedback.status !== "PENDING") {
      throw new ConflictError(`Feedback já foi ${feedback.status === "APPROVED" ? "aprovado" : "rejeitado"}.`);
    }

    const approved = await this.feedbackRepo.approve(feedbackId, approverId, notes);

    // Gera transação de pontos para o destinatário
    await this.pointRepo.create({
      userId: feedback.receiverId,
      feedbackId: feedbackId,
      points: feedback.coins,
      type: "CREDIT",
    });

    return approved;
  }
}

// ─── Reject Feedback ──────────────────────────────────────────────────────────

export class RejectFeedbackUseCase {
  constructor(private feedbackRepo: IFeedbackRepository) {}

  async execute(feedbackId: string, reason: string) {
    const feedback = await this.feedbackRepo.findById(feedbackId);
    if (!feedback) throw new NotFoundError("Feedback");

    if (feedback.status !== "PENDING") {
      throw new ConflictError(`Feedback já foi ${feedback.status === "APPROVED" ? "aprovado" : "rejeitado"}.`);
    }

    return this.feedbackRepo.reject(feedbackId, reason);
  }
}
