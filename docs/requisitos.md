# Requisitos do sistema: ENG4U (Abrindo Portas)

Este documento reúne os requisitos funcionais, não funcionais e decisões técnicas do aplicativo mobile desenvolvido para apoiar o projeto de extensão **Abrindo Portas: Inglês para todos** na disciplina Certificadora de Competência 2.

**Status:** requisitos implementados e verificados na versão MVP em [`mobile/`](../mobile).

## 1. Requisitos funcionais

| ID | Requisito | Descrição | Critério de aceitação |
|---|---|---|---|
| RF01 | Disponibilizar o material didático | Apresentar textos, vocabulários, regras gramaticais e exercícios em formato digital. | O conteúdo estruturado pode ser lido integralmente no aplicativo. |
| RF02 | Organizar o conteúdo | Estruturar o material em módulos, capítulos, lições e exercícios. | Cada item mantém seu vínculo e ordem na hierarquia. |
| RF03 | Permitir navegação | Permitir selecionar módulos, capítulos e lições e retornar às telas anteriores. | O aluno acessa uma lição a partir do módulo e volta para a lista sem perder contexto. |
| RF04 | Oferecer leitor dinâmico | Exibir o conteúdo da aula em layout adaptado para leitura no celular. | Explicações, tabelas, regras e exemplos podem ser lidos com rolagem vertical. |
| RF05 | Buscar conteúdo local | Pesquisar vocabulários, traduções e regras gramaticais nos dados locais. | A busca retorna itens pertinentes e avisa quando não há resultados. |
| RF06 | Disponibilizar prática por lição | Vincular exercícios de fixação à lição estudada. | O botão de prática no leitor inicia os exercícios da própria lição. |
| RF07 | Responder múltipla escolha | Permitir marcar uma alternativa e verificar a resposta. | A alternativa selecionada é validada pelo seu identificador único. |
| RF08 | Responder lacunas | Permitir digitar uma palavra ou expressão para completar uma frase. | O texto enviado é normalizado e comparado à lista `respostasAceitas`. |
| RF09 | Corrigir imediatamente | Validar respostas no próprio aparelho e exibir acerto ou erro na hora. | O feedback aparece logo após o envio sem chamadas de rede. |
| RF10 | Calcular desempenho | Calcular quantidade e porcentagem de acertos ao fim da rodada. | A nota reflete as respostas da execução sem contagem duplicada. |
| RF11 | Registrar progresso | Controlar se cada lição está não iniciada, em andamento ou concluída. | Abrir a aula marca `EM_ANDAMENTO`; finalizar a prática marca `CONCLUIDA`. |
| RF12 | Salvar registros localmente | Gravar progresso e histórico de execuções no aparelho. | Os dados permanecem salvos ao fechar e reabrir o aplicativo. |
| RF13 | Apresentar painel de progresso | Mostrar avanço nas lições e taxa de acertos geral e por capítulo. | Os indicadores distinguem conclusão de aulas e porcentagem de acertos. |
| RF14 | Oferecer revisão por capítulo | Gerar baterias curtas de revisão com exercícios do capítulo escolhido. | Apenas questões pertencentes ao capítulo selecionado entram na rodada. |
| RF15 | Variar as revisões | Embaralhar alternativas e sortear questões sem repetição. | A ordem muda via Fisher-Yates preservando os gabaritos originais. |

## 2. Requisitos não funcionais

| ID | Requisito | Descrição | Critério de aceitação |
|---|---|---|---|
| RNF01 | Prioridade para Android | Desenvolver o MVP priorizando aparelhos Android. | Aplicativo executável via Expo Go e compilável em bundle Android. |
| RNF02 | Funcionamento offline | Permitir estudo e prática sem depender de internet. | Leitura, busca, prática e gravação funcionam offline. |
| RNF03 | Processamento local | Executar busca, correção, sorteio e cálculos no cliente. | Nenhuma funcionalidade principal exige servidor externo. |
| RNF04 | Persistência local | Armazenar estado em memória persistente do dispositivo. | Uso de `AsyncStorage` sob chave versionada local. |
| RNF05 | Usabilidade mobile | Manter interface em português, legível e com ações claras. | Estados visuais utilizam texto e ícones além de cores. |
| RNF06 | Consistência dos dados | Preservar vínculo entre tentativas e conteúdo após embaralhamento. | Referências feitas exclusivamente por IDs estáveis. |
| RNF07 | Qualidade da entrega | Validar os fluxos principais com testes antes da entrega. | Suíte automatizada em [`eng4u.test.ts`](../mobile/src/__tests__/eng4u.test.ts) aprovada. |

## 3. Decisões técnicas adotadas

| ID | Definição | Implementação no repositório |
|---|---|---|
| RT01 | Aplicativo autônomo | Operação local em [`mobile/`](../mobile) sem backend externo. |
| RT02 | Conteúdo em JSON | Base estruturada em [`conteudo.json`](../mobile/src/data/conteudo.json). |
| RT03 | Listas e mapas de acesso | Mapas indexados por ID em [`contentTree.ts`](../mobile/src/services/contentTree.ts). |
| RT04 | Hierarquia em árvore | Relação `Modulo -> Capitulo -> Licao -> Exercicio`. |
| RT05 | Busca binária e textual | Busca binária no vocabulário ordenado e filtro textual em [`searchEngine.ts`](../mobile/src/services/searchEngine.ts). |
| RT06 | Validação e normalização | Regras de correção implementadas em [`exerciseEngine.ts`](../mobile/src/services/exerciseEngine.ts). |
| RT07 | Embaralhamento Fisher-Yates | Sorteio sem repetição e variação de alternativas em [`exerciseEngine.ts`](../mobile/src/services/exerciseEngine.ts). |
| RT08 | Persistência local | `@react-native-async-storage/async-storage` em [`storageService.ts`](../mobile/src/services/storageService.ts). |
| RT09 | Framework | React Native 0.88 + Expo SDK 58 + TypeScript 6. |

## 4. Escopo fora do MVP

Não fazem parte desta entrega:

- Cadastro e login de usuários.
- Sincronização de histórico em nuvem entre vários aparelhos.
- Painel administrativo para professores.
- Correção aberta por inteligência artificial ou ranking competitivo.
