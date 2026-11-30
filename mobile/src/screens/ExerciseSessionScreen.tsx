import { Feather } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  PrimaryNavyButton,
  SubScreenHeader,
} from '../components/AppPrimitives.tsx';
import {
  corrigirExercicio,
  respostaEstaVazia,
  type ResultadoCorrecao,
} from '../services/exerciseEngine.ts';
import { COLORS, FONTS } from '../theme/theme.ts';
import type {
  ContextoExecucao,
  Exercicio,
  Tentativa,
} from '../types/domain.ts';

export interface DadosConclusaoSessao {
  execucaoId: string;
  contexto: ContextoExecucao;
  referenciaId: string;
  tituloContexto: string;
  tentativasDaRodada: Tentativa[];
}

interface ExerciseSessionScreenProps {
  execucaoId: string;
  contexto: ContextoExecucao;
  referenciaId: string;
  etiquetaCabecalho: string;
  tituloContexto: string;
  exercicios: Exercicio[];
  aoCancelar: () => void;
  aoConcluirSessao: (dados: DadosConclusaoSessao) => void;
}

export function ExerciseSessionScreen({
  execucaoId,
  contexto,
  referenciaId,
  etiquetaCabecalho,
  tituloContexto,
  exercicios,
  aoCancelar,
  aoConcluirSessao,
}: ExerciseSessionScreenProps) {
  const [indiceAtual, setIndiceAtual] = useState<number>(0);
  const [alternativaSelecionadaId, setAlternativaSelecionadaId] = useState<string | null>(
    null
  );
  const [textoLacuna, setTextoLacuna] = useState<string>('');
  const [feedbackAtual, setFeedbackAtual] = useState<ResultadoCorrecao | null>(null);
  const [avisoValidacao, setAvisoValidacao] = useState<string | null>(null);
  const [tentativasRegistradas, setTentativasRegistradas] = useState<Tentativa[]>([]);

  const questaoJaSubmetidaRef = useRef<Set<string>>(new Set());

  if (exercicios.length === 0) {
    return (
      <View style={styles.screen}>
        <SubScreenHeader
          etiquetaSuperior={etiquetaCabecalho}
          titulo="Sem questões"
          aoVoltar={aoCancelar}
        />
        <View style={styles.unavailableBox}>
          <Text style={styles.unavailableTitle}>Nenhuma questão cadastrada</Text>
          <Text style={styles.unavailableBody}>
            Esta atividade ainda não tem exercícios disponíveis.
          </Text>
          <PrimaryNavyButton
            rotulo="Voltar"
            aoPressionar={aoCancelar}
            iconeDireita="none"
            alinharCentro
          />
        </View>
      </View>
    );
  }

  const exercicio = exercicios[indiceAtual];
  const totalQuestoes = exercicios.length;
  const entradaAtual =
    exercicio.tipo === 'MULTIPLA_ESCOLHA' ? alternativaSelecionadaId : textoLacuna;
  const entradaVazia = respostaEstaVazia(entradaAtual);

  const verificarRespostaAtual = () => {
    if (feedbackAtual || questaoJaSubmetidaRef.current.has(exercicio.id)) {
      return;
    }

    const correcao = corrigirExercicio(exercicio, entradaAtual);
    if (!correcao.valida) {
      setAvisoValidacao(
        correcao.mensagemErroValidacao ?? 'Responda antes de verificar.'
      );
      return;
    }

    questaoJaSubmetidaRef.current.add(exercicio.id);
    setAvisoValidacao(null);
    setFeedbackAtual(correcao);

    const novaTentativa: Tentativa = {
      id: `tent-${execucaoId}-${indiceAtual + 1}`,
      execucaoId,
      contexto,
      referenciaId,
      exercicioId: exercicio.id,
      respostaEnviada: correcao.respostaEnviada,
      textoExibidoResposta: correcao.textoExibidoResposta,
      correta: correcao.correta,
      dataHora: new Date().toISOString(),
    };

    setTentativasRegistradas((prev) => [...prev, novaTentativa]);
  };

  const avancarParaProximaOuConcluir = () => {
    const ultimaQuestao = indiceAtual >= totalQuestoes - 1;
    if (ultimaQuestao) {
      aoConcluirSessao({
        execucaoId,
        contexto,
        referenciaId,
        tituloContexto,
        tentativasDaRodada: tentativasRegistradas,
      });
      return;
    }

    setIndiceAtual((prev) => prev + 1);
    setAlternativaSelecionadaId(null);
    setTextoLacuna('');
    setFeedbackAtual(null);
    setAvisoValidacao(null);
  };

  const enunciadoExibidoNoFeedback =
    feedbackAtual?.correta && exercicio.enunciado.includes('___')
      ? exercicio.enunciado
          .replace(/^Complete:\s*/i, '')
          .replace('___', feedbackAtual.textoExibidoResposta)
      : exercicio.enunciado.replace(/^Complete:\s*/i, '');

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SubScreenHeader
        etiquetaSuperior={etiquetaCabecalho}
        titulo={`Questão ${indiceAtual + 1} de ${totalQuestoes}`}
        aoVoltar={aoCancelar}
      />

      <View style={styles.segmentedBarRow}>
        {exercicios.map((item, idx) => {
          const ativoOuConcluido = idx <= indiceAtual;
          return (
            <View
              key={item.id}
              style={[
                styles.segmentItem,
                ativoOuConcluido && styles.segmentItemActive,
              ]}
            />
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!feedbackAtual ? (
          <>
            <View style={styles.promptBlock}>
              <Text style={styles.typeOverline}>
                {exercicio.tipo === 'MULTIPLA_ESCOLHA'
                  ? 'MÚLTIPLA ESCOLHA'
                  : 'PREENCHA A LACUNA'}
              </Text>
              <Text style={styles.questionPrompt}>{exercicio.enunciado}</Text>
              <Text style={styles.questionInstruction}>
                {exercicio.tipo === 'MULTIPLA_ESCOLHA'
                  ? 'Marque uma opção.'
                  : 'Escreva a palavra que falta na frase.'}
              </Text>
            </View>

            {exercicio.tipo === 'MULTIPLA_ESCOLHA' ? (
              <View style={styles.optionsList}>
                {exercicio.alternativas.map((alt) => {
                  const selecionada = alternativaSelecionadaId === alt.id;
                  return (
                    <Pressable
                      key={alt.id}
                      onPress={() => {
                        setAlternativaSelecionadaId(alt.id);
                        setAvisoValidacao(null);
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selecionada }}
                      style={({ pressed }) => [
                        styles.optionCard,
                        selecionada && styles.optionCardSelected,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View
                        style={[
                          styles.radioOuter,
                          selecionada && styles.radioOuterSelected,
                        ]}
                      >
                        {selecionada && <View style={styles.radioInnerDot} />}
                      </View>
                      <Text style={styles.optionText}>{alt.texto}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View style={styles.gapInputSection}>
                <View style={styles.inputBoxCard}>
                  <Text style={styles.inputLabel}>SUA RESPOSTA</Text>
                  <TextInput
                    value={textoLacuna}
                    onChangeText={(val) => {
                      setTextoLacuna(val);
                      if (avisoValidacao) setAvisoValidacao(null);
                    }}
                    placeholder="Digite aqui"
                    placeholderTextColor={COLORS.textMuted}
                    style={styles.gapTextInput}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onSubmitEditing={verificarRespostaAtual}
                  />
                </View>

                {exercicio.dica && (
                  <View style={styles.hintCard}>
                    <Text style={styles.hintMark}>!</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.hintTitle}>Dica</Text>
                      <Text style={styles.hintBody}>{exercicio.dica}</Text>
                    </View>
                  </View>
                )}
              </View>
            )}

            {avisoValidacao && (
              <View style={styles.validationAlert}>
                <Feather name="info" size={16} color={COLORS.amberText} />
                <Text style={styles.validationAlertText}>{avisoValidacao}</Text>
              </View>
            )}

            <PrimaryNavyButton
              rotulo="Verificar resposta"
              aoPressionar={verificarRespostaAtual}
              desabilitado={entradaVazia}
              iconeDireita="chevron-right"
            />
          </>
        ) : (
          <>
            <View style={styles.promptBlock}>
              <Text style={styles.typeOverline}>CORREÇÃO</Text>
              <Text style={styles.questionPrompt}>{enunciadoExibidoNoFeedback}</Text>
            </View>

            <View
              style={[
                styles.submittedAnswerCard,
                feedbackAtual.correta
                  ? styles.submittedAnswerCorrect
                  : styles.submittedAnswerWrong,
              ]}
            >
              <View style={styles.submittedCircle} />
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.submittedSmallLabel,
                    { color: feedbackAtual.correta ? COLORS.emerald : COLORS.coral },
                  ]}
                >
                  Sua resposta
                </Text>
                <Text style={styles.submittedValueText}>
                  {feedbackAtual.textoExibidoResposta}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.explanationFeedbackCard,
                feedbackAtual.correta
                  ? styles.submittedAnswerCorrect
                  : styles.submittedAnswerWrong,
              ]}
            >
              <Feather
                name={feedbackAtual.correta ? 'check' : 'x'}
                size={22}
                color={feedbackAtual.correta ? COLORS.emerald : COLORS.coral}
                style={{ marginTop: 2 }}
              />
              <View style={{ flex: 1, gap: 6 }}>
                <Text
                  style={[
                    styles.feedbackHeading,
                    { color: feedbackAtual.correta ? COLORS.emerald : COLORS.coral },
                  ]}
                >
                  {feedbackAtual.correta ? 'Muito bem!' : 'Quase lá!'}
                </Text>

                {!feedbackAtual.correta && (
                  <Text style={styles.correctAnswerLine}>
                    Resposta certa:{' '}
                    <Text style={{ fontFamily: FONTS.extraBold }}>
                      {feedbackAtual.gabaritoTexto}
                    </Text>
                    .
                  </Text>
                )}

                <Text
                  style={[
                    styles.feedbackExplanationText,
                    { color: feedbackAtual.correta ? COLORS.emerald : COLORS.coral },
                  ]}
                >
                  {feedbackAtual.explicacao}
                </Text>
              </View>
            </View>

            <PrimaryNavyButton
              rotulo={
                indiceAtual >= totalQuestoes - 1
                  ? 'Ver resultado'
                  : 'Próxima questão'
              }
              aoPressionar={avancarParaProximaOuConcluir}
              iconeDireita="chevron-right"
            />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  segmentedBarRow: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: COLORS.white,
  },
  segmentItem: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.progressTrack,
  },
  segmentItemActive: {
    backgroundColor: COLORS.gold,
  },
  scrollContent: {
    padding: 22,
    paddingBottom: 36,
    gap: 20,
  },
  promptBlock: {
    gap: 8,
  },
  typeOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.emerald,
  },
  questionPrompt: {
    fontFamily: FONTS.bold,
    fontSize: 23,
    lineHeight: 32,
    color: COLORS.navy,
  },
  questionInstruction: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  optionsList: {
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionCardSelected: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.navy,
    borderWidth: 1.5,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#C5CAD8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  radioOuterSelected: {
    borderWidth: 6,
    borderColor: COLORS.navy,
  },
  radioInnerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
  },
  optionText: {
    flex: 1,
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.navy,
  },
  gapInputSection: {
    gap: 14,
  },
  inputBoxCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 6,
  },
  inputLabel: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
  },
  gapTextInput: {
    fontFamily: FONTS.semiBold,
    fontSize: 18,
    color: COLORS.navy,
    paddingVertical: 4,
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.goldSoft,
    borderRadius: 16,
    padding: 16,
  },
  hintMark: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
    color: COLORS.navy,
    paddingHorizontal: 4,
  },
  hintTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.navy,
    marginBottom: 2,
  },
  hintBody: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
  validationAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.goldSoft,
  },
  validationAlertText: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 13,
    color: COLORS.amberText,
  },
  submittedAnswerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
  },
  submittedAnswerCorrect: {
    backgroundColor: COLORS.emeraldSoft,
    borderColor: COLORS.emeraldBorder,
  },
  submittedAnswerWrong: {
    backgroundColor: COLORS.coralSoft,
    borderColor: COLORS.coralBorder,
  },
  submittedCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.white,
  },
  submittedSmallLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    marginBottom: 2,
  },
  submittedValueText: {
    fontFamily: FONTS.extraBold,
    fontSize: 16,
    color: COLORS.navy,
  },
  explanationFeedbackCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
  },
  feedbackHeading: {
    fontFamily: FONTS.bold,
    fontSize: 19,
  },
  correctAnswerLine: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.coral,
  },
  feedbackExplanationText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  unavailableBox: {
    padding: 24,
    gap: 14,
  },
  unavailableTitle: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.navy,
  },
  unavailableBody: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  pressed: {
    opacity: 0.86,
  },
});
