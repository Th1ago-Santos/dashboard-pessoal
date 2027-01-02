# Dashboard Pessoal • 1.4.6

PWA de uso pessoal, em português, mobile-first. Nenhum login, servidor ou rastreamento. IndexedDB (Dexie) armazena tarefas e configurações no navegador. O código não inclui dados pessoais nem segredos.

## Rodar localmente
Use Node.js 22 LTS ou 24 LTS com npm.
```sh
npm ci
npm test
node --test scripts/check-release.test.mjs
npm audit --omit=dev
npm audit
npm run dev
npm run build
npm run preview
# teste de interface e offline (instale o Chromium antes)
npx playwright install chromium
npm run test:e2e
```
O funcionamento offline e a instalação são testáveis na compilação de produção servida por HTTPS ou localhost.

## Validação e publicação no GitHub Pages

O workflow **Validação** executa em pushes de branches, pull requests para main, execuções manuais e semanalmente. Ele testa o aplicativo, verifica a autorização com simulações, compila com TypeScript e Vite, executa Playwright e audita a árvore de produção e a árvore completa. Consulte os relatórios na execução do GitHub Actions.

Após aprovação explícita da versão e integração por PR, aguarde o resultado verde do commit de main. Em Actions, escolha **Publicar versão aprovada**, selecione main e informe a versão sem v e o SHA completo desse commit. O fluxo valida novamente o código antes do deploy. O push em main sozinho só valida. As regras passam a valer quando os novos workflows estiverem na branch padrão.

Consulte [SECURITY.md](SECURITY.md) para proteções recomendadas, riscos, publicação e rollback. Mantenha a origem do Pages para preservar o IndexedDB. No Android, abra o site no Chrome e use Instalar aplicativo. Quando houver atualização, termine a edição e toque em Atualizar.

## Regras
- Categorias iniciais editáveis, peso 1 por padrão. O percentual geral é a média ponderada da taxa de conclusão por categoria com tarefas contabilizáveis; os contadores são absolutos.
- Semana de segunda a domingo, incluindo tarefas programadas futuras no progresso semanal. Mapa de calor não contabiliza futuro. Canceladas e dias de descanso são neutros. Dia sem tarefas também é neutro. Sequência: dias com 100% concluído, ignorando descanso; hoje em curso não interrompe sequência.
- Tarefas recorrentes geram ocorrências independentes. Ajuste o intervalo, os dias da semana, horário opcional e término nunca, em uma data (inclusive) ou após um número de ocorrências. Faltas e cancelamentos contam como ocorrências da série; ao editar, o histórico é preservado e as ocorrências anteriores contam para o limite. Backups antigos sem término continuam sem limite. Pendências recorrentes antigas não aparecem no checklist ativo, mas continuam no histórico e calendário. Recorrência mensal nos dias inexistentes e anual de 29/02 pula o período. Pendências únicas permanecem em atraso; tarefas sem data entram nos indicadores na data da conclusão.
- Subtarefas não contam isoladamente. Ao concluir todas, a tarefa é concluída; marcar a tarefa marca suas subtarefas.
- Metas contam tarefas concluídas no intervalo original, não acumulam saldo. Metas por categoria ou gerais.
- Exportações CSV e JSON, relatório imprimível em PDF pelo navegador. Importação desta versão aceita JSON do próprio app, validado antes de substituir. Exportação CSV não equivale a backup integral.
- Ao restaurar, exporte antes um backup dos dados atuais; rollback de código não recupera dados apagados. Não publique backups nem dados pessoais no GitHub.
- Lembretes são internos enquanto a tela está aberta; PWA estática não garante alarmes com app totalmente fechado. Não há push server nem integração externa. Importação Google Tarefas/planilhas, ícone/nome de instalação personalizados e notificações em segundo plano estão no roadmap.
- Não há sincronização entre dispositivos. Navegadores podem limpar armazenamento; mantenha backups frequentes.

## Versionamento
Banco Dexie versão 1 e backup com schema version=1. Futuras versões precisam implementar migrações compatíveis e testes de restauração; jamais limpar a base em atualização. Para voltar ao código anterior, reverta o commit e publique novamente, verificando compatibilidade de banco.

### Justificativas (1.2.0)

Na lista de tarefas, toque no ícone de prancheta ao lado de uma atividade pendente; use o calendário para justificar retroativamente. Em Hoje ou no calendário, **Justificar dia** permite selecionar uma categoria ou todas, sem alterar concluídas, canceladas ou anteriormente justificadas. A aba **Justificativas** em Tarefas contém histórico, filtros e edição/remoção. Ajustes permite personalizar motivos e escolher impacto neutro ou negativo; registros anteriores mantêm o motivo e impacto gravados. O indicador bruto mantém justificativas como não concluídas; o ajustado exclui apenas as neutras. Ambos preservam a ponderação de categorias e a exclusão de descanso e cancelamentos. Nenhuma justificativa conta como conclusão de meta. Dados e backups permanecem locais; o CSV inclui motivo, impacto e observação.

