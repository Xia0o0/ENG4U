import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  HorizontalProgressBar,
  TopTabHeader,
} from '../components/AppPrimitives.tsx';
import { ICONES_PROTOTIPO } from '../components/PrototypeIcons.ts';
import { useStudy } from '../context/StudyContext.tsx';
import { COLORS, FONTS } from '../theme/theme.ts';
import type { TemaModulo } from '../types/domain.ts';

interface ModulesScreenProps {
  aoSelecionarModulo: (moduloId: string) => void;
  aoAtalhoBusca: () => void;
}

function obterCoresModulo(tema: TemaModulo) {
  switch (tema) {
    case 'amber':
      return {
        fundo: COLORS.goldSoft,
        textoNumero: COLORS.navy,
        ilustracao: ICONES_PROTOTIPO.moduloEstrela,
        deslocamentoDireita: -6,
      };
    case 'green':
      return {
        fundo: COLORS.emeraldSoft,
        textoNumero: COLORS.emerald,
        ilustracao: ICONES_PROTOTIPO.moduloRelogio,
        deslocamentoDireita: -14,
      };
    case 'coral':
      return {
        fundo: COLORS.coralSoft,
        textoNumero: COLORS.coral,
        ilustracao: ICONES_PROTOTIPO.moduloLivro,
        deslocamentoDireita: -10,
      };
  }
}

export function ModulesScreen({
  aoSelecionarModulo,
  aoAtalhoBusca,
}: ModulesScreenProps) {
  const { arvore, resumo } = useStudy();

  return (
    <View style={styles.screen}>
      <TopTabHeader titulo="Módulos" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={aoAtalhoBusca}
          accessibilityRole="button"
          style={({ pressed }) => [styles.searchTrigger, pressed && styles.pressed]}
        >
          <Feather name="search" size={18} color={COLORS.textMuted} />
          <Text style={styles.searchTriggerPlaceholder}>
            Buscar lições ou vocabulário
          </Text>
        </Pressable>

        <View style={styles.introSection}>
          <Text style={styles.overline}>CONTEÚDO DO CURSO</Text>
          <Text style={styles.heading}>Escolha um módulo</Text>
          <Text style={styles.subheading}>
            Estude no seu ritmo e acompanhe cada etapa.
          </Text>
        </View>

        <View style={styles.moduleList}>
          {arvore.modulos.map((modulo) => {
            const indicador = resumo.porModulo[modulo.id];
            const paleta = obterCoresModulo(modulo.temaCor);
            const numeroFormatado = String(modulo.ordem).padStart(2, '0');

            return (
              <Pressable
                key={modulo.id}
                onPress={() => aoSelecionarModulo(modulo.id)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.moduleCard, pressed && styles.pressed]}
              >
                <View style={[styles.moduleSideBanner, { backgroundColor: paleta.fundo }]}>
                  <Text style={[styles.moduleNumber, { color: paleta.textoNumero }]}>
                    {numeroFormatado}
                  </Text>
                  <Image
                    source={paleta.ilustracao}
                    style={[
                      styles.bannerIllustration,
                      { right: paleta.deslocamentoDireita },
                    ]}
                    resizeMode="contain"
                  />
                </View>

                <View style={styles.moduleBody}>
                  <View style={styles.moduleMetaRow}>
                    <Text style={styles.moduleLabel}>MÓDULO {modulo.ordem}</Text>
                    <Text style={styles.moduleCounter}>
                      {indicador?.licoesConcluidas ?? 0}/{indicador?.totalLicoes ?? 0} lições
                    </Text>
                  </View>

                  <Text style={styles.moduleTitle}>{modulo.titulo}</Text>
                  <Text style={styles.moduleDescription}>{modulo.descricao}</Text>

                  <HorizontalProgressBar
                    percentual={indicador?.percentualConclusao ?? 0}
                    altura={6}
                    style={{ marginVertical: 12 }}
                  />

                  <View style={styles.openModuleRow}>
                    <Text style={styles.openModuleText}>Abrir módulo</Text>
                    <Feather name="chevron-right" size={16} color={COLORS.navy} />
                  </View>
                </View>
              </Pressable>
            );
          })}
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
    paddingBottom: 28,
    gap: 18,
  },
  searchTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchTriggerPlaceholder: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  introSection: {
    gap: 4,
  },
  overline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.textSecondary,
  },
  heading: {
    fontFamily: FONTS.bold,
    fontSize: 23,
    color: COLORS.navy,
  },
  subheading: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  moduleList: {
    gap: 16,
  },
  moduleCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  moduleSideBanner: {
    width: 106,
    padding: 16,
    justifyContent: 'flex-start',
    overflow: 'hidden',
    position: 'relative',
  },
  moduleNumber: {
    fontFamily: FONTS.extraBold,
    fontSize: 21,
    zIndex: 1,
  },
  bannerIllustration: {
    position: 'absolute',
    bottom: -6,
    width: 92,
    height: 92,
    opacity: 0.48,
  },
  moduleBody: {
    flex: 1,
    padding: 16,
  },
  moduleMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  moduleLabel: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
  },
  moduleCounter: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  moduleTitle: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.navy,
    marginBottom: 4,
  },
  moduleDescription: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
  openModuleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  openModuleText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.navy,
  },
  pressed: {
    opacity: 0.86,
  },
});
