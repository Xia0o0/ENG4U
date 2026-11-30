import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  HorizontalProgressBar,
  KeyLogoSvg,
  PersistenceErrorBanner,
  PrimaryNavyButton,
} from '../components/AppPrimitives.tsx';
import { ICONES_PROTOTIPO } from '../components/PrototypeIcons.ts';
import { useStudy } from '../context/StudyContext.tsx';
import { obterStatusLicao } from '../services/exerciseEngine.ts';
import { COLORS, FONTS } from '../theme/theme.ts';

interface HomeScreenProps {
  aoAbrirLicao: (licaoId: string) => void;
  aoIrParaModulos: () => void;
  aoAbrirRevisao: (capituloId?: string) => void;
}

export function HomeScreen({
  aoAbrirLicao,
  aoIrParaModulos,
  aoAbrirRevisao,
}: HomeScreenProps) {
  const { arvore, estado, resumo, erroPersistencia } = useStudy();

  const ctxDestaque =
    arvore.licaoPorId[resumo.licaoParaContinuarId] ?? arvore.todasLicoes[0];
  const statusDestaque = obterStatusLicao(estado, ctxDestaque.licao.id);

  const rotuloStatusDestaque =
    statusDestaque === 'EM_ANDAMENTO'
      ? 'EM ANDAMENTO'
      : statusDestaque === 'CONCLUIDA'
        ? 'CONCLUÍDA'
        : 'PRÓXIMA LIÇÃO';

  const iniciaisDestaque = ctxDestaque.licao.titulo
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const fraseAvanco =
    resumo.licoesConcluidas === 0
      ? 'Comece pela primeira lição do Módulo 1.'
      : resumo.licoesConcluidas === resumo.totalLicoes
        ? 'Você completou todas as lições.'
        : `Você está no Módulo ${ctxDestaque.modulo.ordem}.`;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroHeader}>
        <View style={styles.decorativeRing} />
        <View style={styles.brandRow}>
          <KeyLogoSvg cor={COLORS.white} altura={64} />
          <View>
            <Text style={styles.brandTitle}>Abrindo</Text>
            <Text style={styles.brandTitle}>Portas</Text>
          </View>
        </View>
        <Text style={styles.heroSubtitle}>
          Seu inglês continua fora da sala de aula.
        </Text>
      </View>

      <View style={styles.mainBody}>
        <View style={styles.progressCard}>
          <View style={styles.progressHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionLabel}>SEU PROGRESSO</Text>
              <Text style={styles.progressCountText}>
                {resumo.licoesConcluidas} de {resumo.totalLicoes} lições
              </Text>
            </View>
            <View style={styles.percentBadge}>
              <Text style={styles.percentBadgeText}>{resumo.percentualConclusao}%</Text>
            </View>
          </View>
          <HorizontalProgressBar
            percentual={resumo.percentualConclusao}
            altura={7}
            style={{ marginVertical: 14 }}
          />
          <Text style={styles.progressHelperText}>{fraseAvanco}</Text>
        </View>

        <PersistenceErrorBanner mensagem={erroPersistencia} />

        <Pressable
          onPress={() => aoAbrirLicao(ctxDestaque.licao.id)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.currentLessonCard, pressed && styles.pressed]}
        >
          <View style={styles.monogramBox}>
            <Text style={styles.monogramText}>{iniciaisDestaque}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.lessonStatusOverline,
                statusDestaque === 'CONCLUIDA' && { color: COLORS.emerald },
              ]}
            >
              {rotuloStatusDestaque}
            </Text>
            <Text style={styles.currentLessonTitle}>{ctxDestaque.licao.titulo}</Text>
            <Text style={styles.currentLessonMeta}>
              Módulo {ctxDestaque.modulo.ordem} · {ctxDestaque.capitulo.titulo}
            </Text>
          </View>
        </Pressable>

        <PrimaryNavyButton
          rotulo={
            resumo.licoesConcluidas === 0 && resumo.licoesEmAndamento === 0
              ? 'Começar a estudar'
              : 'Continuar estudando'
          }
          aoPressionar={() => aoAbrirLicao(ctxDestaque.licao.id)}
          iconeDireita="play"
        />

        <View style={styles.shortcutsRow}>
          <Pressable
            onPress={aoIrParaModulos}
            accessibilityRole="button"
            style={({ pressed }) => [styles.shortcutCard, pressed && styles.pressed]}
          >
            <Image
              source={ICONES_PROTOTIPO.atalhoModulos}
              style={styles.shortcutIconImg}
              resizeMode="contain"
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.shortcutTitle}>Ver módulos</Text>
              <Text style={styles.shortcutSub}>{resumo.totalLicoes} lições</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => aoAbrirRevisao(ctxDestaque.capitulo.id)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.shortcutCard, pressed && styles.pressed]}
          >
            <Image
              source={ICONES_PROTOTIPO.atalhoRevisar}
              style={styles.shortcutIconImg}
              resizeMode="contain"
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.shortcutTitle}>Revisar</Text>
              <Text style={styles.shortcutSub}>Por capítulo</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  heroHeader: {
    backgroundColor: COLORS.navy,
    paddingTop: 28,
    paddingBottom: 58,
    paddingHorizontal: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  decorativeRing: {
    position: 'absolute',
    right: -46,
    bottom: -56,
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 22,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 14,
  },
  brandTitle: {
    fontFamily: FONTS.bold,
    fontSize: 31,
    lineHeight: 37,
    color: COLORS.white,
  },
  heroSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.84)',
    maxWidth: 300,
  },
  mainBody: {
    paddingHorizontal: 20,
    marginTop: -34,
    gap: 16,
  },
  progressCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#12152E',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  progressCountText: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.navy,
  },
  percentBadge: {
    backgroundColor: COLORS.goldSoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
  },
  percentBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.navy,
  },
  progressHelperText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  currentLessonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  monogramBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.navy,
  },
  lessonStatusOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: COLORS.amberText,
    marginBottom: 3,
  },
  currentLessonTitle: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.navy,
    marginBottom: 3,
  },
  currentLessonMeta: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  shortcutsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  shortcutCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  shortcutIconImg: {
    width: 32,
    height: 32,
  },
  shortcutTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.navy,
  },
  shortcutSub: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  pressed: {
    opacity: 0.86,
  },
});
