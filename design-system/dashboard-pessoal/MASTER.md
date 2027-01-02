# Dashboard Pessoal — Design System 1.4.6

Fonte de verdade da interface, complementar ao AGENTS.md. Resultado da revisão UI UX Pro Max: *Minimalism & Swiss Style* (funcional, grid, baixo custo, contraste e foco). Adaptação ao app existente: não aplicar sugestões de landing page, novas paletas, fontes externas ou GSAP.

## Tokens e componentes
- `src/design/tokens.css`: paletas existentes, preferências, escala de espaços 4/8/12/16/20/24/32 px, controles 44 CSS px, ícones de ação 20 px e navegação 24 px, raios, camadas, motion e superfícies.
- `--accent` é cor editável de preenchimento; `accentInk` seleciona preto/branco por contraste; `--accent-text` é o tom para texto/foco. Use `--text`, `--muted`, `--panel`, `--panel2`, `--border`, `--danger-ink` em vez de cores fixas por tela. Cores de categorias e heatmap são dados, não tokens de status.
- Tipografia de sistema sem fontes remotas; normal 15 px para preservar densidade; campos 16 px (evita zoom automático no iOS). Preferências pequena/grande permanecem. Texto alinhado à esquerda, números tabulares, quebra de linha natural.
- `src/ui/primitives.tsx`: Card, Tabs (filtros com aria-pressed), BarProgress (null = sem dados, distinto de 0%), Empty.
- `src/ui/Modal.tsx`: dialog nativo, título, bloqueio de fundo, fechamento por Escape e área externa, restauração de foco e confinamento de Tab. Não criar overlays modais paralelos.
- `src/ui/CategoryIcon.tsx`: catálogo Lucide, imagens fornecidas pelo usuário, tamanho consistente, ícone decorativo junto ao rótulo.
- `src/features/tasks` e `src/features/dashboard`: módulos de apresentação separados de db/model.

## Layout adaptativo
- 320/375/393 px: dock inferior de cinco destinos; FAB acima dele; ações secundárias em menu; texto quebra sem esconder controles.
- 768 px: dock centralizado, áreas de toque e formulários em grade adequada.
- Desktop a partir de 1000 px: sidebar 184 px com botão de criação integrado (sem cobrir conteúdo), gutters 24 px, conteúdo de até 1280 px incluindo sidebar; painel em duas colunas com widgets respeitando ordem existente. Até 1200 px filtros em duas filas quando necessário.
- Formulários em sheet no celular e dialog centralizado no desktop; altura limitada por viewport dinâmica e scroll interno. Manter zoom e safe areas. Paisagem com cabeçalho sem sticky em telas baixas.
- Elementos muito densos (calendário e mapa anual) têm exceções: não aumentar cada célula indiscriminadamente; manter alternativa de detalhe e títulos acessíveis. A ampliação de mapa é escopo futuro da v1.4.7.

## Acessibilidade e interação
- Foco visível, link para conteúdo, nomes semânticos e estado selecionado; não usar cor como única informação.
- Preferir 44×44 CSS px para ações principais; não confundir com unidades nativas. Respeitar reduced-motion e opções locais; usar transform/opacity quando possível.
- Não alterar destino, regras dos dados ou preferências na refatoração. Validar temas claro/escuro/AMOLED, acento, fonte grande, desktop/mobile, teclado e operação offline.
- Revisão futura: contraste de todas as combinações personalizadas e vidro composto, leitor de tela real, alvo de mapa/calendário, ajuste de formulários e navegação por histórico.
- Capturas com dados fictícios; sem logs pessoais ou deploy sem aprovação.
