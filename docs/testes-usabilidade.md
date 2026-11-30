# Plano e registro de testes: ENG4U

## 1. Objetivo

Verificar a navegação, as regras de negócio, a persistência local e a clareza das interfaces do aplicativo ENG4U.

**Suíte automatizada:** [`mobile/src/__tests__/eng4u.test.ts`](../mobile/src/__tests__/eng4u.test.ts)

## 2. Verificações de interface e navegação

| ID | Fluxo avaliado | Procedimento | Resultado esperado | Situação |
|---|---|---|---|---|
| TP01 | Tela inicial | Identificar na Home onde iniciar ou retomar o estudo. | Botão principal abre a lição sugerida ou em andamento. | Verificado |
| TP02 | Módulos e capítulos | Acessar uma lição a partir da aba Módulos. | Navegação percorre Módulo -> Capítulo -> Lição. | Verificado |
| TP03 | Retorno | Voltar do leitor para a listagem anterior. | Botão superior (e botão voltar do Android) retornam à lista. | Verificado |
| TP04 | Leitura | Consultar objetivo, tabela, regra rápida, vocabulário e exemplos. | Conteúdo exibido com rolagem limpa e acesso à prática ao final. | Verificado |
| TP05 | Busca | Pesquisar termo na aba Buscar e abrir um resultado. | Resultados aparecem separados em Regra, Vocabulário e Lição. | Verificado |
| TP06 | Múltipla escolha | Marcar uma alternativa e tocar em Verificar resposta. | Opção selecionada recebe destaque e libera verificação. | Verificado |
| TP07 | Lacunas | Digitar resposta no campo textual com dica visível. | Botão habilita ao digitar e valida ao enviar. | Verificado |
| TP08 | Feedback | Conferir telas de acerto e de erro após envio. | Exibe ícone, resposta enviada, gabarito no erro e explicação. | Verificado |
| TP09 | Resultado | Consultar nota final e acionar Fazer de novo. | Mostra porcentagem, fração de acertos e reinicia nova rodada. | Verificado |
| TP10 | Revisão | Escolher um capítulo e iniciar revisão sorteada. | Gera até 3 questões pertencentes ao capítulo marcado. | Verificado |
| TP11 | Progresso | Conferir visão geral e desempenho por capítulo. | Diferencia lições concluídas da porcentagem de acertos. | Verificado |
| TP12 | Legibilidade | Revisar textos, espaçamentos e contraste nas 12 telas. | Fonte Montserrat aplicada sem cortes ou sobreposições. | Verificado |

## 3. Testes funcionais do aplicativo

| ID | Funcionalidade | Procedimento | Resultado esperado | Situação |
|---|---|---|---|---|
| TA01 | Carregamento do JSON | Validar `conteudo.json` e montar a árvore de aulas. | Zero erros estruturais; 3 módulos, 6 capítulos e 12 lições carregados. | Aprovado |
| TA02 | Busca com resultado | Pesquisar `"to be"` no motor de busca. | Localiza vocabulário por busca binária, regra rápida e lição. | Aprovado |
| TA03 | Busca sem resultado | Pesquisar termo ausente no material. | Retorna lista vazia e exibe aviso de nenhum resultado encontrado. | Aprovado |
| TA04 | Múltipla escolha certa | Enviar o ID da alternativa correta. | Registra acerto e retorna explicação correspondente. | Aprovado |
| TA05 | Múltipla escolha errada | Enviar o ID de uma alternativa incorreta. | Registra erro e informa texto do gabarito correto. | Aprovado |
| TA06 | Lacuna correta | Enviar texto previsto em `respostasAceitas`. | Resposta validada como correta. | Aprovado |
| TA07 | Lacuna incorreta | Enviar palavra diferente ou com pontuação extra (`"is."`). | Resposta recusada mantendo rigor gramatical. | Aprovado |
| TA08 | Normalização de texto | Enviar `"  IS  "` com espaços extras e caixa alta. | Normaliza para `"is"` e aceita a resposta. | Aprovado |
| TA09 | Resposta em branco | Tentar validar sem selecionar opção ou só com espaços. | Bloqueia envio e não cria tentativa inválida. | Aprovado |
| TA10 | Clique repetido | Tocar mais de uma vez na verificação da mesma questão. | Trava por ID impede contagem duplicada na rodada. | Aprovado |
| TA11 | Cálculo de nota | Concluir atividade de 3 questões com 2 acertos. | Calcula `67%` e trata listas vazias sem divisão por zero. | Aprovado |
| TA12 | Nova tentativa | Refazer prática de lição já concluída. | Preserva status `CONCLUIDA` e atualiza última prática completa. | Aprovado |
| TA13 | Estados da lição | Abrir lição e depois concluir sua prática. | Passa de `NAO_INICIADA` para `EM_ANDAMENTO` e depois `CONCLUIDA`. | Aprovado |
| TA14 | Persistência local | Salvar estado, encerrar instância e recarregar armazenamento. | Recupera progresso e tentativas gravadas sem perdas. | Aprovado |
| TA15 | Filtro de revisão | Sortear revisão para o capítulo `cap-02`. | Seleciona apenas exercícios pertencentes a `cap-02` sem repetição. | Aprovado |
| TA16 | Embaralhamento | Embaralhar alternativas via Fisher-Yates. | Muda ordem na cópia sem alterar o JSON original nem o gabarito. | Aprovado |
| TA17 | Leitura offline | Carregar aulas a partir do JSON local sem rede. | Apresenta todas as 12 lições localmente. | Aprovado |
| TA18 | Prática offline | Resolver questões e gravar no `AsyncStorage` sem rede. | Correção e salvamento ocorrem no próprio dispositivo. | Aprovado |
| TA19 | Build Android e Web | Exportar bundles de produção pelo Metro Bundler. | Gera bundle Android `.hbc` e bundle Web sem erros. | Aprovado |

## 4. Registro de execução

| Data | Escopo | Ambiente | Resultado | Evidência |
|---|---|---|---|---|
| 30/11/2026 | `TA01` a `TA16` | Node.js v24 (`npm test`) | 9 suítes / 9 aprovadas | [`eng4u.test.ts`](../mobile/src/__tests__/eng4u.test.ts) e [`testes-terminal.png`](./prints/testes-terminal.png) |
| 30/11/2026 | Tipagem estática | TypeScript 6 (`npm run typecheck`) | 0 erros de compilação | `mobile/tsconfig.json` |
| 30/11/2026 | `TA17` a `TA19` e `TP01` a `TP12` | Expo SDK 58 (Android / Web) | Fluxos navegáveis e bundles gerados | Pasta [`docs/prints/`](./prints/) |
