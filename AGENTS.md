# AGENTS.md — Dashboard Pessoal

## 1. Contexto e objetivo

- Repositório: https://github.com/Th1ago-Santos/dashboard-pessoal
- Produção: https://th1ago-santos.github.io/dashboard-pessoal/
- Versão de referência: 1.4.3. Consulte a versão real no repositório antes de trabalhar.
- PWA pessoal, mobile-first, em português brasileiro, com suporte a desktop e tablet.
- Stack de referência: React, TypeScript, Vite, Tailwind, IndexedDB/Dexie e Lucide. Confirme a estrutura e dependências reais antes de alterar.
- GitHub Pages para hospedagem e GitHub Actions para CI/CD.

## 2. Fluxo obrigatório de trabalho

1. Leia este arquivo, a documentação, o código relevante e os testes existentes.
2. Verifique o estado do Git e preserve alterações do usuário. Não descarte trabalho alheio.
3. Identifique a causa de bugs e dependências da mudança antes de editar.
4. Trabalhe em branch exclusiva, com escopo claro e alterações mínimas necessárias.
5. Implemente, teste, revise e documente. Corrija regressões identificadas.
6. Apresente relatório e capturas reais para aprovação quando houver alterações visuais.
7. Não mescle em main, não publique no Pages e não faça deploy sem autorização explícita do usuário para aquela versão. Verifique se workflows de branches de revisão não publicam em produção.

O ChatGPT é utilizado para planejamento e revisão; o Codex para execução técnica. Não amplie o escopo sem aprovação quando a mudança afetar arquitetura, regras de negócio, privacidade ou infraestrutura.

## 3. Regras de negócio

- Tarefas sem prioridade; datas e horários opcionais.
- Categorias editáveis, com ícones e cores personalizáveis. Categorias iniciais: Estudo, Corrida, Musculação, Leitura e Faculdade.
- Ao trocar a categoria, atualizar imediatamente ícone, cor e agrupamento, preservando conclusão e histórico conforme o escopo da edição.
- Subtarefas têm conclusão individual persistente. Todas concluídas finalizam a tarefa principal; desmarcar uma reabre a principal; marcar a principal conclui todas. Nova ocorrência começa com seu próprio estado.
- Subtarefas não contam como tarefas adicionais nos indicadores gerais.
- Recorrências: preservar edição de ocorrência única, futuras ocorrências ou série; pausas, adiamentos e histórico. Ocorrências vencidas podem ser ocultadas, mas não apagadas do cálculo histórico.
- Mapa de calor baseado no percentual de tarefas concluídas; dias de descanso/folga são neutros. Categorias têm pesos iguais por padrão, com personalização quando suportada.
- Justificativas editáveis por motivo, observação e impacto: neutro exclui do denominador ajustado; negativo mantém como não concluída; justificado abona no indicador ajustado, mas não conta como conclusão real nem para metas de execução. Exibir ausência de dados quando não houver denominador válido.
- Preservar indicadores bruto e ajustado e recalcular a partir dos registros, sem duplicar contagens.
- Metas não atingidas encerram no período original, sem prorrogação automática.
- Preservar lixeira, recuperação, backups, preferências, histórico e demais recursos existentes.
- Não presumir escala de serviço fixa nem introduzir novas regras de produtividade sem autorização.

## 4. UI/UX e acessibilidade

- Preservar identidade visual, temas claro/escuro/automático, AMOLED e demais paletas existentes.
- Priorizar interface compacta, legível, responsiva e consistente, especialmente no Galaxy S25 Ultra.
- Centralizar indicadores e ícones quando adequado; alinhar textos de tarefas e formulários à esquerda. Não justificar textos de forma a criar espaçamentos artificiais.
- Referência de dimensões: ícones de navegação 24 px; categoria/ações 20 px; checkbox principal 24 px; subtarefa 20 px; área de toque preferencial de pelo menos 44 × 44 CSS px.
- Textos curtos em uma linha quando couberem; textos longos com quebra natural, sem cortes ou sobreposição.
- Subtarefas alinhadas, com contador e barra de progresso; preservar interação independente.
- Botão flutuante acima da navegação, respeitando safe areas, rolagem e teclado virtual. Nunca encobrir Ajustes ou ações essenciais.
- Em telas estreitas, agrupar ações secundárias em menu acessível.
- Preservar configurações de densidade, fontes, contraste, cartões, gráficos e temas.
- Animações leves, preferencialmente transform/opacity; respeitar prefers-reduced-motion e preferências do aplicativo. Gestos não podem impedir toque, seleção ou rolagem vertical. Disponibilizar alternativas por botão.
- Usar HTML semântico, nomes acessíveis, foco visível, navegação por teclado e contraste adequado.
- Validar telas em 320, 393, 768 e 1280 CSS px, fontes ampliadas e temas relevantes.

