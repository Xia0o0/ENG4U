# Diagrama de classes: ENG4U (Abrindo Portas)

**Status:** modelagem implementada em [`mobile/src/types/domain.ts`](../../mobile/src/types/domain.ts).

## Objetivo

Representar as entidades do conteúdo didático em JSON e os registros locais de estudo do aluno no dispositivo.

## Diagrama

![Diagrama de classes](./classes.png)

## Classes e interfaces implementadas

| Entidade | Responsabilidade |
|---|---|
| `Modulo` | Agrupa capítulos de uma etapa do curso e define sua ordem e tema visual. |
| `Capitulo` | Agrupa lições de um mesmo assunto dentro do módulo. |
| `Licao` | Reúne objetivo, explicação, tabela de consulta, regra rápida, vocabulário, exemplos e exercícios. |
| `Exercicio` | Define enunciado, tipo (`MULTIPLA_ESCOLHA` ou `LACUNA`), dica opcional, explicação e gabaritos. |
| `Alternativa` | Representa cada opção de resposta de um exercício de múltipla escolha com ID próprio. |
| `ProgressoLicao` | Registra o estado da lição (`NAO_INICIADA`, `EM_ANDAMENTO` ou `CONCLUIDA`) e a data de atualização. |
| `Tentativa` | Registra uma resposta válida enviada pelo aluno, indicando acerto ou erro e horário. |
| `ExecucaoAtividade` | Registra uma rodada concluída de prática de lição ou revisão de capítulo com total de questões e acertos. |

## Relacionamentos

- Um `Modulo` contém um ou mais `Capitulo`.
- Cada `Capitulo` pertence a um módulo e contém uma ou mais `Licao`.
- Cada `Licao` pertence a um capítulo e possui uma lista de `Exercicio`.
- Exercícios do tipo `MULTIPLA_ESCOLHA` possuem `Alternativa`; exercícios do tipo `LACUNA` utilizam a lista `respostasAceitas`.
- Os registros de `ProgressoLicao`, `Tentativa` e `ExecucaoAtividade` ficam salvos localmente e referenciam lições e exercícios pelos seus identificadores textuais.

## Regras de domínio refletidas no modelo

- Na múltipla escolha, `respostaEnviada` guarda o identificador da alternativa selecionada, evitando erros quando as opções são embaralhadas.
- Nas lacunas, `respostaEnviada` guarda o texto normalizado informado pelo aluno.
- O modelo opera em contexto local de autoestudo, sem exigir cadastro ou login de usuário no MVP.
