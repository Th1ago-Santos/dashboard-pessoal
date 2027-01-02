# Histórico
## 1.4.6 — Fundação técnica e Design System
- Separa componentes visuais, formulários, tarefas e indicadores em módulos reutilizáveis.
- Centraliza tokens de tema, espaçamento e controles; melhora foco, contraste de ações, progresso acessível e adaptação mobile/desktop.
- Modais nativos isolam o fundo, mantêm foco e restauram o controle anterior, incluindo editor de recorrência.
- Sem alteração de regras de negócio, dependências, banco IndexedDB, backups ou fluxo de publicação.

## 1.4.5 — Segurança e publicação
- Atualiza Vitest para 4.1.12 e Zod para 4.6.7. Mantém o formato das revisões semanais, dos backups e do IndexedDB.
- Amplia a validação para branches e PRs, inclui auditorias e monitoramento semanal e exige autorização manual da versão e do commit para o Pages.
- Documenta proteções administrativas recomendadas e recuperação em SECURITY.md.

## 1.4.4 — Estabilidade e integridade
- A conclusão acompanha a edição de subtarefas em tarefas únicas, ocorrências e séries.
- O mapa de calor usa a conclusão real ponderada, sem alterar os indicadores ou as sequências.
- A restauração valida vínculos, identificadores e conclusão antes de oferecer uma cópia de segurança e substituir os dados em uma transação.
- A exclusão de categorias pede confirmação e preserva o bloqueio de categorias vinculadas.
- Sem migração de banco, mudança no formato de backup ou atualização de dependências.

## 1.4.3 — Refinamento visual mobile
- Barra inferior e botão flutuante em um único dock responsivo, sem sobreposição durante a rolagem.
- Tarefas mais compactas; ações agrupadas no menu em telas pequenas, sem perder edição ou justificativa.
- Ícones, subtarefas, contraste e filtros adaptados, mantendo áreas de toque de 44 px.
- Sem alterações no esquema IndexedDB.

## 1.4.2 — Revisão de UI/UX e subtarefas
- Conclusão individual persistente, progresso e conclusão automática da tarefa principal.
- Ajustes responsivos nos cartões, formulários, filtros, calendário e navegação.
- Versão em revisão visual, sem publicação automática na branch de desenvolvimento.

## 1.4.1 — Fluidez e justificativas
- Animações, gestos de deslize, toque prolongado, rolagem, atualização local e controles de movimento.
- Impacto individual neutro, negativo ou abonado, com motivo editável, histórico filtrável e preservação de backups.
- Abonos afetam o indicador ajustado sem contar como conclusão real ou meta.

## 1.4.0 — Gerenciamento avançado de tarefas
- Escopo de edição por ocorrência, próximas ou série; troca de categoria e ícone sem perder a conclusão.
- Adiamento recorrente, duplicação avulsa, pausa com retomada, notas e links.
- Seleção em lote, ordenação manual e lixeira restaurável sem expiração.
- Backup compatível; ocorrências pausadas e excluídas não entram nos indicadores.

## 1.3.0 — Redesign e personalização
- Temas AMOLED, grafite, azul e roxo; controles de densidade, fonte, cantos, contraste, superfície e cores.
- Painel responsivo com bento grid, navegação adaptada ao desktop, resumo semanal por dia, mapa de calor expandido e gráficos de linha/barras.
- Reordenação por alça ou setas, ícones ampliados, ações rápidas com gesto e botão, adiamento de tarefas únicas, feedback tátil opcional.
- Dados locais e backups anteriores preservados.

## 1.2.0 — Justificativas de produtividade

- Justificar ocorrências individualmente ou em lote por dia e categoria, sem alterar as próximas recorrências.
- Motivos personalizáveis com impacto neutro ou negativo, observações, edição e remoção; histórico filtrável.
- Indicadores bruto e ajustado (ponderação por categoria mantida), marcação no mapa de calor, estatísticas por motivo e CSV.
- Backups anteriores compatíveis; motivos e impacto registrados como fotografia do momento da justificativa.

## 1.1.0
- Editor de repetição dedicado: intervalo, unidade, dias da semana, horário e término por data/quantidade ou sem limite.
- Compatibilidade com séries e backups anteriores; histórico preservado ao editar.
## 1.0.0
- Painel semanal, categorias editáveis com pesos, paletas e ícones.
- Tarefas, subtarefas, recorrências, calendário, metas por período e histórico.
- Mapa de calor de 12 semanas, 6 meses ou 1 ano; estatísticas e avaliação manual.
- PWA offline, aviso de atualização, IndexedDB, backup e restauração JSON, CSV e impressão PDF.
- Lembretes locais com app aberto. Publicação automatizada em GitHub Pages.
