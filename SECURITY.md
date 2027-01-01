# Segurança do Dashboard Pessoal

## Como reportar e corrigir

Use o canal privado de segurança do GitHub quando habilitado. Caso indisponível, solicite ao mantenedor um canal privado sem revelar a falha publicamente. Use dados fictícios. Nunca anexe registros pessoais, backups reais, segredos ou arquivos de credenciais.

A cada alerta, registre o GHSA e CVE, pacote, versão, cadeia com `npm explain PACOTE`, alcance no navegador ou CI e correção disponível. Priorize críticos e altos e suspenda a publicação diante de exposição relevante. Revise notas de versão, restrições de Node e dependências pares. Prefira mudanças pontuais no lockfile. Mudança major, migração de dados ou alteração arquitetural exige aprovação prévia. Não use correção forçada.

## Auditoria e atualizações

Execute `npm ci`, `npm audit`, `npm audit --json`, `npm audit --omit=dev` e `npm outdated`. Compare as saídas antes e depois. Reproduza os comandos de teste do README, inclusive o build e os E2E. Para mudanças em validação e cache, restaure backups fictícios anteriores e teste a atualização da PWA na mesma origem, inclusive offline.

O CI usa dois comandos com `--audit-level=high`. O primeiro considera os pacotes em produção, inclusive o validador de backups. O segundo inclui teste e build, que podem comprometer a compilação ou o executor. Altos e críticos em qualquer árvore impedem a aprovação. Moderados e baixos ficam visíveis para triagem semanal. Falhas de consulta também interrompem o fluxo. Não há supressões de avisos. A auditoria semanal roda às segundas, 09h17 UTC, na branch padrão.

O Dependabot propõe atualizações semanais para npm e Actions, agrupando minor e patch por ecossistema. Revise os diffs e os SHAs completos antes da integração. Não há aprovação, merge ou publicação automáticos de PRs. Ative alertas e atualizações de segurança em Settings → Advanced Security quando autorizado. A configuração YAML de atualizações de versão não ativa os alertas administrativos.

## Diagnóstico de 1.4.4 e tratamento

A auditoria inicial contou oito pacotes afetados por dez avisos. As referências abaixo permitem conferir os intervalos de cada aviso em https://github.com/advisories/ seguido pelo GHSA.

| Cadeia inicial | GHSA | CVE | Primeira correção indicada para o aviso |
|---|---|---|---|
| vitest 3.2.7 → tinypool 1.1.1 | GHSA-5gmw-xhrv-c9v3 | CVE-2026-104848 | 2.1.1 |
| mesma cadeia | GHSA-85c8-ppgw-ccpr | CVE-2026-104849 | 2.1.2 |
| vitest 3.2.7 → @vitest/mocker 3.2.7 | GHSA-82fw-gwwq-j7x9 | CVE-2026-84373 | 4.1.11 |
| mesma cadeia | GHSA-qxg6-89mg-rqv8 | CVE-2026-112949 | 4.1.12 |
| zod 3.25.76 | GHSA-mrhx-c7xc-m3w5 | CVE-2023-54404 | 4.6.6 |
| vite-plugin-pwa 1.3.0 → workbox-build 7.4.1 → glob 11.1.0 | GHSA-3g3m-2fjr-6pw4 | CVE-2026-118773 | 14.0.2 |
| mesma cadeia | GHSA-ph72-6qx5-m2gq | CVE-2026-162270 | 15.0.5 |
| mesma cadeia | GHSA-w4g8-mp59-hhc3 | CVE-2026-162268 | 15.0.14 |
| mesma cadeia → minimatch 10.2.6 | GHSA-g3hv-75wg-m249 | CVE-2026-118764 | 11.0.1 |
| mesma cadeia → minimatch 10.2.6 | GHSA-c859-jr93-m5j4 | CVE-2026-140006 | 11.0.8 |

Vitest 4.1.12 elimina Tinypool desta árvore e atualiza o mocker. O projeto usa o executor padrão e Vite 6.4.6. Zod 4.6.7 corrige o alerta de consumo de memória e exige declarar chave e valor do registro de revisões. Arquivos JSON arbitrariamente grandes ainda podem consumir memória durante a leitura. Importe apenas cópias confiáveis.

O Workbox usa glob para selecionar arquivos locais do build. Padrões incorretos, travessias mais longas e consumo de recursos afetam o processo de empacotamento. O usuário da PWA não fornece esses padrões. A simulação em cópia isolada com vite-plugin-pwa 1.1.0 e workbox-build 7.3.0 introduziu alerta alto em serialize-javascript e foi descartada. Os quatro pacotes moderados continuam na cadeia de build até haver correção compatível ou autorização para testar glob 15 e seus transitivos fora da faixa declarada.

## Proteções administrativas recomendadas

Na inspeção, o repositório público não tinha rulesets nem proteção ativa na main. O ambiente github-pages tinha política para a branch main, sem revisor obrigatório. Os alertas do Dependabot estavam desativados. Nenhuma configuração administrativa foi alterada. O plano individual não foi confirmado. Para repositórios públicos, [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) e [ambientes](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) são compatíveis com GitHub Free.

Após autorização, em Settings → Rules → Rulesets, crie uma regra ativa apenas para refs/heads/main. Exija PR com zero aprovações obrigatórias de terceiros, resolução de conversas, branch atualizada e check **Validar** do GitHub Actions. Selecione o check após a primeira execução bem-sucedida. Bloqueie exclusões e force push. Mantenha a lista de bypass vazia, incluindo administradores. Se rulesets estiver indisponível, use proteção clássica com os mesmos requisitos. Até a ativação, a validação por si só não bloqueia um push direto.

Mantenha o ambiente github-pages limitado a main. Se configurar o proprietário como aprovador, confirme que o plano permite e que a opção de impedir autoaprovação está desmarcada. Sem outro mantenedor, a autorização manual por versão e SHA é o mecanismo primário. Revise especialmente mudanças em workflows e scripts antes do merge.

## Publicação e recuperação

1. Revise a versão, testes e riscos. Obtenha autorização explícita para a versão. Integre via PR e aguarde a validação na main. O fluxo anterior da 1.4.4 ainda vigora até a troca dos workflows.
2. Em Actions → Publicar versão aprovada → Run workflow, selecione main, informe a versão exata de package.json sem v e o SHA completo da ponta de main. Use uma nova execução para cada autorização, inclusive após falhas.
3. A execução valida referência, SHA, versão e lockfile, recompila, testa e audita sem permissões de publicação. Não reutiliza cache de PR, segredos, binários externos de outras execuções ou artefatos de revisão. O pacote tar de dist tem hash no resumo, nome por SHA e retenção de um dia. Os relatórios de revisão duram sete dias.
4. Somente o job de deploy recebe pages: write e id-token: write. Usa contents: read para revalidar a ponta após a espera no ambiente e na fila. Não executa o código do projeto. A concorrência github-pages serializa publicações. Evite alterar main durante o envio final, pois o GitHub não oferece uma operação atômica entre leitura da referência e publicação.
5. Confirme no resumo a versão, o SHA e o URL. Verifique a versão em Ajustes, a atualização do service worker e o uso offline. Não considere um push como confirmação de deploy.

Para recuperação, interrompa novas publicações. Preserve os backups e a origem. Reverta a alteração problemática em uma branch por PR, mantendo as proteções dos workflows e a compatibilidade com os dados atuais. Atribua nova versão patch, execute o CI e solicite nova autorização manual para o novo SHA da main. Não use force push, não apague o IndexedDB e não restaure backups automaticamente. Rollback de código não recupera dados apagados.
