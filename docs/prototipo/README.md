# Protótipo das interfaces: ENG4U

## 1. Objetivo

Apresentar as 12 interfaces planejadas no Figma para orientar o desenvolvimento do aplicativo mobile de apoio ao projeto de extensão **Abrindo Portas: Inglês para todos**.

- [Visualizar protótipo original no Figma](https://www.figma.com/proto/SxCsOgbautun5fREI3Zk6s/Abrindo-Portas-Prototype?node-id=0-1)
- [Pasta com as telas exportadas do protótipo](./telas/)
- [Pasta com os prints da aplicação implementada](../prints/)

## 2. Relação entre o protótipo e os componentes implementados

| Arquivo do protótipo | Tela correspondente | Implementação no código |
|---|---|---|
| [`01-inicio.png`](./telas/01-inicio.png) | Início (Home) | [`HomeScreen.tsx`](../../mobile/src/screens/HomeScreen.tsx) |
| [`02-modulos.png`](./telas/02-modulos.png) | Módulos | [`ModulesScreen.tsx`](../../mobile/src/screens/ModulesScreen.tsx) |
| [`03-capitulos-licoes.png`](./telas/03-capitulos-licoes.png) | Capítulos e lições | [`ModuleDetailScreen.tsx`](../../mobile/src/screens/ModuleDetailScreen.tsx) |
| [`04-leitor.png`](./telas/04-leitor.png) | Leitor da lição | [`LessonReaderScreen.tsx`](../../mobile/src/screens/LessonReaderScreen.tsx) |
| [`05-busca.png`](./telas/05-busca.png) | Busca no conteúdo | [`SearchScreen.tsx`](../../mobile/src/screens/SearchScreen.tsx) |
| [`06-multipla-escolha.png`](./telas/06-multipla-escolha.png) | Exercício de múltipla escolha | [`ExerciseSessionScreen.tsx`](../../mobile/src/screens/ExerciseSessionScreen.tsx) |
| [`07-lacuna.png`](./telas/07-lacuna.png) | Preenchimento de lacuna | [`ExerciseSessionScreen.tsx`](../../mobile/src/screens/ExerciseSessionScreen.tsx) |
| [`08-feedback-acerto.png`](./telas/08-feedback-acerto.png) | Feedback de acerto | [`ExerciseSessionScreen.tsx`](../../mobile/src/screens/ExerciseSessionScreen.tsx) |
| [`09-feedback-erro.png`](./telas/09-feedback-erro.png) | Feedback de erro | [`ExerciseSessionScreen.tsx`](../../mobile/src/screens/ExerciseSessionScreen.tsx) |
| [`10-resultado.png`](./telas/10-resultado.png) | Resultado da prática/revisão | [`ResultScreen.tsx`](../../mobile/src/screens/ResultScreen.tsx) |
| [`11-progresso.png`](./telas/11-progresso.png) | Meu progresso | [`ProgressScreen.tsx`](../../mobile/src/screens/ProgressScreen.tsx) |
| [`12-revisao.png`](./telas/12-revisao.png) | Seleção de revisão por capítulo | [`ChapterReviewSelectScreen.tsx`](../../mobile/src/screens/ChapterReviewSelectScreen.tsx) |

## 3. Diretrizes visuais aplicadas no código

- Tipografia **Montserrat** (pesos 400 a 800) configurada em [`theme.ts`](../../mobile/src/theme/theme.ts).
- Paleta azul-marinho (`#1C1B38`), dourado (`#F0C24B`), verde (`#2E6F5E`) e coral (`#B84444`).
- Ícone vetorial da chave do projeto em [`chave-logo.svg`](../../mobile/assets/chave-logo.svg) e componente `KeyLogoSvg` em [`AppPrimitives.tsx`](../../mobile/src/components/AppPrimitives.tsx).
- Interface em português do Brasil, diferenciando estados de estudo e correção por textos e ícones além das cores.
