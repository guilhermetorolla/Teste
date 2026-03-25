import { useState, useCallback } from "react";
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

function load(): CultureData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyData;
    return JSON.parse(raw) as CultureData;
  } catch {
    return emptyData;
  }
}

function persist(data: CultureData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function uid() {
  return crypto.randomUUID();
}

export function useCultureStore() {
  const [data, setData] = useState<CultureData>(load);

  const update = useCallback((fn: (d: CultureData) => CultureData) => {
    setData((prev) => {
      const next = fn(prev);
      persist(next);
      return next;
    });
  }, []);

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
    update((d) => ({ ...d, values: [...d.values, { ...v, id: uid(), order: d.values.length }] }));
  }, [update]);

  const editValue = useCallback((id: string, v: Partial<CultureValueItem>) => {
    update((d) => ({ ...d, values: d.values.map((x) => (x.id === id ? { ...x, ...v } : x)) }));
  }, [update]);

  const removeValue = useCallback((id: string) => {
    update((d) => ({ ...d, values: d.values.filter((x) => x.id !== id) }));
  }, [update]);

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
