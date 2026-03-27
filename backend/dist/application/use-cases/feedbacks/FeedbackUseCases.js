"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RejectFeedbackUseCase = exports.ApproveFeedbackUseCase = exports.CreateFeedbackUseCase = exports.GetFeedbackByIdUseCase = exports.ListFeedbacksUseCase = void 0;
const AppError_1 = require("../../../shared/errors/AppError");
const pagination_1 = require("../../../shared/utils/pagination");
// ─── List Feedbacks ───────────────────────────────────────────────────────────
class ListFeedbacksUseCase {
    feedbackRepo;
    constructor(feedbackRepo) {
        this.feedbackRepo = feedbackRepo;
    }
    async execute(filters, query) {
        const { page, limit } = (0, pagination_1.parsePagination)(query);
        const { data, total } = await this.feedbackRepo.findAll(filters, { page, limit });
        return (0, pagination_1.paginate)(data, total, page, limit);
    }
}
exports.ListFeedbacksUseCase = ListFeedbacksUseCase;
// ─── Get Feedback By ID ───────────────────────────────────────────────────────
class GetFeedbackByIdUseCase {
    feedbackRepo;
    constructor(feedbackRepo) {
        this.feedbackRepo = feedbackRepo;
    }
    async execute(id) {
        const feedback = await this.feedbackRepo.findById(id);
        if (!feedback)
            throw new AppError_1.NotFoundError("Feedback");
        return feedback;
    }
}
exports.GetFeedbackByIdUseCase = GetFeedbackByIdUseCase;
class CreateFeedbackUseCase {
    feedbackRepo;
    userRepo;
    cultureValueRepo;
    constructor(feedbackRepo, userRepo, cultureValueRepo) {
        this.feedbackRepo = feedbackRepo;
        this.userRepo = userRepo;
        this.cultureValueRepo = cultureValueRepo;
    }
    async execute(input) {
        // Regra: sem auto-reconhecimento
        if (input.senderId === input.receiverId) {
            throw new AppError_1.ValidationError("Você não pode reconhecer a si mesmo.");
        }
        // Valida destinatário
        const receiver = await this.userRepo.findById(input.receiverId);
        if (!receiver)
            throw new AppError_1.NotFoundError("Colaborador destinatário");
        if (!receiver.active)
            throw new AppError_1.ValidationError("Não é possível reconhecer um usuário inativo.");
        // Valida valor cultural
        const value = await this.cultureValueRepo.findById(input.cultureValueId);
        if (!value)
            throw new AppError_1.NotFoundError("Valor cultural");
        if (!value.active)
            throw new AppError_1.ValidationError("Valor cultural inativo.");
        // Valida moedas
        if (input.coins < 1 || input.coins > 100) {
            throw new AppError_1.ValidationError("Moedas devem estar entre 1 e 100.");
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
exports.CreateFeedbackUseCase = CreateFeedbackUseCase;
// ─── Approve Feedback ─────────────────────────────────────────────────────────
class ApproveFeedbackUseCase {
    feedbackRepo;
    pointRepo;
    constructor(feedbackRepo, pointRepo) {
        this.feedbackRepo = feedbackRepo;
        this.pointRepo = pointRepo;
    }
    async execute(feedbackId, approverId, notes) {
        const feedback = await this.feedbackRepo.findById(feedbackId);
        if (!feedback)
            throw new AppError_1.NotFoundError("Feedback");
        // Regra: não pode aprovar o próprio feedback enviado
        if (feedback.senderId === approverId) {
            throw new AppError_1.ForbiddenError("Você não pode aprovar um feedback que você mesmo enviou.");
        }
        // Regra: impede aprovação dupla
        if (feedback.status !== "PENDING") {
            throw new AppError_1.ConflictError(`Feedback já foi ${feedback.status === "APPROVED" ? "aprovado" : "rejeitado"}.`);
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
exports.ApproveFeedbackUseCase = ApproveFeedbackUseCase;
// ─── Reject Feedback ──────────────────────────────────────────────────────────
class RejectFeedbackUseCase {
    feedbackRepo;
    constructor(feedbackRepo) {
        this.feedbackRepo = feedbackRepo;
    }
    async execute(feedbackId, reason) {
        const feedback = await this.feedbackRepo.findById(feedbackId);
        if (!feedback)
            throw new AppError_1.NotFoundError("Feedback");
        if (feedback.status !== "PENDING") {
            throw new AppError_1.ConflictError(`Feedback já foi ${feedback.status === "APPROVED" ? "aprovado" : "rejeitado"}.`);
        }
        return this.feedbackRepo.reject(feedbackId, reason);
    }
}
exports.RejectFeedbackUseCase = RejectFeedbackUseCase;
