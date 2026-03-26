/**
 * Gerenciamento de tokens de formulário de uso único.
 * Em produção, isso seria persistido no banco de dados.
 * Por enquanto, usa localStorage para funcionar offline.
 */

export interface FormToken {
  token: string;
  employeeName?: string;
  profileId?: string;
  createdAt: string;
  usedAt?: string;
  expired: boolean;
}

const STORAGE_KEY = "reconhece_form_tokens";

function getTokens(): FormToken[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveTokens(tokens: FormToken[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
}

export function createFormToken(employeeName?: string, profileId?: string): FormToken {
  const token: FormToken = {
    token: crypto.randomUUID(),
    employeeName,
    profileId,
    createdAt: new Date().toISOString(),
    expired: false,
  };
  const tokens = getTokens();
  tokens.push(token);
  saveTokens(tokens);
  return token;
}

export function validateToken(tokenId: string): FormToken | null {
  const tokens = getTokens();
  const token = tokens.find((t) => t.token === tokenId);
  if (!token || token.expired || token.usedAt) return null;
  return token;
}

export function consumeToken(tokenId: string): boolean {
  const tokens = getTokens();
  const idx = tokens.findIndex((t) => t.token === tokenId);
  if (idx === -1 || tokens[idx].expired || tokens[idx].usedAt) return false;
  tokens[idx].usedAt = new Date().toISOString();
  tokens[idx].expired = true;
  saveTokens(tokens);
  return true;
}

export function getFormLink(token: string): string {
  return `${window.location.origin}/formulario/${token}`;
}
