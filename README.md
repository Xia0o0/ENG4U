# ENG4U: Plataforma Mobile do Projeto Abrindo Portas

Aplicativo mobile desenvolvido em **React Native + Expo + TypeScript** para apoiar o projeto de extensão **Abrindo Portas: Inglês para todos** da **UTFPR, Câmpus Cornélio Procópio**, na disciplina **Certificadora de Competência 2** (Engenharia de Computação).

O aplicativo permite estudar 12 lições organizadas em módulos e capítulos, pesquisar vocabulário e regras gramaticais por busca binária e textual, praticar 36 exercícios (múltipla escolha e preenchimento de lacunas) com correção local na hora, fazer revisões sorteadas com Fisher-Yates e acompanhar o progresso salvo offline no aparelho via `AsyncStorage`.

---

## Como instalar e executar localmente

### Pré-requisitos
- **Node.js** 20+ e **npm**
- Celular Android com **Expo Go** (opcional, para testar no aparelho) ou navegador atualizado

### Comandos

```bash
cd mobile
npm install

# Checagem de tipos e testes unitários automatizados
npm run typecheck
npm test

# Executar na rede Wi-Fi local (Expo Go no Android)
npm run start:lan

# Executar via túnel (caso o Wi-Fi bloqueie conexão entre aparelhos)
npm run start:tunnel

# Executar direto no navegador do computador
npm run web
```

> Não há tela de login ou senha: todo o conteúdo e histórico ficam armazenados localmente no dispositivo. Na aba **Progresso**, o botão *Preencher exemplo* permite carregar dados de demonstração para testes rápidos.

---

## Estrutura do repositório

- [`docs/`](./docs/) - Documentação técnica, diagramas, relatórios e capturas de tela
  - [`Relatorio_Final_ENG4U.pdf`](./docs/Relatorio_Final_ENG4U.pdf) - Relatório final da equipe em formato acadêmico
  - [`requisitos.md`](./docs/requisitos.md) - Requisitos funcionais, não funcionais e decisões técnicas
  - [`estrutura-conteudo.md`](./docs/estrutura-conteudo.md) - Especificação do formato JSON e regras de integridade
  - [`regras-exercicios.md`](./docs/regras-exercicios.md) - Regras de correção, normalização, notas e sorteio
  - [`testes-usabilidade.md`](./docs/testes-usabilidade.md) - Plano e registro dos testes executados
  - [`planejamento/`](./docs/planejamento/) - Documentos iniciais de planejamento e cronograma
  - [`diagramas/`](./docs/diagramas/) - [`arquitetura.md`](./docs/diagramas/arquitetura.md) e [`classes.md`](./docs/diagramas/classes.md)
  - [`prototipo/`](./docs/prototipo/) - [`README.md`](./docs/prototipo/README.md) e telas originais do Figma
  - [`prints/`](./docs/prints/) - Capturas padronizadas das telas implementadas e do terminal de testes
- [`mobile/`](./mobile/) - Código-fonte do aplicativo React Native + Expo
  - [`App.tsx`](./mobile/App.tsx) - Carregamento de fontes e controle central de navegação (abas e pilha)
  - [`src/types/`](./mobile/src/types/) - Contratos e tipos de domínio ([`domain.ts`](./mobile/src/types/domain.ts))
  - [`src/data/`](./mobile/src/data/) - Base local de aulas e exercícios ([`conteudo.json`](./mobile/src/data/conteudo.json))
  - [`src/services/`](./mobile/src/services/) - Árvore de dados, busca binária/textual, validação, Fisher-Yates e `AsyncStorage`
  - [`src/context/`](./mobile/src/context/) - Provedor reativo de estado ([`StudyContext.tsx`](./mobile/src/context/StudyContext.tsx))
  - [`src/components/`](./mobile/src/components/) - Componentes visuais base e SVG da chave ([`AppPrimitives.tsx`](./mobile/src/components/AppPrimitives.tsx))
  - [`src/screens/`](./mobile/src/screens/) - Telas de navegação, leitura, busca, prática, revisão e progresso
  - [`src/__tests__/`](./mobile/src/__tests__/) - Suíte automatizada de testes ([`eng4u.test.ts`](./mobile/src/__tests__/eng4u.test.ts))
  - [`scripts/`](./mobile/scripts/) - Utilitário de detecção de IP local ([`start-lan.mjs`](./mobile/scripts/start-lan.mjs))

---

## Guia de navegação por integrante (apresentação e código)

Links diretos para os documentos, módulos de código e capturas de tela trabalhados por cada integrante da equipe:

### 1. Thiago Guilherme Curo Molina (RA: 2525534)
*Gestão técnica, arquitetura em camadas, contratos de domínio, navegação central e estado global.*

