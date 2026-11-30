# Arquitetura do sistema: ENG4U (Abrindo Portas)

**Status:** implementada em [`mobile/`](../../mobile) com React Native, Expo SDK 58, TypeScript e AsyncStorage.

## Visão geral

O aplicativo foi desenvolvido com foco em dispositivos Android e funcionamento offline no próprio aparelho do aluno. A organização do código separa as telas da interface, o estado reativo, os algoritmos de processamento e o armazenamento local.

![Diagrama da arquitetura](./arquitetura.jpg)

## Divisão em camadas

| Camada | Arquivos principais | Responsabilidades |
|---|---|---|
| Interface | [`App.tsx`](../../mobile/App.tsx), [`src/screens/`](../../mobile/src/screens) e [`src/components/`](../../mobile/src/components) | Exibir módulos, capítulos, leitor de lições, busca, exercícios, resultado e progresso. |
| Estado global | [`StudyContext.tsx`](../../mobile/src/context/StudyContext.tsx) | Sincronizar as telas com os registros salvos e atualizar os indicadores a cada atividade. |
| Serviços e algoritmos | [`contentTree.ts`](../../mobile/src/services/contentTree.ts), [`searchEngine.ts`](../../mobile/src/services/searchEngine.ts) e [`exerciseEngine.ts`](../../mobile/src/services/exerciseEngine.ts) | Validar o JSON, montar a árvore de aulas, executar busca binária e textual, corrigir respostas e embaralhar revisões. |
| Dados e persistência | [`conteudo.json`](../../mobile/src/data/conteudo.json) e [`storageService.ts`](../../mobile/src/services/storageService.ts) | Disponibilizar o conteúdo didático embutido e gravar progresso e tentativas no `AsyncStorage`. |

## Fluxo principal de execução

1. Na abertura do aplicativo, `contentTree.ts` valida `conteudo.json`, monta a árvore ordenada e cria mapas de consulta por ID e o vetor ordenado de vocabulário.
2. `StudyContext.tsx` carrega o estado salvo na chave `@eng4u:estado-estudo:v1` via `storageService.ts`.
3. O aluno navega pelos módulos, capítulos e lições, e ao abrir uma aula no leitor o status passa para `EM_ANDAMENTO`.
4. Durante a prática ou revisão, `exerciseEngine.ts` valida múltipla escolha pelo ID da alternativa e lacunas após normalização de texto.
5. Ao concluir a última questão da rodada, as tentativas e o resumo da execução são gravados localmente e os indicadores de progresso são recalculados.

## Decisões técnicas adotadas

- Operação sem dependência de API externa para leitura, busca, prática e acompanhamento.
- Separação entre dados estáticos do curso (`conteudo.json`) e histórico local do estudante (`AsyncStorage`), ligados por identificadores estáveis (`lic-01`, `exe-10`, etc.).
- Cálculo de taxa de acertos ponderado pelo total de questões respondidas na última prática completa de cada lição, mantendo os treinos de revisão separados da conclusão oficial das aulas.
