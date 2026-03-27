import type {
  IFeedbackRepository,
  FeedbackFilters,
  FeedbackWithRelations,
} from "@domain/repositories/IFeedbackRepository";
import type { Feedback, CreateFeedbackInput } from "@domain/entities/Feedback";
import type { PaginationOptions } from "@domain/repositories/IUserRepository";
import { prisma } from "./client";

const withRelations = {
  sender: { select: { id: true, name: true, avatarUrl: true } },
  receiver: { select: { id: true, name: true, avatarUrl: true, departmentId: true } },
  cultureValue: { select: { id: true, name: true } },
  department: { select: { id: true, name: true } },
} as const;

export class PrismaFeedbackRepository implements IFeedbackRepository {
  async findById(id: string): Promise<FeedbackWithRelations | null> {
    return prisma.feedback.findUnique({
      where: { id },
      include: withRelations,
    }) as Promise<FeedbackWithRelations | null>;
  }

  async findAll(filters: FeedbackFilters = {}, pagination: PaginationOptions = {}) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const where = {
      ...(filters.status && { status: filters.status }),
      ...(filters.senderId && { senderId: filters.senderId }),
      ...(filters.receiverId && { receiverId: filters.receiverId }),
      ...(filters.departmentId && { departmentId: filters.departmentId }),
    };

    const [data, total] = await Promise.all([
      prisma.feedback.findMany({
        where,
        include: withRelations,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.feedback.count({ where }),
    ]);

    return { data: data as FeedbackWithRelations[], total };
  }

  async create(input: CreateFeedbackInput): Promise<Feedback> {
    return prisma.feedback.create({ data: input }) as Promise<Feedback>;
  }

  async approve(id: string, approvedById: string, notes?: string): Promise<Feedback> {
    return prisma.feedback.update({
      where: { id },
      data: {
        status: "APPROVED",
        approvedById,
        approvedAt: new Date(),
        ...(notes && { rejectionReason: notes }),
      },
    }) as Promise<Feedback>;
  }

  async reject(id: string, reason: string): Promise<Feedback> {
    return prisma.feedback.update({
      where: { id },
      data: { status: "REJECTED", rejectionReason: reason },
    }) as Promise<Feedback>;
  }
}
