import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  PersistenceErrorBanner,
  PrimaryNavyButton,
} from '../components/AppPrimitives.tsx';
import { ICONES_PROTOTIPO } from '../components/PrototypeIcons.ts';
import { useStudy } from '../context/StudyContext.tsx';
import { calcularPercentualAcertos } from '../services/exerciseEngine.ts';
import { COLORS, FONTS } from '../theme/theme.ts';
import type { ContextoExecucao } from '../types/domain.ts';

interface ResultScreenProps {
  contexto: ContextoExecucao;
  acertos: number;
  totalQuestoes: number;
  persistidoComSucesso: boolean;
  aoRevisarConteudo: () => void;
  aoTentarNovamente: () => void;
  aoVoltarListagem: () => void;
}

export function ResultScreen({
  contexto,
  acertos,
  totalQuestoes,
  persistidoComSucesso,
  aoRevisarConteudo,
  aoTentarNovamente,
  aoVoltarListagem,
}: ResultScreenProps) {
  const { erroPersistencia } = useStudy();
  const percentual = calcularPercentualAcertos(acertos, totalQuestoes) ?? 0;
  const ehPraticaLicao = contexto === 'PRATICA_LICAO';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroHeader}>
        <View style={styles.goldCircle}>
          <Feather name="check" size={30} color={COLORS.navy} />
        </View>
        <Text style={styles.heroOverline}>
          {ehPraticaLicao ? 'PRÁTICA CONCLUÍDA' : 'REVISÃO CONCLUÍDA'}
        </Text>
        <Text style={styles.heroTitle}>Bom trabalho!</Text>
        <Text style={styles.heroSubtitle}>
          Você terminou esta rodada de exercícios.
        </Text>
      </View>

      <View style={styles.mainBody}>
        <View style={styles.scoreCard}>
          <View style={styles.percentColumn}>
            <Text style={styles.percentValue}>{percentual}%</Text>
            <Text style={styles.percentSub}>de acertos</Text>
          </View>

          <View style={styles.verticalDivider} />

          <View style={{ flex: 1 }}>
            <Text style={styles.scoreOverline}>SEU RESULTADO</Text>
            <Text style={styles.scoreFraction}>
              {acertos} de {totalQuestoes}
            </Text>
            <Text style={styles.scoreSub}>respostas certas</Text>
          </View>
        </View>

        <PersistenceErrorBanner mensagem={erroPersistencia} />

        {persistidoComSucesso && (
          <View style={styles.statusNoticeCard}>
            <Feather name="check" size={18} color={COLORS.emerald} />
            <View style={{ flex: 1 }}>
              <Text style={styles.statusNoticeTitle}>
                {ehPraticaLicao ? 'Lição concluída' : 'Revisão salva'}
              </Text>
              <Text style={styles.statusNoticeSub}>
                {ehPraticaLicao
                  ? 'Seu progresso foi salvo no aparelho.'
                  : 'A revisão treina o capítulo sem mudar o status das lições.'}
              </Text>
            </View>
          </View>
        )}

        <PrimaryNavyButton
          rotulo="Voltar ao conteúdo"
          aoPressionar={aoRevisarConteudo}
          iconeDireita="book"
        />

        <Pressable
          onPress={aoTentarNovamente}
          accessibilityRole="button"
          style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
        >
          <Image
            source={ICONES_PROTOTIPO.acaoRetorno}
            style={{ width: 16, height: 16 }}
            resizeMode="contain"
          />
          <Text style={styles.retryButtonText}>Fazer de novo</Text>
        </Pressable>

        <Pressable
          onPress={aoVoltarListagem}
          accessibilityRole="button"
          style={({ pressed }) => [styles.backLink, pressed && styles.pressed]}
        >
          <Text style={styles.backLinkText}>Ver lições do módulo</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 36,
  },
  heroHeader: {
    backgroundColor: COLORS.navy,
    paddingTop: 38,
    paddingBottom: 66,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  goldCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  heroOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 1.1,
    color: COLORS.gold,
    marginBottom: 8,
  },
  heroTitle: {
    fontFamily: FONTS.bold,
    fontSize: 27,
    color: COLORS.white,
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    maxWidth: 280,
  },
  mainBody: {
    paddingHorizontal: 20,
    marginTop: -38,
    gap: 14,
  },
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    paddingVertical: 24,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#12152E',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  percentColumn: {
    alignItems: 'center',
    minWidth: 76,
  },
  percentValue: {
    fontFamily: FONTS.extraBold,
    fontSize: 23,
    color: COLORS.navy,
  },
  percentSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  verticalDivider: {
    width: 1,
    height: 52,
    backgroundColor: COLORS.border,
  },
  scoreOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  scoreFraction: {
    fontFamily: FONTS.extraBold,
    fontSize: 25,
    color: COLORS.navy,
  },
  scoreSub: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusNoticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.emeraldSoft,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.emeraldBorder,
  },
  statusNoticeTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.emerald,
    marginBottom: 2,
  },
  statusNoticeSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.emerald,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  retryButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.navy,
  },
  backLink: {
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  backLinkText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.navy,
  },
  pressed: {
    opacity: 0.85,
  },
});
