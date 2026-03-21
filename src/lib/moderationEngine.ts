import type { ModerationResult, ViolationCategory, SeverityLevel } from "@/data/moderationTypes";

// Pattern-based moderation — structured for future AI/API replacement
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

/**
 * Analyzes text content for moderation.
 * Structured for future replacement with AI-based moderation API.
 */
export function analyzeContent(text: string): ModerationResult {
  const normalizedText = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  const detectedViolations: { category: ViolationCategory; severity: SeverityLevel; reason: string }[] = [];

  for (const rule of RULES) {
    for (const pattern of rule.patterns) {
      // Reset lastIndex for global regexes
      pattern.lastIndex = 0;
      if (pattern.test(normalizedText) || pattern.test(text)) {
        detectedViolations.push({
          category: rule.category,
          severity: rule.severity,
          reason: rule.reason,
        });
        break; // One match per rule is enough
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

  const hasCritical = maxSeverity === "critical";
  const hasHigh = maxSeverity === "high";

  if (hasCritical) {
    return {
      status: "blocked",
      violations: uniqueViolations,
      severity: "critical",
      reason: detectedViolations[0].reason,
      confidence: 0.92,
    };
  }

  if (hasHigh) {
    return {
      status: "blocked",
      violations: uniqueViolations,
      severity: "high",
      reason: detectedViolations[0].reason,
      confidence: 0.85,
    };
  }

  // Medium severity → review
  return {
    status: "review",
    violations: uniqueViolations,
    severity: "medium",
    reason: detectedViolations[0].reason,
    confidence: 0.7,
  };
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
