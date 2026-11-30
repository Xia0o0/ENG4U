import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  CircularProgressRing,
  HorizontalProgressBar,
  PersistenceErrorBanner,
  TopTabHeader,
} from '../components/AppPrimitives.tsx';
import { useStudy } from '../context/StudyContext.tsx';
import { COLORS, FONTS } from '../theme/theme.ts';

interface ProgressScreenProps {
  aoAbrirModulo: (moduloId: string) => void;
}

export function ProgressScreen({ aoAbrirModulo }: ProgressScreenProps) {
  const {
    resumo,
    erroPersistencia,
    carregarDadosDemonstracao,
    limparProgressoLocal,
  } = useStudy();

  return (
    <View style={styles.screen}>
      <TopTabHeader titulo="Meu progresso" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <PersistenceErrorBanner mensagem={erroPersistencia} />

        <View style={styles.overviewHeroCard}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.overviewOverline}>VISÃO GERAL</Text>
            <Text style={styles.overviewCount}>
              {resumo.licoesConcluidas} de {resumo.totalLicoes} lições
            </Text>
            <Text style={styles.overviewSub}>
              {resumo.percentualConclusao}% das lições concluídas
            </Text>
          </View>
          <CircularProgressRing percentual={resumo.percentualConclusao} tamanho={72} />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Feather name="check" size={19} color={COLORS.emerald} />
            <Text style={styles.statNumber}>{resumo.licoesConcluidas}</Text>
            <Text style={styles.statLabel}>concluídas</Text>
          </View>

          <View style={styles.statCard}>
            <Feather name="clock" size={19} color={COLORS.emerald} />
            <Text style={styles.statNumber}>{resumo.licoesEmAndamento}</Text>
            <Text style={styles.statLabel}>em andamento</Text>
          </View>

          <View style={styles.statCard}>
            <Feather name="bar-chart-2" size={19} color={COLORS.emerald} />
            <Text style={styles.statNumber}>
              {resumo.mediaAcertosPercentual !== null
                ? `${resumo.mediaAcertosPercentual}%`
                : '0'}
            </Text>
            <Text style={styles.statLabel}>
              {resumo.mediaAcertosPercentual !== null
                ? 'média de acertos'
                : 'sem prática'}
            </Text>
          </View>
        </View>

        <View style={styles.chapterSectionHeader}>
          <View>
            <Text style={styles.sectionOverline}>DESEMPENHO</Text>
            <Text style={styles.sectionTitle}>Por capítulo</Text>
          </View>
          <Text style={styles.sectionRightNote}>Lições · Acertos</Text>
        </View>

        <View style={styles.chaptersTableCard}>
          {resumo.porCapitulo.map((cap, idx) => {
            const percentualConclusaoCap =
              cap.totalLicoes > 0
                ? Math.round((cap.licoesConcluidas / cap.totalLicoes) * 100)
                : 0;

            return (
              <Pressable
                key={cap.capituloId}
                onPress={() => aoAbrirModulo(cap.moduloId)}
                style={({ pressed }) => [
                  styles.chapterRow,
                  idx < resumo.porCapitulo.length - 1 && styles.chapterRowBorder,
                  pressed && styles.pressed,
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.chapterRowTitle}>{cap.titulo}</Text>
                  <Text style={styles.chapterRowSub}>
                    {cap.licoesConcluidas} de {cap.totalLicoes} lições
                  </Text>
                </View>

                <View style={styles.chapterRightStats}>
                  <Text style={styles.chapterAccuracyText}>
                    {cap.percentualAcertos !== null
                      ? `${cap.percentualAcertos}% acertos`
                      : 'Sem resultado'}
                  </Text>
                  <HorizontalProgressBar
                    percentual={percentualConclusaoCap}
                    altura={5}
                    style={{ width: 92 }}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.devToolsCard}>
          <Text style={styles.devToolsTitle}>Dados salvos no aparelho</Text>
          <Text style={styles.devToolsSub}>
            Você pode preencher um exemplo para teste ou limpar seu histórico.
          </Text>
          <View style={styles.devToolsButtonsRow}>
            <Pressable
              onPress={() => void carregarDadosDemonstracao()}
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondarySmallBtn, pressed && styles.pressed]}
            >
              <Text style={styles.secondarySmallBtnText}>
                Preencher exemplo
              </Text>
            </Pressable>

            <Pressable
              onPress={() => void limparProgressoLocal()}
              accessibilityRole="button"
              style={({ pressed }) => [styles.dangerSmallBtn, pressed && styles.pressed]}
            >
              <Text style={styles.dangerSmallBtnText}>Zerar dados</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
    gap: 18,
  },
  overviewHeroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: COLORS.navy,
    borderRadius: 22,
    padding: 22,
  },
  overviewOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.gold,
  },
  overviewCount: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.white,
  },
  overviewSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statNumber: {
    fontFamily: FONTS.extraBold,
    fontSize: 18,
    color: COLORS.navy,
  },
  statLabel: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  chapterSectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.navy,
  },
  sectionRightNote: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 3,
  },
  chaptersTableCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  chapterRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  chapterRowTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.navy,
    marginBottom: 3,
  },
  chapterRowSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  chapterRightStats: {
    alignItems: 'flex-end',
    gap: 7,
  },
  chapterAccuracyText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  devToolsCard: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 16,
    padding: 16,
    gap: 8,
    marginTop: 4,
  },
  devToolsTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.navy,
  },
  devToolsSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },
  devToolsButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  secondarySmallBtn: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondarySmallBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.navy,
  },
  dangerSmallBtn: {
    backgroundColor: COLORS.coralSoft,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.coralBorder,
  },
  dangerSmallBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.coral,
  },
  pressed: {
    opacity: 0.85,
  },
});
