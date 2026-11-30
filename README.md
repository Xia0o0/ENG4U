<div align="center">

# ENG4U · Abrindo Portas

**Aplicativo mobile de estudo offline para o projeto de extensão Abrindo Portas: Inglês para todos**  
Universidade Tecnológica Federal do Paraná (UTFPR) · Câmpus Cornélio Procópio · Engenharia de Computação

[![React Native](https://img.shields.io/badge/React_Native-0.88-1C1B38?style=flat-square&logo=react&logoColor=61DAFB)](./mobile/package.json)
[![Expo SDK](https://img.shields.io/badge/Expo-SDK_58-1C1B38?style=flat-square&logo=expo&logoColor=white)](./mobile/app.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-2E6F5E?style=flat-square&logo=typescript&logoColor=white)](./mobile/tsconfig.json)
[![Testes](https://img.shields.io/badge/Testes-9%2F9_aprovados-2E6F5E?style=flat-square)](./mobile/src/__tests__/eng4u.test.ts)
[![Modo](https://img.shields.io/badge/Armazenamento-Offline_(AsyncStorage)-F0C24B?style=flat-square)](./mobile/src/services/storageService.ts)

[Telas do App](#interfaces-implementadas) · [Como Executar](#como-instalar-e-executar) · [Arquitetura e Algoritmos](#arquitetura-e-algoritmos) · [Estrutura de Pastas](#estrutura-do-repositorio) · [Navegação da Equipe](#guia-de-navegacao-por-integrante)

</div>

---

## Sobre o projeto

O projeto de extensão **Abrindo Portas: Inglês para todos** oferece aulas gratuitas de língua inglesa para a comunidade de Cornélio Procópio com apostilas próprias. Desenvolvido na disciplina **Certificadora de Competência 2**, o **ENG4U** transforma esse material em um companheiro de estudo no celular para que o aluno revise a teoria, pesquise vocabulário, resolva exercícios com correção na hora e acompanhe seu avanço sem precisar de internet.

| Escopo entregue no MVP | Números atuais |
|---|---|
| Conteúdo didático estruturado em JSON | **3 módulos · 6 capítulos · 12 lições** |
| Banco local de atividades interativas | **36 exercícios** (múltipla escolha e preenchimento de lacunas) |
| Interfaces móveis implementadas | **12 telas** com fonte Montserrat e ícones autorais |
| Qualidade e verificação | **9 suítes automatizadas** (`TA01` a `TA16`) + builds Android/Web |

---

## Interfaces implementadas

### Fluxo de estudo, módulos, leitura e busca

<table>
  <tr>
    <td align="center" width="25%">
      <a href="./docs/prints/tela-inicio.png">
        <img src="./docs/prints/tela-inicio.png" alt="Tela Inicial" width="190" />
      </a>
      <br />
      <sub><b>Início (Home)</b><br />Progresso e aula atual</sub>
    </td>
    <td align="center" width="25%">
      <a href="./docs/prints/tela-modulos.png">
        <img src="./docs/prints/tela-modulos.png" alt="Tela de Módulos" width="190" />
      </a>
      <br />
      <sub><b>Módulos</b><br />Trilha em 3 etapas</sub>
    </td>
    <td align="center" width="25%">
      <a href="./docs/prints/tela-leitor.png">
        <img src="./docs/prints/tela-leitor.png" alt="Leitor da Lição" width="190" />
      </a>
      <br />
      <sub><b>Leitor da Lição</b><br />Teoria, tabela e exemplos</sub>
    </td>
    <td align="center" width="25%">
      <a href="./docs/prints/tela-busca.png">
        <img src="./docs/prints/tela-busca.png" alt="Busca no Conteúdo" width="190" />
      </a>
      <br />
      <sub><b>Busca Local</b><br />Regras, termos e aulas</sub>
    </td>
  </tr>
</table>

### Prática interativa, feedback, revisão e progresso

<table>
  <tr>
    <td align="center" width="25%">
      <a href="./docs/prints/tela-exercicios.png">
        <img src="./docs/prints/tela-exercicios.png" alt="Múltipla Escolha" width="190" />
      </a>
      <br />
      <sub><b>Exercícios</b><br />Múltipla escolha e lacunas</sub>
    </td>
    <td align="center" width="25%">
      <a href="./docs/prints/tela-feedback-acerto.png">
        <img src="./docs/prints/tela-feedback-acerto.png" alt="Feedback Imediato" width="190" />
      </a>
      <br />
      <sub><b>Correção na Hora</b><br />Explicação de acerto/erro</sub>
    </td>
    <td align="center" width="25%">
      <a href="./docs/prints/tela-revisao.png">
        <img src="./docs/prints/tela-revisao.png" alt="Revisão por Capítulo" width="190" />
      </a>
      <br />
      <sub><b>Revisão Sorteada</b><br />Questões por capítulo</sub>
    </td>
    <td align="center" width="25%">
      <a href="./docs/prints/tela-progresso.png">
        <img src="./docs/prints/tela-progresso.png" alt="Meu Progresso" width="190" />
      </a>
      <br />
      <sub><b>Meu Progresso</b><br />Conclusão x acertos</sub>
    </td>
  </tr>
</table>

<details>
  <summary><b>Ver telas adicionais (capítulos, lacunas, erro e resultado final)</b></summary>
  <br />
  <table>
    <tr>
      <td align="center" width="25%">
        <a href="./docs/prints/tela-capitulos-licoes.png">
          <img src="./docs/prints/tela-capitulos-licoes.png" alt="Capítulos e Lições" width="190" />
        </a>
        <br />
        <sub><b>Capítulos e Lições</b></sub>
      </td>
      <td align="center" width="25%">
        <a href="./docs/prints/tela-lacuna.png">
          <img src="./docs/prints/tela-lacuna.png" alt="Preenchimento de Lacuna" width="190" />
        </a>
        <br />
        <sub><b>Questão de Lacuna</b></sub>
      </td>
      <td align="center" width="25%">
        <a href="./docs/prints/tela-feedback-erro.png">
          <img src="./docs/prints/tela-feedback-erro.png" alt="Feedback de Erro" width="190" />
        </a>
        <br />
        <sub><b>Feedback de Erro</b></sub>
      </td>
      <td align="center" width="25%">
        <a href="./docs/prints/tela-resultado.png">
          <img src="./docs/prints/tela-resultado.png" alt="Resultado da Prática" width="190" />
        </a>
        <br />
        <sub><b>Resultado Final</b></sub>
      </td>
    </tr>
  </table>
</details>

---

## Arquitetura e algoritmos

```mermaid
flowchart LR
  UI["Interface Mobile (12 Telas)"] --> CTX["Estado Global (StudyContext)"]
  CTX --> TREE["Árvore e Índices O(1)"]
  CTX --> SEARCH["Busca Binária + Textual"]
  CTX --> ENGINE["Validação e Fisher-Yates"]
  CTX --> STORE["Persistência (storageService)"]
  TREE --> JSON[("conteudo.json")]
  STORE --> ASYNC[("AsyncStorage")]
```

| Conceito aplicado | Onde está implementado | Como funciona no aplicativo |
|---|---|---|
| **Árvore e mapas `O(1)`** | [`contentTree.ts`](./mobile/src/services/contentTree.ts) | Valida `conteudo.json`, organiza `Módulo -> Capítulo -> Lição -> Exercício` e indexa entidades por ID estável. |
| **Ordenação e Busca Binária** | [`searchEngine.ts`](./mobile/src/services/searchEngine.ts) | Mantém o vocabulário em ordem alfabética para busca binária por prefixo `O(log V + K)`, somada à busca textual em regras e traduções. |
| **Normalização de strings** | [`exerciseEngine.ts`](./mobile/src/services/exerciseEngine.ts) | Remove espaços extras e diferenciação de maiúsculas nas lacunas, preservando apóstrofos e pontuações gramaticais. |
| **Algoritmo de Fisher-Yates** | [`exerciseEngine.ts`](./mobile/src/services/exerciseEngine.ts) | Sorteia até 3 questões sem repetição na revisão de capítulo e embaralha alternativas sem alterar o gabarito original. |
| **Média ponderada e estado** | [`storageService.ts`](./mobile/src/services/storageService.ts) | Grava status das aulas e calcula acertos pela última prática completa de cada lição, separado dos treinos de revisão. |

---

## Como instalar e executar

### Pré-requisitos
- **Node.js** 20+ e **npm**
- Aplicativo **Expo Go** no Android (para abrir no celular) ou qualquer navegador moderno

### Passo a passo

```bash
cd mobile
npm install

# Checagem estática de tipos e testes unitários
npm run typecheck
npm test

# Rodar na rede Wi-Fi local (gera QR Code para o Expo Go)
npm run start:lan

# Rodar via túnel externo (para redes com bloqueio entre dispositivos)
npm run start:tunnel

# Abrir versão mobile direto no navegador do computador
npm run web
```

> **Acesso direto:** não é necessário cadastro ou senha. Na parte inferior da aba **Progresso**, o botão *Preencher exemplo* carrega instantaneamente um histórico de demonstração (33% concluído e 75% de acerto).

<details>
  <summary><b>Ver captura da execução real dos testes no terminal (npm test)</b></summary>
  <br />
  <img src="./docs/prints/testes-terminal.png" alt="Execução do npm test no terminal" width="760" />
</details>

---

<a id="estrutura-do-repositorio"></a>
## Estrutura do repositório

- [`docs/`](./docs/) · Documentação do projeto, diagramas, relatórios e imagens
  - [`Relatorio_Final_ENG4U.pdf`](./docs/Relatorio_Final_ENG4U.pdf) · Relatório técnico final no padrão acadêmico da UTFPR
  - [`requisitos.md`](./docs/requisitos.md) · Requisitos funcionais, não funcionais e restrições técnicas
  - [`estrutura-conteudo.md`](./docs/estrutura-conteudo.md) · Esquema JSON das aulas e validações estruturais
  - [`regras-exercicios.md`](./docs/regras-exercicios.md) · Políticas de correção, notas, tentativas e revisão
  - [`testes-usabilidade.md`](./docs/testes-usabilidade.md) · Casos de teste planejados e resultados registrados
  - [`planejamento/`](./docs/planejamento/) · Cronograma e proposta inicial da disciplina
  - [`diagramas/`](./docs/diagramas/) · [`arquitetura.md`](./docs/diagramas/arquitetura.md) e [`classes.md`](./docs/diagramas/classes.md)
  - [`prototipo/`](./docs/prototipo/) · [`README.md`](./docs/prototipo/README.md) e telas originais exportadas do Figma
  - [`prints/`](./docs/prints/) · Capturas padronizadas da aplicação implementada e do terminal
- [`mobile/`](./mobile/) · Aplicativo React Native + Expo + TypeScript
  - [`App.tsx`](./mobile/App.tsx) · Carregamento da fonte Montserrat e navegação principal (abas e pilha)
  - [`assets/`](./mobile/assets/) · [`chave-logo.svg`](./mobile/assets/chave-logo.svg) e [`icons/`](./mobile/assets/icons/) originais do protótipo
  - [`src/types/`](./mobile/src/types/) · Contratos de dados ([`domain.ts`](./mobile/src/types/domain.ts) e [`assets.d.ts`](./mobile/src/types/assets.d.ts))
  - [`src/data/`](./mobile/src/data/) · Conteúdo embutido offline ([`conteudo.json`](./mobile/src/data/conteudo.json))
  - [`src/services/`](./mobile/src/services/) · Motores de árvore, busca, exercícios e persistência
  - [`src/context/`](./mobile/src/context/) · Estado global ([`StudyContext.tsx`](./mobile/src/context/StudyContext.tsx))
  - [`src/components/`](./mobile/src/components/) · Componentes base ([`AppPrimitives.tsx`](./mobile/src/components/AppPrimitives.tsx) e [`PrototypeIcons.ts`](./mobile/src/components/PrototypeIcons.ts))
  - [`src/screens/`](./mobile/src/screens/) · Telas da interface mobile
  - [`src/__tests__/`](./mobile/src/__tests__/) · Testes unitários ([`eng4u.test.ts`](./mobile/src/__tests__/eng4u.test.ts))
  - [`scripts/`](./mobile/scripts/) · Utilitário de rede local ([`start-lan.mjs`](./mobile/scripts/start-lan.mjs))

---

<a id="guia-de-navegacao-por-integrante"></a>
## Guia de navegação por integrante

Atalhos diretos para os documentos, arquivos de código e capturas de cada membro durante a apresentação:

| Integrante | Frente principal | Documentação | Código-fonte | Prints e diagramas |
|---|---|---|---|---|
| **Thiago Guilherme Curo Molina**<br /><sub>RA: 2525534</sub> | Gestão, arquitetura, navegação central e estado global | [`requisitos.md`](./docs/requisitos.md)<br />[`arquitetura.md`](./docs/diagramas/arquitetura.md)<br />[`Relatorio_Final_ENG4U.pdf`](./docs/Relatorio_Final_ENG4U.pdf) | [`domain.ts`](./mobile/src/types/domain.ts)<br />[`StudyContext.tsx`](./mobile/src/context/StudyContext.tsx)<br />[`App.tsx`](./mobile/App.tsx)<br />[`start-lan.mjs`](./mobile/scripts/start-lan.mjs) | [`arquitetura.jpg`](./docs/diagramas/arquitetura.jpg)<br />[`classes.png`](./docs/diagramas/classes.png)<br />[`tela-inicio.png`](./docs/prints/tela-inicio.png) |
| **Mateus Rodrigues Meretica**<br /><sub>RA: 2503700</sub> | Estrutura JSON, árvore de conteúdo e motor de busca | [`estrutura-conteudo.md`](./docs/estrutura-conteudo.md) | [`conteudo.json`](./mobile/src/data/conteudo.json)<br />[`contentTree.ts`](./mobile/src/services/contentTree.ts)<br />[`searchEngine.ts`](./mobile/src/services/searchEngine.ts)<br />[`SearchScreen.tsx`](./mobile/src/screens/SearchScreen.tsx) | [`tela-busca.png`](./docs/prints/tela-busca.png) |
| **Felipe Xavier Lorevice**<br /><sub>RA: 2525402</sub> | Validação, Fisher-Yates, cálculo de notas e persistência | [`regras-exercicios.md`](./docs/regras-exercicios.md) | [`exerciseEngine.ts`](./mobile/src/services/exerciseEngine.ts)<br />[`storageService.ts`](./mobile/src/services/storageService.ts)<br />[`eng4u.test.ts`](./mobile/src/__tests__/eng4u.test.ts) | [`testes-terminal.png`](./docs/prints/testes-terminal.png)<br />[`tela-resultado.png`](./docs/prints/tela-resultado.png)<br />[`tela-progresso.png`](./docs/prints/tela-progresso.png) |
| **Daniella Lima de Oliveira**<br /><sub>RA: 2678080</sub> | Protótipo, identidade visual, Home, Módulos e Leitor | [`prototipo/README.md`](./docs/prototipo/README.md) | [`chave-logo.svg`](./mobile/assets/chave-logo.svg)<br />[`PrototypeIcons.ts`](./mobile/src/components/PrototypeIcons.ts)<br />[`theme.ts`](./mobile/src/theme/theme.ts)<br />[`AppPrimitives.tsx`](./mobile/src/components/AppPrimitives.tsx)<br />[`HomeScreen.tsx`](./mobile/src/screens/HomeScreen.tsx)<br />[`ModulesScreen.tsx`](./mobile/src/screens/ModulesScreen.tsx)<br />[`ModuleDetailScreen.tsx`](./mobile/src/screens/ModuleDetailScreen.tsx)<br />[`LessonReaderScreen.tsx`](./mobile/src/screens/LessonReaderScreen.tsx) | [`tela-inicio.png`](./docs/prints/tela-inicio.png)<br />[`tela-modulos.png`](./docs/prints/tela-modulos.png)<br />[`tela-capitulos-licoes.png`](./docs/prints/tela-capitulos-licoes.png)<br />[`tela-leitor.png`](./docs/prints/tela-leitor.png) |
| **Claudinei Soares Junior**<br /><sub>RA: 2475375</sub> | Telas de exercícios, feedback, revisão, progresso e testes | [`testes-usabilidade.md`](./docs/testes-usabilidade.md) | [`ExerciseSessionScreen.tsx`](./mobile/src/screens/ExerciseSessionScreen.tsx)<br />[`ResultScreen.tsx`](./mobile/src/screens/ResultScreen.tsx)<br />[`ChapterReviewSelectScreen.tsx`](./mobile/src/screens/ChapterReviewSelectScreen.tsx)<br />[`ProgressScreen.tsx`](./mobile/src/screens/ProgressScreen.tsx) | [`tela-revisao.png`](./docs/prints/tela-revisao.png)<br />[`tela-exercicios.png`](./docs/prints/tela-exercicios.png)<br />[`tela-lacuna.png`](./docs/prints/tela-lacuna.png)<br />[`tela-feedback-acerto.png`](./docs/prints/tela-feedback-acerto.png)<br />[`tela-feedback-erro.png`](./docs/prints/tela-feedback-erro.png)<br />[`tela-resultado.png`](./docs/prints/tela-resultado.png)<br />[`tela-progresso.png`](./docs/prints/tela-progresso.png) |
