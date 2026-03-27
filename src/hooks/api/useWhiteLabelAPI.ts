import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export interface WhiteLabelConfig {
  id: string;
  companyName: string;
  companyLogo?: string;
  companyFavicon?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  customCSS?: string;
  createdAt: string;
  updatedAt: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333";

const DEFAULT_CONFIG: WhiteLabelConfig = {
  id: "default",
  companyName: "Reconhece",
  primaryColor: "#6366f1",
  secondaryColor: "#8b5cf6",
  accentColor: "#ec4899",
  backgroundColor: "#ffffff",
  textColor: "#000000",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export function useWhiteLabelAPI() {
  const { token } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch white label config
  const {
    data: config = DEFAULT_CONFIG,
    isLoading: loadingConfig,
    error: configError,
    refetch: refetchConfig,
  } = useQuery({
    queryKey: ["white-label"],
    queryFn: async () => {
      if (!token) return DEFAULT_CONFIG;

      try {
        const response = await fetch(`${API_URL}/white-label`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          console.warn("Falha ao carregar white label, usando padrão");
          return DEFAULT_CONFIG;
        }

        const result = await response.json();
        return result.data || DEFAULT_CONFIG;
      } catch (error) {
        console.warn("Erro ao carregar white label:", error);
        return DEFAULT_CONFIG;
      }
    },
    enabled: !!token,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update white label config mutation
  const updateWhiteLabelMutation = useMutation({
    mutationFn: async (updates: Partial<WhiteLabelConfig>) => {
      if (!token) throw new Error("Não autenticado");

      const response = await fetch(`${API_URL}/white-label`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Falha ao atualizar white label");
      }

      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["white-label"] });
      toast({ title: "Sucesso", description: "White label atualizado!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Reset white label to defaults mutation
  const resetWhiteLabelMutation = useMutation({
    mutationFn: async () => {
      if (!token) throw new Error("Não autenticado");

      const response = await fetch(`${API_URL}/white-label/reset`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Falha ao restaurar white label");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["white-label"] });
      toast({ title: "Sucesso", description: "White label restaurado!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Apply white label to DOM
  useEffect(() => {
    if (!config) return;

    // Update CSS variables
    const root = document.documentElement;
    root.style.setProperty("--color-primary", config.primaryColor);
    root.style.setProperty("--color-secondary", config.secondaryColor);
    root.style.setProperty("--color-accent", config.accentColor);
    root.style.setProperty("--color-background", config.backgroundColor);
    root.style.setProperty("--color-text", config.textColor);

    // Update page title
    if (config.companyName) {
      document.title = config.companyName;
    }

    // Update favicon
    if (config.companyFavicon) {
      const link = document.querySelector("link[rel='icon']") as HTMLLinkElement;
      if (link) {
        link.href = config.companyFavicon;
      }
    }

    // Apply custom CSS
    if (config.customCSS) {
      let styleElement = document.getElementById("white-label-custom-css") as HTMLStyleElement;
      if (!styleElement) {
        styleElement = document.createElement("style");
        styleElement.id = "white-label-custom-css";
        document.head.appendChild(styleElement);
      }
      styleElement.textContent = config.customCSS;
    }

    // Update Tailwind theme colors
    const style = document.createElement("style");
    style.textContent = `
      :root {
        --primary: ${config.primaryColor};
        --secondary: ${config.secondaryColor};
        --accent: ${config.accentColor};
      }
      
      .bg-primary { background-color: ${config.primaryColor} !important; }
      .text-primary { color: ${config.primaryColor} !important; }
      .border-primary { border-color: ${config.primaryColor} !important; }
      
      .bg-gradient-brand {
        background: linear-gradient(135deg, ${config.primaryColor}, ${config.secondaryColor}) !important;
      }
    `;
    
    // Remove old style if exists
    const oldStyle = document.getElementById("white-label-tailwind-override");
    if (oldStyle) oldStyle.remove();
    
    style.id = "white-label-tailwind-override";
    document.head.appendChild(style);
  }, [config]);

  return {
    config,
    loadingConfig,
    configError,
    refetchConfig,
    updateWhiteLabel: updateWhiteLabelMutation.mutate,
    updateWhiteLabelAsync: updateWhiteLabelMutation.mutateAsync,
    isUpdatingWhiteLabel: updateWhiteLabelMutation.isPending,
    resetWhiteLabel: resetWhiteLabelMutation.mutate,
    resetWhiteLabelAsync: resetWhiteLabelMutation.mutateAsync,
    isResettingWhiteLabel: resetWhiteLabelMutation.isPending,
  };
}
