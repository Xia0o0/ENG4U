import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  HorizontalProgressBar,
  SubScreenHeader,
} from '../components/AppPrimitives.tsx';
import { ICONES_PROTOTIPO } from '../components/PrototypeIcons.ts';
import { useStudy } from '../context/StudyContext.tsx';
import { obterStatusLicao } from '../services/exerciseEngine.ts';
import { COLORS, FONTS } from '../theme/theme.ts';

interface ModuleDetailScreenProps {
  moduloId: string;
  aoVoltar: () => void;
  aoAbrirLicao: (licaoId: string) => void;
  aoRevisarCapitulo: (capituloId: string) => void;
}

export function ModuleDetailScreen({
  moduloId,
  aoVoltar,
  aoAbrirLicao,
  aoRevisarCapitulo,
}: ModuleDetailScreenProps) {
  const { arvore, estado, resumo } = useStudy();
  const modulo = arvore.moduloPorId[moduloId] ?? arvore.modulos[0];
  const indicadorModulo = resumo.porModulo[modulo.id];

  let contadorSequencialNoModulo = 0;

  return (
    <View style={styles.screen}>
      <SubScreenHeader
        etiquetaSuperior={`MÓDULO ${modulo.ordem}`}
        titulo={modulo.titulo}
        aoVoltar={aoVoltar}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summaryBox}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              {indicadorModulo?.licoesConcluidas ?? 0} de{' '}
              {indicadorModulo?.totalLicoes ?? 0} concluídas
            </Text>
            <Text style={styles.summaryPercent}>
              {indicadorModulo?.percentualConclusao ?? 0}%
            </Text>
          </View>
          <HorizontalProgressBar
            percentual={indicadorModulo?.percentualConclusao ?? 0}
            altura={7}
          />
        </View>

        {modulo.capitulos.map((capitulo) => {
          const concluidasNoCap = capitulo.licoes.filter(
            (l) => obterStatusLicao(estado, l.id) === 'CONCLUIDA'
          ).length;
          const numeroCap = String(capitulo.ordem).padStart(2, '0');

          return (
            <View key={capitulo.id} style={styles.chapterSection}>
              <View style={styles.chapterHeaderRow}>
                <View style={styles.chapterNumberBox}>
                  <Text style={styles.chapterNumberText}>{numeroCap}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.chapterOverline}>CAPÍTULO {capitulo.ordem}</Text>
                  <Text style={styles.chapterTitle}>{capitulo.titulo}</Text>
                </View>
                <View style={styles.chapterCountPill}>
                  <Text style={styles.chapterCountText}>
                    {concluidasNoCap}/{capitulo.licoes.length}
                  </Text>
                </View>
              </View>

              <View style={styles.lessonCardsWrap}>
                {capitulo.licoes.map((licao) => {
                  contadorSequencialNoModulo += 1;
                  const status = obterStatusLicao(estado, licao.id);
                  const numeroLicao = String(contadorSequencialNoModulo).padStart(2, '0');
                  const emAndamento = status === 'EM_ANDAMENTO';
                  const concluida = status === 'CONCLUIDA';

                  return (
                    <Pressable
                      key={licao.id}
                      onPress={() => aoAbrirLicao(licao.id)}
                      accessibilityRole="button"
                      style={({ pressed }) => [
                        styles.lessonCard,
                        emAndamento && styles.lessonCardInProgress,
                        pressed && styles.pressed,
                      ]}
                    >
                      <View
                        style={[
                          styles.lessonBadge,
                          concluida && styles.lessonBadgeDone,
                          emAndamento && styles.lessonBadgeInProgress,
                        ]}
                      >
                        {concluida ? (
                          <Feather name="check" size={18} color={COLORS.emerald} />
                        ) : (
                          <Text
                            style={[
                              styles.lessonBadgeText,
                              emAndamento && { color: COLORS.navy },
                            ]}
                          >
                            {numeroLicao}
                          </Text>
                        )}
                      </View>

                      <View style={{ flex: 1 }}>
                        <Text style={styles.lessonTitle}>{licao.titulo}</Text>
                        <Text style={styles.lessonSub}>{licao.subtitulo}</Text>
                        <Text
                          style={[
                            styles.lessonStatusLabel,
                            concluida && { color: COLORS.emerald },
                            emAndamento && { color: COLORS.amberText },
                          ]}
                        >
                          {concluida
                            ? 'Concluída'
                            : emAndamento
                              ? 'Em andamento'
                              : 'Não iniciada'}
                        </Text>
                      </View>

                      <Feather name="chevron-right" size={18} color={COLORS.textMuted} />
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={() => aoRevisarCapitulo(capitulo.id)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.reviewChapterBtn, pressed && styles.pressed]}
              >
                <Image
                  source={ICONES_PROTOTIPO.acaoRetorno}
                  style={{ width: 15, height: 15 }}
                  resizeMode="contain"
                />
                <Text style={styles.reviewChapterBtnText}>Revisar este capítulo</Text>
              </Pressable>
            </View>
          );
        })}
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
    gap: 24,
  },
  summaryBox: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  summaryPercent: {
    fontFamily: FONTS.extraBold,
    fontSize: 14,
    color: COLORS.navy,
  },
  chapterSection: {
    gap: 12,
  },
  chapterHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chapterNumberBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumberText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.white,
  },
  chapterOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
  },
  chapterTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.navy,
  },
  chapterCountPill: {
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  chapterCountText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.emerald,
  },
  lessonCardsWrap: {
    gap: 10,
  },
  lessonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lessonCardInProgress: {
    backgroundColor: COLORS.goldSoft,
    borderColor: COLORS.goldBorder,
  },
  lessonBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lessonBadgeDone: {
    backgroundColor: COLORS.emeraldSoft,
  },
  lessonBadgeInProgress: {
    backgroundColor: COLORS.amberBadge,
  },
  lessonBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  lessonTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.navy,
    marginBottom: 2,
  },
  lessonSub: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  lessonStatusLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  reviewChapterBtn: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  reviewChapterBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.navy,
  },
  pressed: {
    opacity: 0.86,
  },
});
