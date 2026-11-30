import { Feather } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { TopTabHeader } from '../components/AppPrimitives.tsx';
import { ICONES_PROTOTIPO } from '../components/PrototypeIcons.ts';
import { useStudy } from '../context/StudyContext.tsx';
import { buscarNoConteudo } from '../services/searchEngine.ts';
import { COLORS, FONTS } from '../theme/theme.ts';
import type { ResultadoBusca } from '../types/domain.ts';

interface SearchScreenProps {
  aoAbrirLicao: (licaoId: string) => void;
}

const SUGESTOES_RAPIDAS = ['to be', 'good evening', 'parents', 'how old', "doesn't", 'how much'];

function obterMetadadosTipo(tipo: ResultadoBusca['tipo']) {
  switch (tipo) {
    case 'REGRA_GRAMATICAL':
      return { rotulo: 'REGRA GRAMATICAL', imagem: ICONES_PROTOTIPO.buscaRegra };
    case 'VOCABULARIO':
      return { rotulo: 'VOCABULÁRIO', imagem: ICONES_PROTOTIPO.buscaVocabulario };
    case 'LICAO':
      return { rotulo: 'LIÇÃO', imagem: ICONES_PROTOTIPO.buscaLicao };
  }
}

export function SearchScreen({ aoAbrirLicao }: SearchScreenProps) {
  const { arvore } = useStudy();
  const [consulta, setConsulta] = useState<string>('to be');

  const consultaLimpa = consulta.trim();
  const resultados = useMemo(
    () => buscarNoConteudo(arvore, consulta),
    [arvore, consulta]
  );

  return (
    <View style={styles.screen}>
      <TopTabHeader titulo="Buscar no conteúdo" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.searchInputBox}>
          <Feather name="search" size={19} color={COLORS.textSecondary} />
          <TextInput
            value={consulta}
            onChangeText={setConsulta}
            placeholder="Buscar palavra, tradução ou regra..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {consulta.length > 0 && (
            <Pressable
              onPress={() => setConsulta('')}
              accessibilityRole="button"
              accessibilityLabel="Limpar busca"
              hitSlop={10}
            >
              <Feather name="x" size={18} color={COLORS.textSecondary} />
            </Pressable>
          )}
        </View>

        <View style={styles.suggestionsBlock}>
          <Text style={styles.suggestionsLabel}>SUGESTÕES</Text>
          <View style={styles.chipsRow}>
            {SUGESTOES_RAPIDAS.map((termo) => {
              const ativo = consultaLimpa.toLowerCase() === termo.toLowerCase();
              return (
                <Pressable
                  key={termo}
                  onPress={() => setConsulta(termo)}
                  style={[styles.chip, ativo && styles.chipActive]}
                >
                  <Text style={[styles.chipText, ativo && styles.chipTextActive]}>
                    {termo}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {consultaLimpa.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="search" size={28} color={COLORS.navy} />
            <Text style={styles.emptyTitle}>O que você procura?</Text>
            <Text style={styles.emptySubtitle}>
              Digite um termo em inglês, uma tradução em português ou o assunto da aula.
            </Text>
          </View>
        ) : resultados.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="inbox" size={28} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>Nada encontrado</Text>
            <Text style={styles.emptySubtitle}>
              Não encontramos resultados para "{consultaLimpa}" nas lições.
            </Text>
            <Pressable
              onPress={() => setConsulta('')}
              style={({ pressed }) => [styles.clearSearchBtn, pressed && styles.pressed]}
            >
              <Text style={styles.clearSearchBtnText}>Nova busca</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.resultsContainer}>
            <View style={styles.resultsHeaderRow}>
              <View>
                <Text style={styles.resultsOverline}>RESULTADOS</Text>
                <Text style={styles.resultsQueryTitle}>"{consultaLimpa}"</Text>
              </View>
              <Text style={styles.resultsCount}>
                {resultados.length}{' '}
                {resultados.length === 1 ? 'encontrado' : 'encontrados'}
              </Text>
            </View>

            <View style={styles.cardsStack}>
              {resultados.map((item) => {
                const meta = obterMetadadosTipo(item.tipo);
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => aoAbrirLicao(item.licaoId)}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.resultCard, pressed && styles.pressed]}
                  >
                    <Image
                      source={meta.imagem}
                      style={{ width: 32, height: 32 }}
                      resizeMode="contain"
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.resultTypeBadge}>{meta.rotulo}</Text>
                      <Text style={styles.resultTitle}>{item.titulo}</Text>
                      <Text style={styles.resultContext}>{item.contextoHierarquico}</Text>
                      <Text style={styles.resultSnippet} numberOfLines={2}>
                        {item.trecho}
                      </Text>
                    </View>
                    <Feather name="chevron-right" size={18} color={COLORS.textMuted} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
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
  searchInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: COLORS.navy,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.navy,
    paddingVertical: 2,
  },
  suggestionsBlock: {
    gap: 8,
  },
  suggestionsLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: COLORS.textMuted,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: COLORS.white,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy,
  },
  chipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  resultsContainer: {
    gap: 14,
  },
  resultsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  resultsOverline: {
    fontFamily: FONTS.extraBold,
    fontSize: 11,
    letterSpacing: 0.9,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  resultsQueryTitle: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.navy,
  },
  resultsCount: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  cardsStack: {
    gap: 12,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resultIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultTypeBadge: {
    fontFamily: FONTS.extraBold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: COLORS.emerald,
    marginBottom: 3,
  },
  resultTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.navy,
    marginBottom: 2,
  },
  resultContext: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 5,
  },
  resultSnippet: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    marginTop: 8,
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.navy,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  clearSearchBtn: {
    marginTop: 6,
    backgroundColor: COLORS.navy,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  clearSearchBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.white,
  },
  pressed: {
    opacity: 0.85,
  },
});
