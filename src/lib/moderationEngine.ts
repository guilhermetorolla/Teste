import type { ModerationResult, ViolationCategory, SeverityLevel } from "@/data/moderationTypes";

// ─────────────────────────────────────────────────────────────
// Moderation Strategy Interface
// Swap implementations to move from local rules → AI agent
// ─────────────────────────────────────────────────────────────

export interface ModerationStrategy {
  analyze(text: string): Promise<ModerationResult>;
}

// ─────────────────────────────────────────────────────────────
// Strategy 1: Local rule-based (current — no backend needed)
// ─────────────────────────────────────────────────────────────

interface ModerationRule {
  patterns: RegExp[];
  category: ViolationCategory;
  severity: SeverityLevel;
  reason: string;
}

const RULES: ModerationRule[] = [
  {
    patterns: [
      /\b(idiota|imbecil|estúpid[oa]|burr[oa]|otári[oa]|trouxa|babaca|cretino|anta|patétic[oa]|inútil|ridícul[oa]|lixo|nojent[oa]|porcaria)\b/gi,
    ],
    category: "offensive_language",
    severity: "high",
    reason: "Linguagem ofensiva detectada",
  },
  {
    patterns: [
      /\b(merda|porra|caralho|fod[aei]|pqp|vsf|tnc|fdp|arrombad[oa]|desgraçad[oa]|filh[oa]\s*da\s*p|vai\s*se\s*f|vai\s*tomar|cu\b|cuzã[oa])\b/gi,
    ],
    category: "offensive_language",
    severity: "critical",
    reason: "Palavrão ou xingamento grave detectado",
  },
  {
    patterns: [
      /\b(assedi[oa]|cantada|pegad[oa]|gostosa|gostoso|tesão|sarad[oa]|delícia|safad[oa]|pirocud[oa]|bucet|piroc)\b/gi,
    ],
    category: "sexual_content",
    severity: "critical",
    reason: "Conteúdo sexual ou assédio detectado",
  },
  {
    patterns: [
      /\b(vou\s+te\s+pegar|vai\s+pagar|cuidado\s+comigo|ameaç|vou\s+te\s+destruir|acab[oa]\s+com\s+você|vou\s+te\s+ferr|vai\s+se\s+arrepend)\b/gi,
    ],
    category: "threat",
    severity: "critical",
    reason: "Ameaça detectada",
  },
  {
    patterns: [
      /\b(negr[oa]\s+de|viado|sapatão|bicha|travec[oa]|macac[oa]|retardad[oa]|aleijad[oa]|mongoloide|deficient)\b/gi,
    ],
    category: "discrimination",
    severity: "critical",
    reason: "Linguagem discriminatória detectada",
  },
  {
    patterns: [
      /\b(humilha|vergonha\s+alheia|passar\s+vergonha|pagar\s+mico|ridiculariz|expor|zoar|motivo\s+de\s+piada)\b/gi,
    ],
    category: "humiliation",
    severity: "medium",
    reason: "Possível conteúdo humilhante detectado",
  },
  {
    patterns: [
      /\b(incompetent[e]|não\s+presta|não\s+serve|péssim[oa]|horrível|detestável|odiável|insuportável)\b/gi,
    ],
    category: "aggressive_tone",
    severity: "medium",
    reason: "Tom agressivo ou hostil detectado",
  },
  {
    patterns: [
      /\b(assediad[oa]r?|persegu|stalke?|invadi|intimidaç|coaç|pressiona)\b/gi,
    ],
    category: "harassment",
    severity: "high",
    reason: "Possível assédio moral detectado",
  },
];

export class LocalRuleStrategy implements ModerationStrategy {
  async analyze(text: string): Promise<ModerationResult> {
    const normalizedText = text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    const detectedViolations: { category: ViolationCategory; severity: SeverityLevel; reason: string }[] = [];

    for (const rule of RULES) {
      for (const pattern of rule.patterns) {
        pattern.lastIndex = 0;
        if (pattern.test(normalizedText) || pattern.test(text)) {
          detectedViolations.push({
            category: rule.category,
            severity: rule.severity,
            reason: rule.reason,
          });
          break;
        }
      }
    }

    if (detectedViolations.length === 0) {
      return {
        status: "approved",
        violations: [],
        severity: "low",
        reason: "Conteúdo analisado e aprovado automaticamente",
        confidence: 0.95,
      };
    }

    const uniqueViolations = [...new Set(detectedViolations.map((v) => v.category))];
    const severityOrder: SeverityLevel[] = ["low", "medium", "high", "critical"];
    const maxSeverity = detectedViolations.reduce(
      (max, v) => (severityOrder.indexOf(v.severity) > severityOrder.indexOf(max) ? v.severity : max),
      "low" as SeverityLevel
    );

    if (maxSeverity === "critical" || maxSeverity === "high") {
      return {
        status: "blocked",
        violations: uniqueViolations,
        severity: maxSeverity,
        reason: detectedViolations[0].reason,
        confidence: maxSeverity === "critical" ? 0.92 : 0.85,
      };
    }

    return {
      status: "review",
      violations: uniqueViolations,
      severity: "medium",
      reason: detectedViolations[0].reason,
      confidence: 0.7,
    };
  }
}

// ─────────────────────────────────────────────────────────────
// Strategy 2: AI Agent (future — requires Lovable Cloud)
// Uncomment and configure when backend is ready
// ─────────────────────────────────────────────────────────────

/*
export class AIAgentStrategy implements ModerationStrategy {
  private endpoint: string;

  constructor(supabaseUrl: string) {
    this.endpoint = `${supabaseUrl}/functions/v1/moderate-content`;
  }

  async analyze(text: string): Promise<ModerationResult> {
    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      // Fallback to local rules if AI is unavailable
      console.warn("AI moderation unavailable, falling back to local rules");
      return new LocalRuleStrategy().analyze(text);
    }

    const data = await response.json();
    return data as ModerationResult;
  }
}
*/

// ─────────────────────────────────────────────────────────────
// Moderation Engine — singleton with swappable strategy
// ─────────────────────────────────────────────────────────────

class ModerationEngine {
  private strategy: ModerationStrategy;

  constructor(strategy?: ModerationStrategy) {
    this.strategy = strategy ?? new LocalRuleStrategy();
  }

  setStrategy(strategy: ModerationStrategy) {
    this.strategy = strategy;
  }

  analyze(text: string): Promise<ModerationResult> {
    return this.strategy.analyze(text);
  }
}

// Default instance — swap strategy when backend is ready:
// moderationEngine.setStrategy(new AIAgentStrategy(supabaseUrl));
export const moderationEngine = new ModerationEngine();

/**
 * Convenience function — keeps existing call sites working.
 * Now async to support future AI strategy.
 */
export async function analyzeContent(text: string): Promise<ModerationResult> {
  return moderationEngine.analyze(text);
}

/** User-facing moderation messages */
export function getModerationMessage(status: ModerationResult["status"]): string {
  switch (status) {
    case "blocked":
      return "Identificamos linguagem inadequada ou sensível no conteúdo. Reescreva sua mensagem de forma respeitosa para continuar.";
    case "review":
      return "Seu texto precisa ser ajustado antes de ser enviado. Revise o conteúdo e tente novamente.";
    default:
      return "";
  }
}