- **Documentação:** [`requisitos.md`](./docs/requisitos.md) · [`arquitetura.md`](./docs/diagramas/arquitetura.md) · [`Relatorio_Final_ENG4U.pdf`](./docs/Relatorio_Final_ENG4U.pdf)
- **Código-fonte:** [`domain.ts`](./mobile/src/types/domain.ts) · [`StudyContext.tsx`](./mobile/src/context/StudyContext.tsx) · [`App.tsx`](./mobile/App.tsx) · [`start-lan.mjs`](./mobile/scripts/start-lan.mjs)
- **Diagramas e prints:** [`arquitetura.jpg`](./docs/diagramas/arquitetura.jpg) · [`classes.png`](./docs/diagramas/classes.png) · [`tela-inicio.png`](./docs/prints/tela-inicio.png)

### 2. Mateus Rodrigues Meretica (RA: 2503700)
*Estruturação do conteúdo JSON, validação e árvore hierárquica em memória e motor de busca local.*

- **Documentação:** [`estrutura-conteudo.md`](./docs/estrutura-conteudo.md)
- **Código-fonte:** [`conteudo.json`](./mobile/src/data/conteudo.json) · [`contentTree.ts`](./mobile/src/services/contentTree.ts) · [`searchEngine.ts`](./mobile/src/services/searchEngine.ts) · [`SearchScreen.tsx`](./mobile/src/screens/SearchScreen.tsx)
- **Prints:** [`tela-busca.png`](./docs/prints/tela-busca.png)

### 3. Felipe Xavier Lorevice (RA: 2525402)
*Validação de respostas, normalização de texto, embaralhamento Fisher-Yates, cálculos de nota e persistência local.*

- **Documentação:** [`regras-exercicios.md`](./docs/regras-exercicios.md)
- **Código-fonte:** [`exerciseEngine.ts`](./mobile/src/services/exerciseEngine.ts) · [`storageService.ts`](./mobile/src/services/storageService.ts) · [`eng4u.test.ts`](./mobile/src/__tests__/eng4u.test.ts)
- **Prints:** [`testes-terminal.png`](./docs/prints/testes-terminal.png) · [`tela-resultado.png`](./docs/prints/tela-resultado.png) · [`tela-progresso.png`](./docs/prints/tela-progresso.png)

### 4. Daniella Lima de Oliveira (RA: 2678080)
*Prototipação das telas, identidade visual (Montserrat e SVG), componentes compartilhados, Home, Módulos e Leitor.*

- **Documentação:** [`docs/prototipo/README.md`](./docs/prototipo/README.md)
- **Código-fonte:** [`chave-logo.svg`](./mobile/assets/chave-logo.svg) · [`PrototypeIcons.ts`](./mobile/src/components/PrototypeIcons.ts) · [`theme.ts`](./mobile/src/theme/theme.ts) · [`AppPrimitives.tsx`](./mobile/src/components/AppPrimitives.tsx) · [`HomeScreen.tsx`](./mobile/src/screens/HomeScreen.tsx) · [`ModulesScreen.tsx`](./mobile/src/screens/ModulesScreen.tsx) · [`ModuleDetailScreen.tsx`](./mobile/src/screens/ModuleDetailScreen.tsx) · [`LessonReaderScreen.tsx`](./mobile/src/screens/LessonReaderScreen.tsx)
- **Prints:** [`tela-inicio.png`](./docs/prints/tela-inicio.png) · [`tela-modulos.png`](./docs/prints/tela-modulos.png) · [`tela-capitulos-licoes.png`](./docs/prints/tela-capitulos-licoes.png) · [`tela-leitor.png`](./docs/prints/tela-leitor.png)

### 5. Claudinei Soares Junior (RA: 2475375)
*Telas de exercícios interativos, feedback imediato, resultado, seleção de revisão por capítulo, painel de progresso e testes.*

- **Documentação:** [`testes-usabilidade.md`](./docs/testes-usabilidade.md)
- **Código-fonte:** [`ExerciseSessionScreen.tsx`](./mobile/src/screens/ExerciseSessionScreen.tsx) · [`ResultScreen.tsx`](./mobile/src/screens/ResultScreen.tsx) · [`ChapterReviewSelectScreen.tsx`](./mobile/src/screens/ChapterReviewSelectScreen.tsx) · [`ProgressScreen.tsx`](./mobile/src/screens/ProgressScreen.tsx)
- **Prints:** [`tela-revisao.png`](./docs/prints/tela-revisao.png) · [`tela-exercicios.png`](./docs/prints/tela-exercicios.png) · [`tela-lacuna.png`](./docs/prints/tela-lacuna.png) · [`tela-feedback-acerto.png`](./docs/prints/tela-feedback-acerto.png) · [`tela-feedback-erro.png`](./docs/prints/tela-feedback-erro.png) · [`tela-resultado.png`](./docs/prints/tela-resultado.png) · [`tela-progresso.png`](./docs/prints/tela-progresso.png)