### Aparência (1.3.0)

Em Ajustes, escolha entre Sistema, AMOLED Black, Grafite, Midnight Blue, Deep Purple, Escuro e Claro. Aplicar cores sugeridas é opcional; as cores personalizadas não são substituídas automaticamente ao mudar de tema. Densidade, tamanho do texto, cantos, superfície, contraste, gráfico de evolução, tipo de indicador e cor dos gráficos são persistidos localmente. Reordene os widgets em Ajustes pela alça de arrastar ou pelas setas. A tela inicial tem resumo diário e mapa de calor expansível. Deslize uma tarefa para a esquerda ou toque em ações rápidas; é possível concluir, justificar, editar e adiar tarefas únicas elegíveis. Adiar recorrências permanece para o futuro editor de ocorrências. Vibração depende do suporte do navegador/dispositivo e é opcional.

### Gerenciamento avançado (1.4.0)

- Edite uma ocorrência isolada, esta e as próximas ou pendências da série desde hoje. A troca de categoria atualiza o ícone e a lista; correções explícitas de ocorrência mantêm conclusão e justificativa. A série preserva exceções e histórico.
- Em ações rápidas (três pontos), duplique como tarefa avulsa para hoje, adie uma ocorrência pendente, suba/desça na lista ou envie para a lixeira. Adiamentos recorrentes mantêm o slot original; duas ocorrências distintas podem cair no mesmo dia.
- Pause uma série até uma data na edição e retome pela lista de tarefas. Slots pausados são neutros e contam para o limite de repetições.
- Selecione atividades para concluir pendências elegíveis, justificar ou enviar à lixeira. Restaure em Tarefas → Lixeira; não há remoção automática. Restauração da série reativa sua programação.
- Notas e links HTTP/HTTPS são opcionais. Todos os dados continuam locais; o backup JSON inclui os novos campos e aceita backups antigos.

### Fluidez e justificativas (1.4.1)

- Ajustes → Animações e gestos: intensidade, transições, revelação na rolagem, gráficos, gestos, feedback tátil, recolhimento da navegação e puxar para atualizar dados locais. Preferência de movimento reduzido do sistema desativa animações. Sem dependência de animação adicional.
- Deslize o texto da tarefa para a esquerda para ações; para a direita, conclua uma pendência sem justificativa. Toque prolongado no texto da tarefa em Tarefas inicia a seleção; setas de ordenação e botões continuam disponíveis.
- Motivo e impacto podem ser alterados separadamente por ocorrência. Neutro exclui do ajuste; negativo contabiliza a falta; justificado (abonado) vale como crédito apenas no percentual ajustado, nunca como conclusão real ou meta. O bruto considera somente conclusões reais. Pesos das categorias e descanso mantidos.
- Motivos padrão podem ser editados em Ajustes sem reescrever justificativas anteriores. Backup JSON mantém registros legados e novos.

### Estabilidade e integridade (1.4.4)

- A edição recalcula a conclusão a partir das subtarefas restantes. Adicionar uma linha nova desmarcada reabre a tarefa. Ao remover todas as linhas, a tarefa mantém seu estado manual.
- A correspondência usa o texto e a ordem das repetições. Com a mesma quantidade de linhas, as linhas sem correspondência são tratadas como renomeadas, na ordem. Se mudar a quantidade e renomear ao mesmo tempo, confira as marcações após salvar.
- O mapa usa a conclusão real ponderada por categoria. Abonos só dão crédito no ajustado. Dias sem tarefas elegíveis e folgas ficam neutros. A sequência continua usando o ajustado.
- Para excluir uma categoria, confirme a ação. Categorias vinculadas a tarefas, ocorrências ou metas só podem ser ocultadas.
- Em Ajustes, selecione **Restaurar backup JSON**. Após a validação, escolha se deseja baixar uma cópia de segurança. Confira o download antes de confirmar a substituição no segundo diálogo. Cancelar a substituição mantém os dados locais.
- A restauração é uma transação única e é interrompida se outra aba gravar entre a leitura da cópia e a substituição. Arquivos com identificadores duplicados, vínculos ausentes ou conclusão incompatível com as subtarefas são recusados. Se um arquivo antigo for recusado, guarde o original e confira os registros na origem antes de exportar novamente.
- O banco Dexie e o formato de backup continuam na versão 1. Ocorrências podem manter categorias e subtarefas diferentes do modelo atual. Justificativas preservam o motivo histórico mesmo após sua remoção da lista.

### Design System

Consulte [design-system/dashboard-pessoal/MASTER.md](design-system/dashboard-pessoal/MASTER.md) antes de modificar a interface. Os tokens estão em `src/design/tokens.css`; componentes compartilhados em `src/ui` e `src/design/components.css`. A interface preserva as preferências locais e é adaptada para celular, tablet e desktop.
