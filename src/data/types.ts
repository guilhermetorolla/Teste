export interface Employee {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  department: string;
  departmentId: string;
  points: number;
  status: "active" | "inactive";
  joinedAt: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  leader: string;
  leaderId: string;
  employeeCount: number;
  totalPoints: number;
  color: string;
  status: "active" | "structuring" | "inactive";
  createdAt?: string;
  notes?: string;
  coverImage?: string;
}

export interface CultureValue {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  usageCount: number;
}

export interface Feedback {
  id: string;
  fromId: string;
  fromName: string;
  fromAvatar: string;
  toId: string;
  toName: string;
  toAvatar: string;
  toDepartment: string;
  valueId: string;
  valueName: string;
  message: string;
  coins: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface RankingEntry {
  rank: number;
  employeeId: string;
  name: string;
  avatar: string;
  department: string;
  points: number;
}
