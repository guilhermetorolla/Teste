import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface FeedbackData {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  receiverId: string;
  receiverName: string;
  receiverAvatar?: string;
  departmentId?: string;
  cultureValueId: string;
  cultureValueTitle: string;
  message: string;
  coins: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface CreateFeedbackInput {
  receiverId: string;
  cultureValueId: string;
  message: string;
  coins: number;
  departmentId?: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333";

export function useFeedbacksAPI() {
  const { token } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all feedbacks
  const {
    data: feedbacks = [],
    isLoading: loadingFeedbacks,
    error: feedbacksError,
    refetch: refetchFeedbacks,
  } = useQuery({
    queryKey: ["feedbacks"],
    queryFn: async () => {
      if (!token) return [];

      const response = await fetch(`${API_URL}/feedbacks`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Falha ao carregar feedbacks");
      }

      const result = await response.json();
      return result.data || [];
    },
    enabled: !!token,
    staleTime: 30000, // 30 seconds
  });

  // Fetch single feedback
  const useFeedbackById = (id: string) => {
    return useQuery({
      queryKey: ["feedback", id],
      queryFn: async () => {
        if (!token) return null;

        const response = await fetch(`${API_URL}/feedbacks/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Falha ao carregar feedback");
        }

        const result = await response.json();
        return result.data;
      },
      enabled: !!token && !!id,
    });
  };

  // Create feedback mutation
  const createFeedbackMutation = useMutation({
    mutationFn: async (input: CreateFeedbackInput) => {
      if (!token) throw new Error("Não autenticado");

      const response = await fetch(`${API_URL}/feedbacks`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Falha ao criar feedback");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feedbacks"] });
      toast({ title: "Sucesso", description: "Feedback criado com sucesso!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Approve feedback mutation
  const approveFeedbackMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) => {
      if (!token) throw new Error("Não autenticado");

      const response = await fetch(`${API_URL}/feedbacks/${id}/approve`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ notes }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Falha ao aprovar feedback");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feedbacks"] });
      toast({ title: "Sucesso", description: "Feedback aprovado!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Reject feedback mutation
  const rejectFeedbackMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      if (!token) throw new Error("Não autenticado");

      const response = await fetch(`${API_URL}/feedbacks/${id}/reject`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Falha ao rejeitar feedback");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feedbacks"] });
      toast({ title: "Sucesso", description: "Feedback rejeitado!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Get pending feedbacks for approval
  const getPendingFeedbacks = () => {
    return feedbacks.filter((f: FeedbackData) => f.status === "PENDING");
  };

  // Get feedbacks sent by user
  const getSentFeedbacks = (userId: string) => {
    return feedbacks.filter((f: FeedbackData) => f.senderId === userId);
  };

  // Get feedbacks received by user
  const getReceivedFeedbacks = (userId: string) => {
    return feedbacks.filter((f: FeedbackData) => f.receiverId === userId);
  };

  // Calculate total coins distributed
  const getTotalCoinsDistributed = () => {
    return feedbacks.reduce((sum: number, f: FeedbackData) => sum + f.coins, 0);
  };

  // Get top receiver
  const getTopReceiver = () => {
    const map: Record<string, { name: string; coins: number }> = {};
    feedbacks.forEach((f: FeedbackData) => {
      if (!map[f.receiverId]) {
        map[f.receiverId] = { name: f.receiverName, coins: 0 };
      }
      map[f.receiverId].coins += f.coins;
    });
    return Object.values(map).sort((a, b) => b.coins - a.coins)[0] || null;
  };

  return {
    feedbacks,
    loadingFeedbacks,
    feedbacksError,
    refetchFeedbacks,
    useFeedbackById,
    createFeedback: createFeedbackMutation.mutate,
    createFeedbackAsync: createFeedbackMutation.mutateAsync,
    isCreatingFeedback: createFeedbackMutation.isPending,
    approveFeedback: approveFeedbackMutation.mutate,
    approveFeedbackAsync: approveFeedbackMutation.mutateAsync,
    isApprovingFeedback: approveFeedbackMutation.isPending,
    rejectFeedback: rejectFeedbackMutation.mutate,
    rejectFeedbackAsync: rejectFeedbackMutation.mutateAsync,
    isRejectingFeedback: rejectFeedbackMutation.isPending,
    getPendingFeedbacks,
    getSentFeedbacks,
    getReceivedFeedbacks,
    getTotalCoinsDistributed,
    getTopReceiver,
  };
}
