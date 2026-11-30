import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  PrimaryNavyButton,
  SubScreenHeader,
} from '../components/AppPrimitives.tsx';
import { useStudy } from '../context/StudyContext.tsx';
import { COLORS, FONTS } from '../theme/theme.ts';

interface LessonReaderScreenProps {
  licaoId: string;
  aoVoltar: () => void;
  aoIniciarPratica: (licaoId: string) => void;
}

export function LessonReaderScreen({
  licaoId,
  aoVoltar,
  aoIniciarPratica,
}: LessonReaderScreenProps) {
  const { arvore, registrarAberturaLicao } = useStudy();
  const ctx = arvore.licaoPorId[licaoId] ?? arvore.todasLicoes[0];
  const { modulo, capitulo, licao } = ctx;

  useEffect(() => {
    void registrarAberturaLicao(licao.id);
  }, [licao.id, registrarAberturaLicao]);

  return (
    <View style={styles.screen}>
      <SubScreenHeader
        etiquetaSuperior={`MÓDULO ${modulo.ordem} · CAPÍTULO ${capitulo.ordem}`}
        titulo={licao.titulo}
        aoVoltar={aoVoltar}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.objectiveCard}>
          <Text style={styles.objectiveMark}>!</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.objectiveOverline}>OBJETIVO</Text>
            <Text style={styles.objectiveText}>{licao.objetivo}</Text>
          </View>
        </View>

        <View style={styles.explainBlock}>
          <Text style={styles.sectionOverline}>ENTENDA</Text>
          <Text style={styles.explainTitle}>{licao.tituloExplicacao}</Text>
          <Text style={styles.explainBody}>{licao.conteudo}</Text>
        </View>

        {licao.tabelaReferencia.length > 0 && (
          <View style={styles.darkTableCard}>
            {licao.tabelaReferencia.map((linha, idx) => (
              <View
                key={`${linha.chave}-${idx}`}
                style={[
                  styles.darkTableRow,
                  idx < licao.tabelaReferencia.length - 1 && styles.darkTableDivider,
                ]}
              >
                <Text style={styles.darkTableKey}>{linha.chave}</Text>
                <Text style={styles.darkTableVal}>{linha.valor}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.quickRuleCard}>
          <Text style={styles.quickRuleOverline}>REGRA RÁPIDA</Text>
          <Text style={styles.quickRuleTitle}>{licao.regraRapida.titulo}</Text>
          <Text style={styles.quickRuleBody}>{licao.regraRapida.texto}</Text>
        </View>

        {licao.vocabulario.length > 0 && (
          <View style={styles.vocabSection}>
            <Text style={styles.sectionOverline}>VOCABULÁRIO</Text>
            <View style={styles.vocabGrid}>
              {licao.vocabulario.map((item) => (
                <View key={item.termo} style={styles.vocabChip}>
                  <Text style={styles.vocabTerm}>{item.termo}</Text>
                  <Text style={styles.vocabTranslation}>{item.traducao}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.examplesSection}>
          <Text style={styles.sectionOverline}>EXEMPLOS COM TRADUÇÃO</Text>
          {licao.exemplos.map((ex, idx) => {
            const indice = String(idx + 1).padStart(2, '0');
            return (
              <View key={`${ex.ingles}-${idx}`} style={styles.exampleRow}>
                <Text style={styles.exampleIndex}>{indice}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.exampleEn}>{ex.ingles}</Text>
                  <Text style={styles.examplePt}>{ex.traducao}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.bottomActions}>
          <PrimaryNavyButton
            rotulo="Praticar esta lição"
            aoPressionar={() => aoIniciarPratica(licao.id)}
            desabilitado={licao.exercicios.length === 0}
            iconeDireita="play"
          />

          <Pressable
            onPress={aoVoltar}
            accessibilityRole="button"
            style={({ pressed }) => [styles.backLinkBtn, pressed && styles.pressed]}
          >
            <Text style={styles.backLinkText}>Voltar às lições</Text>
          </Pressable>
        </View>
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
    gap: 22,
  },
  objectiveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.emeraldSoft,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.emerald,
  },
  objectiveMark: {
    fontFamily: FONTS.extraBold,
    fontSize: 26,
    color: COLORS.navy,
    paddingHorizontal: 4,
  },
  objectiveOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.navy,
    marginBottom: 3,
  },
  objectiveText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.emerald,
  },
  explainBlock: {
    gap: 8,
  },
  sectionOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.textSecondary,
  },
  explainTitle: {
    fontFamily: FONTS.bold,
    fontSize: 23,
    color: COLORS.navy,
  },
  explainBody: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 23,
    color: COLORS.textSecondary,
  },
  darkTableCard: {
    backgroundColor: COLORS.navy,
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 20,
  },
  darkTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    gap: 12,
  },
  darkTableDivider: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  darkTableKey: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.88)',
    flex: 1,
  },
  darkTableVal: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.gold,
    textAlign: 'right',
  },
  quickRuleCard: {
    backgroundColor: COLORS.goldSoft,
    borderRadius: 16,
    padding: 18,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.gold,
    gap: 4,
  },
  quickRuleOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.navy,
  },
  quickRuleTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.navy,
  },
  quickRuleBody: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  vocabSection: {
    gap: 10,
  },
  vocabGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vocabChip: {
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minWidth: '47%',
    flexGrow: 1,
  },
  vocabTerm: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.navy,
  },
  vocabTranslation: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  examplesSection: {
    gap: 4,
  },
  exampleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  exampleIndex: {
    fontFamily: FONTS.extraBold,
    fontSize: 12,
    color: COLORS.emerald,
    marginTop: 3,
  },
  exampleEn: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.navy,
    marginBottom: 3,
  },
  examplePt: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  bottomActions: {
    marginTop: 8,
    gap: 14,
  },
  backLinkBtn: {
    alignSelf: 'center',
    paddingVertical: 6,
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
