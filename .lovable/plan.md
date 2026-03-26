

# Painel do Líder — Plano de implementação

## Visão geral

Criar uma página completa em `src/pages/LeaderPanelPage.tsx` que substitui o placeholder atual, oferecendo ao líder uma visão consolidada do seu departamento com KPIs, lista da equipe e envio rápido de feedback.

## Estrutura da página

```text
┌──────────────────────────────────────────────────┐
│  PageHeader: "Painel do Líder" + nome do dept.   │
├──────────────────────────────────────────────────┤
│  KPI Cards (4 colunas)                           │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐            │
│  │Membros│ │Feedb.│ │Moedas│ │Ranking│           │
│  │ativos │ │mês   │ │time  │ │dept.  │           │
│  └──────┘ └──────┘ └──────┘ └──────┘            │
├──────────────────────────────────────────────────┤
│  2 colunas: Equipe (2/3) │ Feedback rápido (1/3) │
│  ┌─────────────────────┐ │ ┌──────────────────┐  │
│  │ Busca + lista cards │ │ │ Select destinat. │  │
│  │ Avatar, nome, cargo │ │ │ Select tipo      │  │
│  │ pontos, feedbacks   │ │ │ Textarea msg     │  │
│  │ badge status        │ │ │ Input moedas     │  │
│  └─────────────────────┘ │ │ Botão Enviar     │  │
│                          │ └──────────────────┘  │
└──────────────────────────────────────────────────┘
```

## Alterações por arquivo

### 1. `src/pages/LeaderPanelPage.tsx` (novo)
- Usar `useAuth()` para obter `user.departmentId`
- Usar `useEmployees()` filtrando por departamento do líder
- Usar `useFeedbackStore()` para KPIs e envio rápido
- Usar `useDepartments()` para nome/info do departamento
- **KPIs**: membros ativos, feedbacks do mês, moedas acumuladas do time, posição do dept. no ranking
- **Lista da equipe**: cards com avatar, nome, cargo, pontos recebidos, nº de feedbacks, status badge; campo de busca
- **Feedback rápido**: formulário lateral com select de membro, tipo de feedback, mensagem, moedas, botão enviar (chama `addFeedback`)
- Responsivo: em mobile, layout empilhado (equipe acima, form abaixo)

### 2. `src/App.tsx`
- Importar `LeaderPanelPage` e substituir a rota `/lider` que usa `PlaceholderPage`

## Detalhes técnicos
- Reutilizar `KpiCard`, `PageHeader`, `AppLayout` existentes
- Formulário de feedback rápido usa os mesmos tipos e lógica do `NewFeedbackDialog`
- Filtro de equipe: `employees.filter(e => e.departmentId === user.departmentId)`
- KPI "feedbacks do mês": filtrar por `createdAt` no mês corrente
- Toast de sucesso ao enviar feedback

