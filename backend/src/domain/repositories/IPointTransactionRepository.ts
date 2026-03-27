import type { PointTransaction, CreatePointTransactionInput } from "../entities/PointTransaction";

export interface RankingEntry {
  userId: string;
  name: string;
  avatarUrl: string | null;
  departmentId: string | null;
  departmentName: string | null;
  totalPoints: number;
}

export interface IPointTransactionRepository {
  create(input: CreatePointTransactionInput): Promise<PointTransaction>;
  findByUserId(userId: string): Promise<PointTransaction[]>;
  getTotalPointsByUser(userId: string): Promise<number>;
  getRanking(limit?: number): Promise<RankingEntry[]>;
}
