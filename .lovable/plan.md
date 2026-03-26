

# Redesign do Painel do Lider — Visual Ibiunet

## O que muda

Transformar o painel atual (funcional mas generico) em uma pagina com a identidade visual Ibiunet: gradientes brand (azul escuro para azul claro), cards com glass effect, icones com fundo gradiente, tipografia mais expressiva, e micro-interacoes que seguem o padrao do Dashboard e Ranking.

## Alteracoes em `src/pages/LeaderPanelPage.tsx`

### Header
- Substituir o PageHeader simples por um header com gradiente brand (`bg-gradient-brand`) incluindo saudacao personalizada ao lider, nome do departamento em destaque e um icone decorativo

### KPI Cards
- Cada card com gradiente unico (brand, gold, celebration, e um accent)
- Icones com fundo translucido arredondado
- Animacao de entrada escalonada (fade-in + scale-in com delay)
- Variantes visuais mais ricas que as atuais

### Team Cards
- Borda esquerda colorida por status (accent para ativo, muted para inativo)
- Hover com elevacao + brilho sutil na borda
- Avatar com ring colorido (primary para ativos)
- Barra de progresso mini mostrando pontos relativos ao top do time
- Animacao de entrada escalonada nos cards

### Feedback Rapido
- Card lateral com gradiente sutil no header (bg-gradient-brand no topo)
- Icone Send animado
- Botao com gradiente brand ao inves de cor solida
- Borda com glow effect no hover

### Empty State
- Ilustracao com o estilo Ibiunet (icone grande com gradiente + texto motivacional)

### Responsividade
- Manter layout empilhado no mobile
- Cards de equipe em coluna unica no mobile

## Detalhes tecnicos
- Usar classes utilitarias ja existentes: `bg-gradient-brand`, `bg-gradient-gold`, `bg-gradient-celebration`, `shadow-brand`, `shadow-gold`, `glass`
- Animacoes via classes Tailwind: `animate-fade-in`, `animate-scale-in` com `animation-delay` inline
- Nenhum arquivo novo necessario, apenas reescrever `LeaderPanelPage.tsx`
- Toda logica de dados permanece inalterada

