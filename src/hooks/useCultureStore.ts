import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, USE_MOCK } from "@/lib/api";
import type { CultureData, CultureValueItem, CultureBehavior, CultureCampaign, CultureContent, CultureHighlight } from "@/data/cultureTypes";

const STORAGE_KEY = "reconhece:culture";

const emptyData: CultureData = {
  message: { title: "", content: "" },
  mission: { mission: "", vision: "" },
  values: [],
  behaviors: [],
  campaigns: [],
  contents: [],
  highlights: [],
};

function loadLocal(): CultureData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData;
    return JSON.parse(raw) as CultureData;
  } catch {
    return emptyData;
  }
}

function persistLocal(data: CultureData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function uid() {
  return crypto.randomUUID();
}

const cultureKeys = {
  all: ["culture"] as const,
  data: () => [...cultureKeys.all, "data"] as const,
};

export function useCultureStore() {
  const queryClient = useQueryClient();

  const { data = emptyData } = useQuery({
    queryKey: cultureKeys.data(),
    queryFn: async (): Promise<CultureData> => {
      if (USE_MOCK) return loadLocal();
      try {
        // Try to fetch culture data from API
        const [values, config] = await Promise.all([
          apiFetch<any[]>("/culture-values").catch(() => []),
          apiFetch<any>("/culture/config").catch(() => null),
        ]);

        const apiData: CultureData = {
          message: config?.message ?? { title: "", content: "" },
          mission: config?.mission ?? { mission: "", vision: "" },
          values: values.map((v: any, i: number) => ({
            id: v.id,
            title: v.name ?? v.title ?? "",
            description: v.description ?? "",
            icon: v.icon ?? "",
            order: v.order ?? i,
          })),
          behaviors: config?.behaviors ?? [],
          campaigns: config?.campaigns ?? [],
          contents: config?.contents ?? [],
          highlights: config?.highlights ?? [],
        };
        return apiData;
      } catch {
        return loadLocal();
      }
    },
    retry: false,
    staleTime: 60_000,
  });

  // Generic mutation helper that updates local cache optimistically
  const mutateData = useMutation({
    mutationFn: async (newData: CultureData) => {
      if (USE_MOCK) {
        persistLocal(newData);
        return newData;
      }
      // In API mode, sync changes — for now we update individual endpoints
      // This is a simplified approach; in production you'd call specific endpoints
      try {
        await apiFetch("/culture/config", {
          method: "PUT",
          body: JSON.stringify({
            message: newData.message,
            mission: newData.mission,
            behaviors: newData.behaviors,
            campaigns: newData.campaigns,
            contents: newData.contents,
            highlights: newData.highlights,
          }),
        });
      } catch {
        // Fallback: persist locally
        persistLocal(newData);
      }
      return newData;
    },
    onMutate: async (newData) => {
      await queryClient.cancelQueries({ queryKey: cultureKeys.data() });
      queryClient.setQueryData(cultureKeys.data(), newData);
      return newData;
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: cultureKeys.all });
    },
  });

  const update = useCallback((fn: (d: CultureData) => CultureData) => {
    const current = queryClient.getQueryData<CultureData>(cultureKeys.data()) ?? emptyData;
    const next = fn(current);
    mutateData.mutate(next);
  }, [queryClient, mutateData]);

  // Value CRUD — also sync individual values to API
  const valueMutation = useMutation({
    mutationFn: async ({ action, id, value }: { action: "add" | "edit" | "remove"; id?: string; value?: any }) => {
      if (USE_MOCK) return;
      try {
        if (action === "add") {
          await apiFetch("/culture-values", { method: "POST", body: JSON.stringify(value) });
        } else if (action === "edit" && id) {
          await apiFetch(`/culture-values/${id}`, { method: "PUT", body: JSON.stringify(value) });
        } else if (action === "remove" && id) {
          await apiFetch(`/culture-values/${id}`, { method: "DELETE" });
        }
      } catch {
        // Silently fall back — local state already updated
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cultureKeys.all });
    },
  });

  // Message
  const updateMessage = useCallback((title: string, content: string) => {
    update((d) => ({ ...d, message: { title, content } }));
  }, [update]);

  // Mission/Vision
  const updateMission = useCallback((mission: string, vision: string) => {
    update((d) => ({ ...d, mission: { mission, vision } }));
  }, [update]);

  // Values CRUD
  const addValue = useCallback((v: Omit<CultureValueItem, "id" | "order">) => {
    const newValue = { ...v, id: uid(), order: data.values.length };
    update((d) => ({ ...d, values: [...d.values, newValue] }));
    valueMutation.mutate({ action: "add", value: { name: v.title, description: v.description, icon: v.icon } });
  }, [update, data.values.length, valueMutation]);

  const editValue = useCallback((id: string, v: Partial<CultureValueItem>) => {
    update((d) => ({ ...d, values: d.values.map((x) => (x.id === id ? { ...x, ...v } : x)) }));
    valueMutation.mutate({ action: "edit", id, value: v });
  }, [update, valueMutation]);

  const removeValue = useCallback((id: string) => {
    update((d) => ({ ...d, values: d.values.filter((x) => x.id !== id) }));
    valueMutation.mutate({ action: "remove", id });
  }, [update, valueMutation]);

  const reorderValues = useCallback((ids: string[]) => {
    update((d) => ({
      ...d,
      values: ids.map((id, i) => {
        const found = d.values.find((x) => x.id === id)!;
        return { ...found, order: i };
      }),
    }));
  }, [update]);

  // Behaviors CRUD
  const addBehavior = useCallback((b: Omit<CultureBehavior, "id" | "order">) => {
    update((d) => ({ ...d, behaviors: [...d.behaviors, { ...b, id: uid(), order: d.behaviors.length }] }));
  }, [update]);

  const editBehavior = useCallback((id: string, b: Partial<CultureBehavior>) => {
    update((d) => ({ ...d, behaviors: d.behaviors.map((x) => (x.id === id ? { ...x, ...b } : x)) }));
  }, [update]);

  const removeBehavior = useCallback((id: string) => {
    update((d) => ({ ...d, behaviors: d.behaviors.filter((x) => x.id !== id) }));
  }, [update]);

  const reorderBehaviors = useCallback((ids: string[]) => {
    update((d) => ({
      ...d,
      behaviors: ids.map((id, i) => {
        const found = d.behaviors.find((x) => x.id === id)!;
        return { ...found, order: i };
      }),
    }));
  }, [update]);

  // Campaigns CRUD
  const addCampaign = useCallback((c: Omit<CultureCampaign, "id">) => {
    update((d) => ({ ...d, campaigns: [...d.campaigns, { ...c, id: uid() }] }));
  }, [update]);

  const editCampaign = useCallback((id: string, c: Partial<CultureCampaign>) => {
    update((d) => ({ ...d, campaigns: d.campaigns.map((x) => (x.id === id ? { ...x, ...c } : x)) }));
  }, [update]);

  const removeCampaign = useCallback((id: string) => {
    update((d) => ({ ...d, campaigns: d.campaigns.filter((x) => x.id !== id) }));
  }, [update]);

  const toggleCampaignFeatured = useCallback((id: string) => {
    update((d) => ({ ...d, campaigns: d.campaigns.map((x) => (x.id === id ? { ...x, featured: !x.featured } : x)) }));
  }, [update]);

  // Contents CRUD
  const addContent = useCallback((c: Omit<CultureContent, "id">) => {
    update((d) => ({ ...d, contents: [...d.contents, { ...c, id: uid() }] }));
  }, [update]);

  const editContent = useCallback((id: string, c: Partial<CultureContent>) => {
    update((d) => ({ ...d, contents: d.contents.map((x) => (x.id === id ? { ...x, ...c } : x)) }));
  }, [update]);

  const removeContent = useCallback((id: string) => {
    update((d) => ({ ...d, contents: d.contents.filter((x) => x.id !== id) }));
  }, [update]);

  // Highlights CRUD
  const addHighlight = useCallback((h: Omit<CultureHighlight, "id">) => {
    update((d) => ({ ...d, highlights: [...d.highlights, { ...h, id: uid() }] }));
  }, [update]);

  const editHighlight = useCallback((id: string, h: Partial<CultureHighlight>) => {
    update((d) => ({ ...d, highlights: d.highlights.map((x) => (x.id === id ? { ...x, ...h } : x)) }));
  }, [update]);

  const removeHighlight = useCallback((id: string) => {
    update((d) => ({ ...d, highlights: d.highlights.filter((x) => x.id !== id) }));
  }, [update]);

  const isEmpty = !data.message.title && !data.mission.mission && data.values.length === 0 && data.behaviors.length === 0 && data.campaigns.length === 0 && data.contents.length === 0 && data.highlights.length === 0;

  return {
    data,
    isEmpty,
    updateMessage,
    updateMission,
    addValue, editValue, removeValue, reorderValues,
    addBehavior, editBehavior, removeBehavior, reorderBehaviors,
    addCampaign, editCampaign, removeCampaign, toggleCampaignFeatured,
    addContent, editContent, removeContent,
    addHighlight, editHighlight, removeHighlight,
  };
}
