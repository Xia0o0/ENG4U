import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  PrimaryNavyButton,
  SubScreenHeader,
} from '../components/AppPrimitives.tsx';
import { ICONES_PROTOTIPO } from '../components/PrototypeIcons.ts';
import { useStudy } from '../context/StudyContext.tsx';
import { COLORS, FONTS } from '../theme/theme.ts';

interface ChapterReviewSelectScreenProps {
  capituloPreSelecionadoId?: string;
  aoVoltar: () => void;
  aoIniciarRevisaoCapitulo: (capituloId: string) => void;
}

export function ChapterReviewSelectScreen({
  capituloPreSelecionadoId,
  aoVoltar,
  aoIniciarRevisaoCapitulo,
}: ChapterReviewSelectScreenProps) {
  const { arvore, resumo } = useStudy();

  const idInicial =
    capituloPreSelecionadoId && arvore.capituloPorId[capituloPreSelecionadoId]
      ? capituloPreSelecionadoId
      : arvore.todosCapitulos[0]?.capitulo.id ?? 'cap-01';

  const [capituloSelecionadoId, setCapituloSelecionadoId] =
    useState<string>(idInicial);

  const mapaIndicadoresCap = new Map(
    resumo.porCapitulo.map((item) => [item.capituloId, item])
  );

  let indiceGlobalCap = 0;

  return (
    <View style={styles.screen}>
      <SubScreenHeader
        etiquetaSuperior="REVISÃO"
        titulo="Revisar capítulo"
        aoVoltar={aoVoltar}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroBanner}>
          <Image
            source={ICONES_PROTOTIPO.atalhoRevisar}
            style={{ width: 42, height: 42 }}
            resizeMode="contain"
          />
          <Text style={styles.heroTitle}>Pratique o que aprendeu</Text>
          <Text style={styles.heroSub}>
            Escolha um capítulo para responder perguntas sorteadas sobre as lições.
          </Text>
        </View>

        {arvore.modulos.map((modulo) => (
          <View key={modulo.id} style={styles.moduleBlock}>
            <Text style={styles.moduleOverline}>MÓDULO {modulo.ordem}</Text>
            <Text style={styles.moduleHeading}>{modulo.titulo}</Text>

            <View style={styles.chapterCardsStack}>
              {modulo.capitulos.map((cap) => {
                indiceGlobalCap += 1;
                const selecionado = capituloSelecionadoId === cap.id;
                const ind = mapaIndicadoresCap.get(cap.id);
                const concluidas = ind?.licoesConcluidas ?? 0;
                const emAndamento = ind?.licoesEmAndamento ?? 0;
                const numeroFormatado = String(indiceGlobalCap).padStart(2, '0');

                const textoStatus =
                  concluidas > 0
                    ? `${concluidas} ${concluidas === 1 ? 'lição concluída' : 'lições concluídas'}`
                    : emAndamento > 0
                      ? `${emAndamento} ${emAndamento === 1 ? 'lição em andamento' : 'lições em andamento'}`
                      : `${cap.licoes.length} lições`;

                return (
                  <Pressable
                    key={cap.id}
                    onPress={() => setCapituloSelecionadoId(cap.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selecionado }}
                    style={({ pressed }) => [
                      styles.chapterCard,
                      selecionado && styles.chapterCardSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.chapterBadge,
                        selecionado && styles.chapterBadgeSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chapterBadgeText,
                          selecionado && styles.chapterBadgeTextSelected,
                        ]}
                      >
                        {numeroFormatado}
                      </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.chapterTitle}>{cap.titulo}</Text>
                      <Text style={styles.chapterTopics}>{cap.resumoTopicos}</Text>
                      <Text style={styles.chapterProgressLabel}>{textoStatus}</Text>
                    </View>

                    <View
                      style={[
                        styles.checkCircle,
                        selecionado && styles.checkCircleSelected,
                      ]}
                    >
                      {selecionado && (
                        <Feather name="check" size={14} color={COLORS.white} />
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

        <View style={styles.previewInfoCard}>
          <Text style={styles.previewExclamation}>!</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.previewTitle}>Como funciona</Text>
            <Text style={styles.previewBody}>
              São 3 questões misturando múltipla escolha e lacunas sobre o capítulo marcado.
            </Text>
          </View>
        </View>

        <PrimaryNavyButton
          rotulo="Começar revisão"
          aoPressionar={() => aoIniciarRevisaoCapitulo(capituloSelecionadoId)}
          iconeDireita="play"
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 36,
    gap: 20,
  },
  heroBanner: {
    backgroundColor: COLORS.goldSoft,
    borderRadius: 20,
    paddingVertical: 26,
    paddingHorizontal: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.goldBorder,
    gap: 8,
  },
  heroTitle: {
    fontFamily: FONTS.bold,
    fontSize: 21,
    color: COLORS.navy,
    textAlign: 'center',
    marginTop: 4,
  },
  heroSub: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  moduleBlock: {
    gap: 8,
  },
  moduleOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.textSecondary,
  },
  moduleHeading: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.navy,
    marginBottom: 4,
  },
  chapterCardsStack: {
    gap: 10,
  },
  chapterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chapterCardSelected: {
    backgroundColor: COLORS.emeraldSoft,
    borderColor: COLORS.emerald,
    borderWidth: 1.5,
  },
  chapterBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterBadgeSelected: {
    backgroundColor: COLORS.emerald,
  },
  chapterBadgeText: {
    fontFamily: FONTS.extraBold,
    fontSize: 13,
    color: COLORS.navy,
  },
  chapterBadgeTextSelected: {
    color: COLORS.white,
  },
  chapterTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.navy,
    marginBottom: 2,
  },
  chapterTopics: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  chapterProgressLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.emerald,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  checkCircleSelected: {
    backgroundColor: COLORS.emerald,
    borderColor: COLORS.emerald,
  },
  previewInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 16,
    padding: 16,
  },
  previewExclamation: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
    color: COLORS.navy,
    paddingHorizontal: 4,
  },
  previewTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.navy,
    marginBottom: 2,
  },
  previewBody: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  pressed: {
    opacity: 0.86,
  },
});