## 5. Dados, segurança e privacidade

- IndexedDB é a fonte local de dados na arquitetura atual. Não enviar registros pessoais ao GitHub ou serviços externos.
- Sincronização em nuvem é uma proposta futura, não um recurso presumidamente implementado. Exige aprovação específica, autenticação, isolamento de dados, resolução de conflitos e suporte offline.
- Nunca versionar tokens, senhas, chaves privadas, backups reais ou dados pessoais. Usar fixtures fictícias nos testes e capturas.
- Migrações Dexie devem ser versionadas, não destrutivas e testadas com dados de versões anteriores. Não limpar IndexedDB para corrigir bugs.
- Preservar compatibilidade de importação de backups antigos; validar estrutura antes de restaurar. Operações destrutivas exigem confirmação.
- Usar transações para operações relacionadas; capturar valores de eventos antes de operações assíncronas. Evitar condições de corrida e atualizações perdidas.
- Não executar comandos destrutivos, force push ou sobrescrever alterações do usuário sem autorização específica.

## 6. Qualidade técnica

- Reutilizar componentes e utilitários existentes; evitar duplicação e dependências desnecessárias.
- Manter tipagem TypeScript, tratamento de erros, estados vazios e feedback de operações.
- Separar lógica de negócio da apresentação quando compatível com a arquitetura atual.
- Não introduzir serviços pagos, telemetria ou integrações externas sem autorização.
- Preservar funcionamento offline, manifesto, service worker, base path do GitHub Pages e atualização da PWA com aviso. Não prometer notificações em segundo plano ou widgets nativos sem implementação real.

## 7. Testes e critérios de aceite

Consulte package.json e workflows para identificar os comandos reais. Quando disponíveis, execute npm ci, npm test, npm run build e npm run test:e2e, além de lint/typecheck definidos no projeto.

- Execute a suíte existente e adicione testes para mudanças de comportamento.
- Valide subtarefas parciais, conclusão/reabertura, persistência após recarga e isolamento entre ocorrências.
- Valide troca de categoria, ícone, recorrências, justificativas, metas, lixeira e importação de backups quando afetados.
- Teste rolagem, gestos, navegação, botão flutuante, textos longos e ausência de overflow horizontal.
- Teste migrações e atualização da PWA preservando dados, quando afetadas.
- Aguarde confirmação efetiva de gravação nos testes de persistência; não mascarar bugs com sleeps arbitrários ou remover assertions para obter aprovação.
- Não declarar testes aprovados sem executá-los. Informe bloqueios, falhas e limitações; emulação não equivale a teste físico.
- Gere capturas reais com dados fictícios para mudanças visuais. Não publicar antes da aprovação.

## 8. Versionamento e entrega

- Verifique a versão atual e use versionamento semântico: patch para correções, minor para funcionalidades compatíveis, major para incompatibilidades.
- Atualize versão, CHANGELOG, documentação e referências da PWA conforme a estrutura real do projeto.
- Use commits pequenos e descritivos; mantenha a branch de revisão separada de main.
- Não alterar workflows para contornar validações. Publicação somente após aprovação e CI bem-sucedida.
- Após autorização de publicação, confirmar resultado do deploy e versão servida, quando houver acesso; informar qualquer verificação não realizada.

## 9. Relatório final obrigatório

Apresente em português brasileiro:

- Resumo do que foi implementado e bugs corrigidos.
- Arquivos relevantes modificados e decisões técnicas não especificadas pelo usuário.
- Testes executados, resultados reais e regressões verificadas.
- Impacto sobre dados, backups, migrações e atualização da PWA.
- Capturas reais, quando aplicável.
- Limitações, pendências e riscos.
- Branch, commits e links de CI/PR quando disponíveis.
- Status explícito: em revisão, bloqueado ou publicado. Não confundir envio de código com deploy.

Ao concluir a implementação, aguarde aprovação explícita antes de integrar ou publicar.
