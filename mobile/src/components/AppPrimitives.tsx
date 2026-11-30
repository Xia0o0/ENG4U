import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { COLORS, FONTS } from '../theme/theme.ts';

export type AbaPrincipal = 'INICIO' | 'MODULOS' | 'BUSCAR' | 'PROGRESSO';

const CAMINHO_CHAVE_LOGO =
  'M53 154.6A79 79 0 1 1 105 154.6V267H143.5V320H105V347A26 26 0 0 1 53 347V154.6ZM79 51.5A28.5 28.5 0 1 0 79 108.5A28.5 28.5 0 1 0 79 51.5Z';

export function KeyLogoSvg({
  cor = COLORS.white,
  altura = 58,
}: {
  cor?: string;
  altura?: number;
}) {
  const largura = Math.round((altura * 160) / 374);

  if (Platform.OS === 'web') {
    return React.createElement(
      'svg',
      {
        width: largura,
        height: altura,
        viewBox: '0 0 160 374',
        fill: 'none',
        'aria-label': 'Chave Abrindo Portas',
      },
      React.createElement('path', {
        fill: cor,
        fillRule: 'evenodd',
        clipRule: 'evenodd',
        d: CAMINHO_CHAVE_LOGO,
      })
    );
  }

  return (
    <Svg
      width={largura}
      height={altura}
      viewBox="0 0 160 374"
      fill="none"
      accessibilityLabel="Chave Abrindo Portas"
    >
      <Path fill={cor} fillRule="evenodd" clipRule="evenodd" d={CAMINHO_CHAVE_LOGO} />
    </Svg>
  );
}

export function KeyMark({
  cor = COLORS.navy,
  tamanho = 28,
}: {
  cor?: string;
  tamanho?: number;
}) {
  return (
    <View style={styles.keyMarkContainer}>
      <KeyLogoSvg cor={cor} altura={tamanho} />
    </View>
  );
}

export function TopTabHeader({ titulo }: { titulo: string }) {
  return (
    <View style={styles.topTabHeader}>
      <KeyMark cor={COLORS.navy} tamanho={28} />
      <Text style={styles.topTabHeaderTitle}>{titulo}</Text>
    </View>
  );
}

export function SubScreenHeader({
  etiquetaSuperior,
  titulo,
  aoVoltar,
}: {
  etiquetaSuperior: string;
  titulo: string;
  aoVoltar: () => void;
}) {
  return (
    <View style={styles.subScreenHeader}>
      <Pressable
        onPress={aoVoltar}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
      >
        <Feather name="chevron-left" size={20} color={COLORS.navy} />
      </Pressable>
      <View style={styles.subScreenHeaderTitles}>
        <Text style={styles.subScreenOverline} numberOfLines={1}>
          {etiquetaSuperior}
        </Text>
        <Text style={styles.subScreenTitle} numberOfLines={1}>
          {titulo}
        </Text>
      </View>
    </View>
  );
}

export function HorizontalProgressBar({
  percentual,
  altura = 6,
  corPreenchimento = COLORS.gold,
  corFundo = COLORS.progressTrack,
  style,
}: {
  percentual: number;
  altura?: number;
  corPreenchimento?: string;
  corFundo?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const seguro = Math.max(0, Math.min(100, percentual));
  return (
    <View
      style={[
        styles.progressTrack,
        { height: altura, borderRadius: altura / 2, backgroundColor: corFundo },
        style,
      ]}
    >
      <View
        style={{
          width: `${seguro}%`,
          height: '100%',
          borderRadius: altura / 2,
          backgroundColor: corPreenchimento,
        }}
      />
    </View>
  );
}

export function CircularProgressRing({
  percentual,
  tamanho = 68,
  espessura = 6,
}: {
  percentual: number;
  tamanho?: number;
  espessura?: number;
}) {
  const seguro = Math.max(0, Math.min(100, percentual));
  const raio = (tamanho - espessura) / 2;
  const circunferencia = 2 * Math.PI * raio;
  const deslocamento = circunferencia - (seguro / 100) * circunferencia;

  const centro = tamanho / 2;

  return (
    <View style={{ width: tamanho, height: tamanho, alignItems: 'center', justifyContent: 'center' }}>
      {Platform.OS === 'web' ? (
        React.createElement(
          'svg',
          { width: tamanho, height: tamanho, viewBox: `0 0 ${tamanho} ${tamanho}` },
          React.createElement('circle', {
            stroke: 'rgba(255,255,255,0.18)',
            fill: 'none',
            cx: centro,
            cy: centro,
            r: raio,
            strokeWidth: espessura,
          }),
          React.createElement('circle', {
            stroke: COLORS.gold,
            fill: 'none',
            cx: centro,
            cy: centro,
            r: raio,
            strokeWidth: espessura,
            strokeDasharray: `${circunferencia} ${circunferencia}`,
            strokeDashoffset: deslocamento,
            strokeLinecap: 'round',
            transform: `rotate(-90 ${centro} ${centro})`,
          })
        )
      ) : (
        <Svg width={tamanho} height={tamanho}>
          <Circle
            stroke="rgba(255,255,255,0.18)"
            fill="none"
            cx={centro}
            cy={centro}
            r={raio}
            strokeWidth={espessura}
          />
          <Circle
            stroke={COLORS.gold}
            fill="none"
            cx={centro}
            cy={centro}
            r={raio}
            strokeWidth={espessura}
            strokeDasharray={`${circunferencia} ${circunferencia}`}
            strokeDashoffset={deslocamento}
            strokeLinecap="round"
            rotation="-90"
            origin={`${centro}, ${centro}`}
          />
        </Svg>
      )}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.ringCenterTextWrap}>
          <Text style={styles.ringCenterText}>{seguro}%</Text>
        </View>
      </View>
    </View>
  );
}

