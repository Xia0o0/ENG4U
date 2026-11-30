import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  BottomTabBar,
  type AbaPrincipal,
} from './src/components/AppPrimitives.tsx';
import { StudyProvider, useStudy } from './src/context/StudyContext.tsx';
import { ChapterReviewSelectScreen } from './src/screens/ChapterReviewSelectScreen.tsx';
import {
  ExerciseSessionScreen,
  type DadosConclusaoSessao,
} from './src/screens/ExerciseSessionScreen.tsx';
import { HomeScreen } from './src/screens/HomeScreen.tsx';
import { LessonReaderScreen } from './src/screens/LessonReaderScreen.tsx';
import { ModuleDetailScreen } from './src/screens/ModuleDetailScreen.tsx';
import { ModulesScreen } from './src/screens/ModulesScreen.tsx';
import { ProgressScreen } from './src/screens/ProgressScreen.tsx';
import { ResultScreen } from './src/screens/ResultScreen.tsx';
import { SearchScreen } from './src/screens/SearchScreen.tsx';
import {
  prepararExerciciosPraticaLicao,
  selecionarExerciciosRevisaoCapitulo,
} from './src/services/exerciseEngine.ts';
import { COLORS } from './src/theme/theme.ts';
import type { ContextoExecucao, Exercicio } from './src/types/domain.ts';

type RotaEmpilhada =
  | { tipo: 'MODULO_DETALHE'; moduloId: string }
  | { tipo: 'LEITOR_LICAO'; licaoId: string }
  | { tipo: 'SELECAO_REVISAO'; capituloPreSelecionadoId?: string }
  | {
      tipo: 'SESSAO_EXERCICIOS';
      execucaoId: string;
      contexto: ContextoExecucao;
      referenciaId: string;
      etiquetaCabecalho: string;
      tituloContexto: string;
      exercicios: Exercicio[];
    }
  | {
      tipo: 'RESULTADO';
      contexto: ContextoExecucao;
      referenciaId: string;
      acertos: number;
      totalQuestoes: number;
      persistidoComSucesso: boolean;
    };

