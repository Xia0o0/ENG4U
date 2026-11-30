# Regras de exercícios e progresso: ENG4U

## 1. Objetivo

Especificar as regras de validação de respostas, cálculo de notas, sorteio de revisões e acompanhamento de progresso implementadas em [`mobile/src/services/exerciseEngine.ts`](../mobile/src/services/exerciseEngine.ts) e [`mobile/src/services/storageService.ts`](../mobile/src/services/storageService.ts).

## 2. Modalidades de exercício

| Tipo | Entrada do aluno | Regra de correção |
|---|---|---|
| `MULTIPLA_ESCOLHA` | Seleção de uma alternativa | Comparação pelo `id` da alternativa escolhida com a alternativa correta. |
| `LACUNA` | Texto digitado | Comparação do texto normalizado com a lista `respostasAceitas`. |

## 3. Validação de múltipla escolha

- Apenas uma opção pode ficar marcada por vez.
- O botão **Verificar resposta** permanece desabilitado enquanto nenhuma opção é marcada.
- A verificação usa o `id` da alternativa (e nunca sua posição visual), garantindo que o embaralhamento das opções não altere o gabarito.
- Após verificar a resposta, um bloqueio por ID impede que toques repetidos registrem a mesma questão mais de uma vez.

## 4. Normalização nas questões de lacuna

A função `normalizarRespostaLacuna` aplica três passos tanto ao texto digitado quanto aos valores de `respostasAceitas`:

1. Remove espaços em branco no começo e no fim (`trim`).
2. Reduz sequências internas de espaços a um único espaço.
3. Converte letras maiúsculas para minúsculas.

Pontuação e apóstrofos (como em `doesn't`) são preservados porque fazem diferença gramatical em inglês. Entradas vazias ou compostas só por espaços são recusadas sem gerar tentativa.

| Entrada digitada para gabarito `["is"]` | Resultado |
|---|---|
| `is` | Correta |
| `IS` | Correta |
| `"  is  "` | Correta |
| `are` | Incorreta |
| `is.` | Incorreta (pontuação não prevista no gabarito) |

## 5. Cálculo de pontuação e novas tentativas

Cada questão possui peso igual na bateria:

`Percentual = round((acertos / totalQuestoes) * 100)`

Exemplo: 2 acertos em 3 questões resultam em `67%`. Caso uma lista esteja vazia (`totalQuestoes = 0`), a função retorna `null` sem divisão por zero.

Ao tocar em **Fazer de novo** na tela de resultado:
- Uma nova execução é aberta com alternativas reembaralhadas e campos limpos.
- As tentativas anteriores permanecem salvas no histórico.
- Para o cálculo da taxa de acertos geral e por capítulo, considera-se a **última prática completa de cada lição**, somando todos os acertos e dividindo pelo total de questões respondidas nessas últimas práticas (média ponderada).

## 6. Estados de progresso das lições

| Estado | Regra aplicada |
|---|---|
| `NAO_INICIADA` | A lição ainda não foi aberta no leitor. |
| `EM_ANDAMENTO` | A lição foi aberta no leitor, mas sua prática ainda não foi concluída. |
| `CONCLUIDA` | Todas as questões da prática da lição foram respondidas até a tela de resultado. |

Concluir uma lição não exige acertar 100% das questões, e refazer uma prática com nota menor não desfaz o status `CONCLUIDA` já alcançado.

## 7. Revisão por capítulo e embaralhamento Fisher-Yates

- Na revisão por capítulo, `selecionarExerciciosRevisaoCapitulo` reúne apenas exercícios pertencentes às lições daquele capítulo.
- A função `embaralharFisherYates` cria uma cópia da lista e sorteia até 3 questões distintas sem repetição na mesma rodada, embaralhando também as alternativas de cada questão de múltipla escolha.
- Os resultados das revisões são gravados no histórico, mas ficam separados da conclusão individual e da média das práticas das lições.
