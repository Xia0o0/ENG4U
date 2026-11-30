# Estrutura do conteúdo em JSON: ENG4U

## 1. Objetivo

Documentar o formato JSON utilizado para armazenar localmente o material didático do projeto **Abrindo Portas: Inglês para todos** dentro do aplicativo ENG4U, seguindo quatro níveis:

`Módulo -> Capítulo -> Lição -> Exercício`

**Arquivo implementado:** [`mobile/src/data/conteudo.json`](../mobile/src/data/conteudo.json)  
**Validador e carregador:** [`mobile/src/services/contentTree.ts`](../mobile/src/services/contentTree.ts)

## 2. Papel de cada nível

| Elemento | Função |
|---|---|
| `Modulo` | Reúne capítulos de uma etapa do curso (3 módulos no MVP). |
| `Capitulo` | Agrupa lições de um mesmo tema (6 capítulos no MVP). |
| `Licao` | Contém explicação, tabela, regra rápida, vocabulário, exemplos e exercícios (12 lições no MVP). |
| `Exercicio` | Define enunciado, tipo de questão, dica opcional, explicação e gabarito (36 exercícios no MVP). |
| `Alternativa` | Representa cada opção de resposta em questões de múltipla escolha. |

Os dados de progresso e tentativas do aluno não ficam neste arquivo estático; eles são salvos separadamente no dispositivo por [`storageService.ts`](../mobile/src/services/storageService.ts).

## 3. Campos principais

### Raiz do documento

| Campo | Tipo | Descrição |
|---|---|---|
| `versaoEstrutura` | Número inteiro | Versão do esquema JSON. |
| `versaoConteudo` | Texto | Identificação do pacote de aulas. |
| `demonstrativo` | Booleano | Indica se o pacote é apenas ilustrativo. |
| `modulos` | Lista de `Modulo` | Lista de módulos do curso. |

### Lição (`Licao`)

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | Texto | Identificador único e estável (ex.: `lic-04`). |
| `titulo` | Texto | Título em inglês da aula (ex.: `Verb to be`). |
| `subtitulo` | Texto | Resumo curto em português. |
| `ordem` | Número inteiro | Posição da lição dentro do capítulo. |
| `objetivo` | Texto | Meta de aprendizagem mostrada no topo do leitor. |
| `tituloExplicacao` | Texto | Subtítulo da seção teórica. |
| `conteudo` | Texto | Explicação principal em português. |
| `tabelaReferencia` | Lista `{ chave, valor }` | Linhas da tabela escura de consulta rápida. |
| `regraRapida` | Objeto `{ titulo, texto }` | Quadro de destaque gramatical (indexado também na busca). |
| `vocabulario` | Lista `{ termo, traducao }` | Termos da aula ordenados em memória para busca binária. |
| `exemplos` | Lista `{ ingles, traducao }` | Frases de exemplo numeradas com tradução. |
| `exercicios` | Lista de `Exercicio` | Questões práticas da lição. |

### Exercício (`Exercicio`)

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | Texto | Identificador único (ex.: `exe-10`). |
| `tipo` | Texto | `MULTIPLA_ESCOLHA` ou `LACUNA`. |
| `enunciado` | Texto | Pergunta exibida ao estudante. |
| `dica` | Texto (opcional) | Orientação curta exibida em questões de lacuna. |
| `explicacao` | Texto | Regra exibida logo após a verificação da resposta. |
| `respostasAceitas` | Lista de textos | Respostas aceitas quando `tipo` for `LACUNA`. |
| `alternativas` | Lista de `Alternativa` | Opções quando `tipo` for `MULTIPLA_ESCOLHA`. |

## 4. Exemplo real de trecho JSON

```json
{
  "id": "exe-10",
  "tipo": "MULTIPLA_ESCOLHA",
  "enunciado": "Complete: I ___ a student.",
  "explicacao": "Com o pronome I, usamos sempre am.",
  "respostasAceitas": [],
  "alternativas": [
    { "id": "alt-10-a", "texto": "am", "correta": true },
    { "id": "alt-10-b", "texto": "is", "correta": false },
    { "id": "alt-10-c", "texto": "are", "correta": false }
  ]
}
```

## 5. Regras de consistência validadas automaticamente

Na função `validarConsistenciaConteudo` em [`contentTree.ts`](../mobile/src/services/contentTree.ts), o aplicativo verifica:

- Todos os identificadores (`mod-*`, `cap-*`, `lic-*`, `exe-*`, `alt-*`) são únicos e não vazios.
- Os campos `ordem` são inteiros positivos sem repetição dentro do mesmo agrupamento.
- Questões `MULTIPLA_ESCOLHA` têm ao menos duas alternativas, exatamente uma marcada com `"correta": true` e `respostasAceitas` vazia.
- Questões `LACUNA` têm ao menos uma resposta válida em `respostasAceitas` e `alternativas` vazia.
