import { useState, useCallback, useEffect } from "react";
import type { Prize } from "@/data/prizeTypes";

const STORAGE_KEY = "reconhece:prizes";

function load(): Prize[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : seedPrizes;
  } catch {
    return seedPrizes;
  }
}

function save(data: Prize[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const seedPrizes: Prize[] = [
  { id: "prize-1", name: "Day Off", description: "Um dia de folga remunerado para recarregar as energias.", requiredCoins: 100, category: "Benefício", status: "active", imageUrl: "", note: "", order: 0 },
  { id: "prize-2", name: "Vale Presente R$50", description: "Vale presente no valor de R$50 em loja parceira.", requiredCoins: 200, category: "Produto", status: "active", imageUrl: "", note: "", order: 1 },
  { id: "prize-3", name: "Curso Online", description: "Acesso a um curso online de sua escolha na plataforma parceira.", requiredCoins: 350, category: "Treinamento", status: "active", imageUrl: "", note: "", order: 2 },
  { id: "prize-4", name: "Jantar para Dois", description: "Experiência gastronômica em restaurante parceiro.", requiredCoins: 500, category: "Experiência", status: "active", imageUrl: "", note: "", order: 3 },
];

export function usePrizeStore() {
  const [prizes, setPrizes] = useState<Prize[]>(load);

  useEffect(() => save(prizes), [prizes]);

  const addPrize = useCallback((p: Omit<Prize, "id" | "order">) => {
    setPrizes((prev) => [...prev, { ...p, id: `prize-${Date.now()}`, order: prev.length }]);
  }, []);

  const editPrize = useCallback((id: string, p: Partial<Prize>) => {
    setPrizes((prev) => prev.map((x) => (x.id === id ? { ...x, ...p } : x)));
  }, []);

  const removePrize = useCallback((id: string) => {
    setPrizes((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const toggleStatus = useCallback((id: string) => {
    setPrizes((prev) => prev.map((x) => (x.id === id ? { ...x, status: x.status === "active" ? "inactive" : "active" } : x)));
  }, []);

  return { prizes, addPrize, editPrize, removePrize, toggleStatus };
}
