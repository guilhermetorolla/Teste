import { useEffect, useRef } from "react";
import { useNotificationStore } from "./useNotificationStore";

interface RankedEntry {
  id: string;
  name: string;
  position: number;
  coins: number;
}

const STORAGE_KEY = "reconhece:ranking_snapshot";

const MOTIVATIONAL_MESSAGES = [
  "Não desanime! Cada feedback conta. Continue reconhecendo e sendo reconhecido! 💪",
  "Você caiu algumas posições, mas ainda está no jogo! Um reconhecimento pode mudar tudo! 🔥",
  "O ranking é dinâmico — sua próxima conquista pode te levar de volta ao topo! 🚀",
  "Continue firme! Os maiores campeões já estiveram atrás antes de brilhar! ⭐",
  "Sua jornada não acabou! Mostre do que você é capaz e reconquiste sua posição! 💎",
];

const CELEBRATION_MESSAGES = [
  "Parabéns! Você subiu no ranking! Seu esforço está sendo reconhecido! 🎉",
  "Incrível! Sua posição melhorou! Continue assim! 🏆",
  "Você está brilhando! Subiu no ranking e não para de crescer! ✨",
  "Mandou bem! Sua dedicação te levou mais alto no ranking! 🌟",
  "Que evolução! Seu reconhecimento está fazendo diferença! 🔝",
];

function loadSnapshot(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveSnapshot(ranking: RankedEntry[]) {
  const map: Record<string, number> = {};
  ranking.forEach((r) => { map[r.id] = r.position; });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

function pickRandom(arr: string[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Monitors ranking changes and creates notifications for position changes.
 * Call this hook in a component that has access to the current ranking data.
 */
export function useRankingTracker(ranking: RankedEntry[]) {
  const { addNotification } = useNotificationStore();
  const hasChecked = useRef(false);

  useEffect(() => {
    if (ranking.length === 0 || hasChecked.current) return;
    hasChecked.current = true;

    const previousPositions = loadSnapshot();
    const hasPrevious = Object.keys(previousPositions).length > 0;

    if (hasPrevious) {
      ranking.forEach((user) => {
        const prev = previousPositions[user.id];
        if (prev === undefined) return; // new user, skip

        const diff = prev - user.position; // positive = moved up

        if (diff >= 1) {
          // Moved UP
          addNotification({
            type: "ranking_up",
            title: `🏆 ${user.name} subiu para ${user.position}º lugar!`,
            message: pickRandom(CELEBRATION_MESSAGES),
            link: "/ranking",
          });
        } else if (diff <= -1) {
          // Moved DOWN
          addNotification({
            type: "ranking_down",
            title: `📉 ${user.name} desceu para ${user.position}º lugar`,
            message: pickRandom(MOTIVATIONAL_MESSAGES),
            link: "/ranking",
          });
        }
      });
    }

    // Save current snapshot for next comparison
    saveSnapshot(ranking);
  }, [ranking, addNotification]);
}
