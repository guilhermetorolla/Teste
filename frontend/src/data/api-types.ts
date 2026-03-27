/**
 * api-types.ts
 *
 * Tipos que espelham exatamente o que o backend retorna.
 * Os mappers convertem para os tipos do frontend (src/data/types.ts)
 * para que nenhuma página precise ser alterada.
 */

import type { Employee, Department, Feedback, RankingEntry, CultureValue } from "./types";

// ─── Tipos da API ─────────────────────────────────────────────────────────────

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: "EMPLOYEE" | "LEADER" | "ADMIN";
  departmentId: string | null;
  avatarUrl: string | null;
  active: boolean;
  createdAt: string;
}

export interface ApiDepartment {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiFeedback {
  id: string;
  senderId: string;
  receiverId: string;
  departmentId: string | null;
  cultureValueId: string;
  message: string;
  coins: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  approvedById: string | null;
  approvedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
  // Relações incluídas pelo backend
  sender: { id: string; name: string; avatarUrl: string | null };
  receiver: { id: string; name: string; avatarUrl: string | null; departmentId: string | null };
  cultureValue: { id: string; name: string };
  department: { id: string; name: string } | null;
}

export interface ApiRankingEntry {
  rank: number;
  userId: string;
  name: string;
  avatarUrl: string | null;
  departmentId: string | null;
  departmentName: string | null;
  totalPoints: number;
}

export interface ApiCultureValue {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  active: boolean;
  createdAt: string;
}

export interface ApiDashboardStats {
  totalCoins: number;
  totalFeedbacks: number;
  activeEmployees: number;
  topValue: string;
  coinsThisMonth: number;
  feedbacksThisMonth: number;
}

// ─── Mappers API → Frontend ───────────────────────────────────────────────────
// As páginas continuam usando os tipos de src/data/types.ts sem mudança.

export function mapUser(u: ApiUser): Employee {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar: u.avatarUrl ?? `https://api.dicebear.com/8.x/avataaars/svg?seed=${u.name}`,
    role: u.role,
    department: "", // preenchido com join quando necessário
    departmentId: u.departmentId ?? "",
    points: 0,      // calculado via ranking — não vem no user diretamente
    status: u.active ? "active" : "inactive",
    joinedAt: u.createdAt,
  };
}

export function mapFeedback(f: ApiFeedback): Feedback {
  return {
    id: f.id,
    fromId: f.senderId,
    fromName: f.sender.name,
    fromAvatar: f.sender.avatarUrl ?? `https://api.dicebear.com/8.x/avataaars/svg?seed=${f.sender.name}`,
    toId: f.receiverId,
    toName: f.receiver.name,
    toAvatar: f.receiver.avatarUrl ?? `https://api.dicebear.com/8.x/avataaars/svg?seed=${f.receiver.name}`,
    toDepartment: f.department?.name ?? "",
    valueId: f.cultureValueId,
    valueName: f.cultureValue.name,
    message: f.message,
    coins: f.coins,
    // Backend usa UPPERCASE, frontend usa lowercase
    status: f.status.toLowerCase() as "pending" | "approved" | "rejected",
    createdAt: f.createdAt,
  };
}

export function mapRankingEntry(e: ApiRankingEntry, index: number): RankingEntry {
  return {
    rank: index + 1,
    employeeId: e.userId,
    name: e.name,
    avatar: e.avatarUrl ?? `https://api.dicebear.com/8.x/avataaars/svg?seed=${e.name}`,
    department: e.departmentName ?? "",
    points: e.totalPoints,
  };
}

export function mapCultureValue(v: ApiCultureValue): CultureValue {
  return {
    id: v.id,
    name: v.name,
    description: v.description,
    icon: v.icon,
    color: v.color,
    usageCount: 0, // não vem da API diretamente — exibir 0 ou buscar separado
  };
}

export function mapDepartment(d: ApiDepartment): Department {
  return {
    id: d.id,
    name: d.name,
    leader: "",
    leaderId: "",
    employeeCount: 0,
    totalPoints: 0,
    color: "222 73% 33%",
  };
}