export function PrimaryNavyButton({
  rotulo,
  aoPressionar,
  desabilitado = false,
  iconeDireita = 'play',
  alinharCentro = false,
}: {
  rotulo: string;
  aoPressionar: () => void;
  desabilitado?: boolean;
  iconeDireita?: 'play' | 'chevron-right' | 'book' | 'none';
  alinharCentro?: boolean;
}) {
  return (
    <Pressable
      onPress={aoPressionar}
      disabled={desabilitado}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.primaryButton,
        desabilitado && styles.primaryButtonDisabled,
        alinharCentro && { justifyContent: 'center' },
        pressed && !desabilitado && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.primaryButtonText,
          desabilitado && styles.primaryButtonTextDisabled,
        ]}
      >
        {rotulo}
      </Text>
      {iconeDireita !== 'none' && (
        <Feather
          name={iconeDireita}
          size={18}
          color={desabilitado ? COLORS.disabledText : COLORS.white}
        />
      )}
    </Pressable>
  );
}

export function BottomTabBar({
  abaAtiva,
  aoSelecionarAba,
}: {
  abaAtiva: AbaPrincipal;
  aoSelecionarAba: (aba: AbaPrincipal) => void;
}) {
  const abas: { id: AbaPrincipal; rotulo: string; icone: keyof typeof Feather.glyphMap }[] = [
    { id: 'INICIO', rotulo: 'Início', icone: 'home' },
    { id: 'MODULOS', rotulo: 'Módulos', icone: 'layers' },
    { id: 'BUSCAR', rotulo: 'Buscar', icone: 'search' },
    { id: 'PROGRESSO', rotulo: 'Progresso', icone: 'bar-chart-2' },
  ];

  return (
    <View style={styles.bottomTabBar}>
      {abas.map((item) => {
        const ativa = abaAtiva === item.id;
        return (
          <Pressable
            key={item.id}
            onPress={() => aoSelecionarAba(item.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
            style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
          >
            <Feather
              name={item.icone}
              size={21}
              color={ativa ? COLORS.navy : COLORS.textMuted}
            />
            <Text style={[styles.tabLabel, ativa && styles.tabLabelActive]}>
              {item.rotulo}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function PersistenceErrorBanner({ mensagem }: { mensagem: string | null }) {
  if (!mensagem) return null;
  return (
    <View style={styles.errorBanner}>
      <Feather name="alert-circle" size={16} color={COLORS.coral} />
      <Text style={styles.errorBannerText}>{mensagem}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  keyMarkContainer: {
    width: 24,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTabHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  topTabHeaderTitle: {
    fontFamily: FONTS.bold,
    fontSize: 21,
    color: COLORS.navy,
  },
  subScreenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  subScreenHeaderTitles: {
    flex: 1,
  },
  subScreenOverline: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  subScreenTitle: {
    fontFamily: FONTS.bold,
    fontSize: 19,
    color: COLORS.navy,
  },
  progressTrack: {
    width: '100%',
    overflow: 'hidden',
  },
  ringCenterTextWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenterText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.white,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.navy,
    borderRadius: 16,
    paddingVertical: 17,
    paddingHorizontal: 22,
  },
  primaryButtonDisabled: {
    backgroundColor: COLORS.disabledBg,
  },
  primaryButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.white,
  },
  primaryButtonTextDisabled: {
    color: COLORS.disabledText,
  },
  bottomTabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  tabLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  tabLabelActive: {
    fontFamily: FONTS.bold,
    color: COLORS.navy,
  },
  pressed: {
    opacity: 0.84,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.coralSoft,
    borderWidth: 1,
    borderColor: COLORS.coralBorder,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.coral,
  },
});