function NavegadorPrincipal() {
  const { arvore, carregando, registrarConclusaoAtividade } = useStudy();
  const [abaAtiva, setAbaAtiva] = useState<AbaPrincipal>('INICIO');
  const [pilha, setPilha] = useState<RotaEmpilhada[]>([]);

  const rotaTopo = pilha.length > 0 ? pilha[pilha.length - 1] : null;

  const empilharRota = useCallback((novaRota: RotaEmpilhada) => {
    setPilha((atual) => [...atual, novaRota]);
  }, []);

  const desempilharRota = useCallback((): boolean => {
    if (pilha.length > 0) {
      setPilha((atual) => atual.slice(0, -1));
      return true;
    }
    if (abaAtiva !== 'INICIO') {
      setAbaAtiva('INICIO');
      return true;
    }
    return false;
  }, [pilha.length, abaAtiva]);

  useEffect(() => {
    const assinatura = BackHandler.addEventListener('hardwareBackPress', () =>
      desempilharRota()
    );
    return () => assinatura.remove();
  }, [desempilharRota]);

  const iniciarPraticaDaLicao = useCallback(
    (licaoId: string, substituirTopo = false) => {
      const ctx = arvore.licaoPorId[licaoId];
      if (!ctx) return;

      const exerciciosPreparados = prepararExerciciosPraticaLicao(
        ctx.licao.exercicios
      );
      const novaRota: RotaEmpilhada = {
        tipo: 'SESSAO_EXERCICIOS',
        execucaoId: `exec-lic-${licaoId}-${Date.now()}`,
        contexto: 'PRATICA_LICAO',
        referenciaId: licaoId,
        etiquetaCabecalho: `PRÁTICA · ${ctx.licao.titulo.toUpperCase()}`,
        tituloContexto: ctx.licao.titulo,
        exercicios: exerciciosPreparados,
      };

      setPilha((atual) =>
        substituirTopo ? [...atual.slice(0, -1), novaRota] : [...atual, novaRota]
      );
    },
    [arvore]
  );

  const iniciarRevisaoDoCapitulo = useCallback(
    (capituloId: string, substituirTopo = false) => {
      const ctxCap = arvore.capituloPorId[capituloId];
      if (!ctxCap) return;

      const exerciciosSorteados = selecionarExerciciosRevisaoCapitulo(
        ctxCap.capitulo,
        3
      );
      const novaRota: RotaEmpilhada = {
        tipo: 'SESSAO_EXERCICIOS',
        execucaoId: `exec-rev-${capituloId}-${Date.now()}`,
        contexto: 'REVISAO_CAPITULO',
        referenciaId: capituloId,
        etiquetaCabecalho: `REVISÃO · ${ctxCap.capitulo.titulo.toUpperCase()}`,
        tituloContexto: ctxCap.capitulo.titulo,
        exercicios: exerciciosSorteados,
      };

      setPilha((atual) =>
        substituirTopo ? [...atual.slice(0, -1), novaRota] : [...atual, novaRota]
      );
    },
    [arvore]
  );

  const tratarConclusaoSessao = useCallback(
    async (dados: DadosConclusaoSessao) => {
      const persistido = await registrarConclusaoAtividade({
        execucaoId: dados.execucaoId,
        contexto: dados.contexto,
        referenciaId: dados.referenciaId,
        tentativasDaRodada: dados.tentativasDaRodada,
      });

      const acertos = dados.tentativasDaRodada.filter((t) => t.correta).length;

      setPilha((atual) => [
        ...atual.slice(0, -1),
        {
          tipo: 'RESULTADO',
          contexto: dados.contexto,
          referenciaId: dados.referenciaId,
          acertos,
          totalQuestoes: dados.tentativasDaRodada.length,
          persistidoComSucesso: persistido,
        },
      ]);
    },
    [registrarConclusaoAtividade]
  );

  const selecionarAba = (aba: AbaPrincipal) => {
    setPilha([]);
    setAbaAtiva(aba);
  };

  if (carregando) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  const renderizarConteudoAtivo = () => {
    if (rotaTopo) {
      switch (rotaTopo.tipo) {
        case 'MODULO_DETALHE':
          return (
            <ModuleDetailScreen
              moduloId={rotaTopo.moduloId}
              aoVoltar={() => void desempilharRota()}
              aoAbrirLicao={(licaoId) =>
                empilharRota({ tipo: 'LEITOR_LICAO', licaoId })
              }
              aoRevisarCapitulo={(capituloId) =>
                empilharRota({
                  tipo: 'SELECAO_REVISAO',
                  capituloPreSelecionadoId: capituloId,
                })
              }
            />
          );

        case 'LEITOR_LICAO':
          return (
            <LessonReaderScreen
              licaoId={rotaTopo.licaoId}
              aoVoltar={() => void desempilharRota()}
              aoIniciarPratica={(licaoId) => iniciarPraticaDaLicao(licaoId, false)}
            />
          );

        case 'SELECAO_REVISAO':
          return (
            <ChapterReviewSelectScreen
              capituloPreSelecionadoId={rotaTopo.capituloPreSelecionadoId}
              aoVoltar={() => void desempilharRota()}
              aoIniciarRevisaoCapitulo={(capituloId) =>
                iniciarRevisaoDoCapitulo(capituloId, false)
              }
            />
          );

        case 'SESSAO_EXERCICIOS':
          return (
            <ExerciseSessionScreen
              key={rotaTopo.execucaoId}
              execucaoId={rotaTopo.execucaoId}
              contexto={rotaTopo.contexto}
              referenciaId={rotaTopo.referenciaId}
              etiquetaCabecalho={rotaTopo.etiquetaCabecalho}
              tituloContexto={rotaTopo.tituloContexto}
              exercicios={rotaTopo.exercicios}
              aoCancelar={() => void desempilharRota()}
              aoConcluirSessao={(dados) => void tratarConclusaoSessao(dados)}
            />
          );

        case 'RESULTADO':
          return (
            <ResultScreen
              contexto={rotaTopo.contexto}
              acertos={rotaTopo.acertos}
              totalQuestoes={rotaTopo.totalQuestoes}
              persistidoComSucesso={rotaTopo.persistidoComSucesso}
              aoRevisarConteudo={() => {
                if (rotaTopo.contexto === 'PRATICA_LICAO') {
                  setPilha([{ tipo: 'LEITOR_LICAO', licaoId: rotaTopo.referenciaId }]);
                } else {
                  const ctxCap = arvore.capituloPorId[rotaTopo.referenciaId];
                  if (ctxCap) {
                    setPilha([
                      { tipo: 'MODULO_DETALHE', moduloId: ctxCap.modulo.id },
                    ]);
                  } else {
                    setPilha([]);
                  }
                }
              }}
              aoTentarNovamente={() => {
                if (rotaTopo.contexto === 'PRATICA_LICAO') {
                  iniciarPraticaDaLicao(rotaTopo.referenciaId, true);
                } else {
                  iniciarRevisaoDoCapitulo(rotaTopo.referenciaId, true);
                }
              }}
              aoVoltarListagem={() => {
                if (rotaTopo.contexto === 'PRATICA_LICAO') {
                  const ctxLic = arvore.licaoPorId[rotaTopo.referenciaId];
                  if (ctxLic) {
                    setAbaAtiva('MODULOS');
                    setPilha([
                      { tipo: 'MODULO_DETALHE', moduloId: ctxLic.modulo.id },
                    ]);
                    return;
                  }
                } else {
                  const ctxCap = arvore.capituloPorId[rotaTopo.referenciaId];
                  if (ctxCap) {
                    setAbaAtiva('MODULOS');
                    setPilha([
                      { tipo: 'MODULO_DETALHE', moduloId: ctxCap.modulo.id },
                    ]);
                    return;
                  }
                }
                setPilha([]);
              }}
            />
          );
      }
    }

    switch (abaAtiva) {
      case 'INICIO':
        return (
          <HomeScreen
            aoAbrirLicao={(licaoId) =>
              empilharRota({ tipo: 'LEITOR_LICAO', licaoId })
            }
            aoIrParaModulos={() => selecionarAba('MODULOS')}
            aoAbrirRevisao={(capituloId) =>
              empilharRota({
                tipo: 'SELECAO_REVISAO',
                capituloPreSelecionadoId: capituloId,
              })
            }
          />
        );

      case 'MODULOS':
        return (
          <ModulesScreen
            aoSelecionarModulo={(moduloId) =>
              empilharRota({ tipo: 'MODULO_DETALHE', moduloId })
            }
            aoAtalhoBusca={() => selecionarAba('BUSCAR')}
          />
        );

      case 'BUSCAR':
        return (
          <SearchScreen
            aoAbrirLicao={(licaoId) =>
              empilharRota({ tipo: 'LEITOR_LICAO', licaoId })
            }
          />
        );

      case 'PROGRESSO':
        return (
          <ProgressScreen
            aoAbrirModulo={(moduloId) => {
              setAbaAtiva('MODULOS');
              setPilha([{ tipo: 'MODULO_DETALHE', moduloId }]);
            }}
          />
        );
    }
  };

  const barraSuperiorEscura =
    (!rotaTopo && abaAtiva === 'INICIO') || rotaTopo?.tipo === 'RESULTADO';

  return (
    <View style={styles.outerBackdrop}>
      <SafeAreaView
        style={[
          styles.phoneShell,
          barraSuperiorEscura && { backgroundColor: COLORS.navy },
        ]}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <StatusBar style={barraSuperiorEscura ? 'light' : 'dark'} />
        <View style={styles.contentArea}>{renderizarConteudoAtivo()}</View>
        {!rotaTopo && (
          <BottomTabBar abaAtiva={abaAtiva} aoSelecionarAba={selecionarAba} />
        )}
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  const [fontesCarregadas] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
  });

  if (!fontesCarregadas) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StudyProvider>
        <NavegadorPrincipal />
      </StudyProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outerBackdrop: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#E9ECF4' : COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneShell: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    maxHeight: Platform.OS === 'web' ? 920 : undefined,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          borderRadius: 28,
          borderWidth: 1,
          borderColor: '#D5DAE8',
          boxShadow: '0 20px 50px rgba(28, 27, 56, 0.16)',
        }
      : {}),
  },
  contentArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
});
