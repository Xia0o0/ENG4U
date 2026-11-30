import type {
  ContextoExecucao,
  EstadoEstudoPersistido,
  ExecucaoAtividade,
  Tentativa,
} from '../types/domain.ts';

export const CHAVE_STORAGE_ESTADO = '@eng4u:estado-estudo:v1';

export interface AdaptadorArmazenamento {
  getItem(chave: string): Promise<string | null>;
  setItem(chave: string, valor: string): Promise<void>;
  removeItem(chave: string): Promise<void>;
}

export function criarEstadoInicialVazio(): EstadoEstudoPersistido {
  return {
    versaoEstado: 1,
    ultimaLicaoAbertaId: null,
    progressoPorLicao: {},
    tentativas: [],
    execucoesConcluidas: [],
  };
}

/**
 * Gera um conjunto de registros demonstrativos idêntico aos indicadores das telas do protótipo
 * (4 de 12 lições concluídas = 33%, Verb to be em andamento, média de 75% de acertos),
 * útil para demonstração rápida em banca ou inspeção visual.
 */
export function criarEstadoDemonstracaoPrototipo(
  agoraIso: string = new Date().toISOString()
): EstadoEstudoPersistido {
  return {
    versaoEstado: 1,
    ultimaLicaoAbertaId: 'lic-04',
    progressoPorLicao: {
      'lic-01': { licaoId: 'lic-01', status: 'CONCLUIDA', ultimaAtualizacao: agoraIso },
      'lic-02': { licaoId: 'lic-02', status: 'CONCLUIDA', ultimaAtualizacao: agoraIso },
      'lic-04': { licaoId: 'lic-04', status: 'EM_ANDAMENTO', ultimaAtualizacao: agoraIso },
      'lic-05': { licaoId: 'lic-05', status: 'CONCLUIDA', ultimaAtualizacao: agoraIso },
      'lic-06': { licaoId: 'lic-06', status: 'CONCLUIDA', ultimaAtualizacao: agoraIso },
    },
    tentativas: [],
    execucoesConcluidas: [
      {
        id: 'exec-demo-1',
        contexto: 'PRATICA_LICAO',
        referenciaId: 'lic-01',
        totalQuestoes: 3,
        acertos: 3,
        percentual: 100,
        concluida: true,
        dataConclusao: agoraIso,
      },
      {
        id: 'exec-demo-2',
        contexto: 'PRATICA_LICAO',
        referenciaId: 'lic-02',
        totalQuestoes: 3,
        acertos: 2,
        percentual: 67,
        concluida: true,
        dataConclusao: agoraIso,
      },
      {
        id: 'exec-demo-3',
        contexto: 'PRATICA_LICAO',
        referenciaId: 'lic-05',
        totalQuestoes: 3,
        acertos: 2,
        percentual: 67,
        concluida: true,
        dataConclusao: agoraIso,
      },
      {
        id: 'exec-demo-4',
        contexto: 'PRATICA_LICAO',
        referenciaId: 'lic-06',
        totalQuestoes: 3,
        acertos: 2,
        percentual: 67,
        concluida: true,
        dataConclusao: agoraIso,
      },
    ],
  };
}

/**
 * Transição pura de estado ao abrir uma lição no leitor:
 * - Se NAO_INICIADA, passa para EM_ANDAMENTO;
 * - Se já CONCLUIDA, preserva CONCLUIDA (abrir ou revisar não desfaz conclusão).
 */
export function aplicarAberturaLicao(
  estadoAtual: EstadoEstudoPersistido,
  licaoId: string,
  agoraIso: string = new Date().toISOString()
): EstadoEstudoPersistido {
  const existente = estadoAtual.progressoPorLicao[licaoId];
  const novoStatus = existente?.status === 'CONCLUIDA' ? 'CONCLUIDA' : 'EM_ANDAMENTO';

  return {
    ...estadoAtual,
    ultimaLicaoAbertaId: licaoId,
    progressoPorLicao: {
      ...estadoAtual.progressoPorLicao,
      [licaoId]: {
        licaoId,
        status: novoStatus,
        ultimaAtualizacao: agoraIso,
      },
    },
  };
}

/**
 * Transição pura ao concluir uma execução completa (prática da lição ou revisão de capítulo):
 * - Salva todas as tentativas válidas da rodada;
 * - Registra a ExecucaoAtividade concluída;
 * - Se for PRATICA_LICAO, marca a lição como CONCLUIDA (sem nunca desfazer conclusão prévia);
 * - Se for REVISAO_CAPITULO, mantém o estado das lições inalterado (docs/regras-exercicios.md Seção 11).
 */
export function aplicarConclusaoAtividade(
  estadoAtual: EstadoEstudoPersistido,
  parametros: {
    execucaoId: string;
    contexto: ContextoExecucao;
    referenciaId: string;
    tentativasDaRodada: Tentativa[];
    agoraIso?: string;
  }
): EstadoEstudoPersistido {
  const agoraIso = parametros.agoraIso ?? new Date().toISOString();
  const totalQuestoes = parametros.tentativasDaRodada.length;
  const acertos = parametros.tentativasDaRodada.filter((t) => t.correta).length;
  const percentual = totalQuestoes > 0 ? Math.round((acertos / totalQuestoes) * 100) : 0;

  const novaExecucao: ExecucaoAtividade = {
    id: parametros.execucaoId,
    contexto: parametros.contexto,
    referenciaId: parametros.referenciaId,
    totalQuestoes,
    acertos,
    percentual,
    concluida: true,
    dataConclusao: agoraIso,
  };

  const novoProgresso = { ...estadoAtual.progressoPorLicao };
  if (parametros.contexto === 'PRATICA_LICAO' && totalQuestoes > 0) {
    novoProgresso[parametros.referenciaId] = {
      licaoId: parametros.referenciaId,
      status: 'CONCLUIDA',
      ultimaAtualizacao: agoraIso,
    };
  }

  return {
    ...estadoAtual,
    progressoPorLicao: novoProgresso,
    tentativas: [...estadoAtual.tentativas, ...parametros.tentativasDaRodada],
    execucoesConcluidas: [...estadoAtual.execucoesConcluidas, novaExecucao],
  };
}

export async function carregarEstadoPersistido(
  storage: AdaptadorArmazenamento
): Promise<EstadoEstudoPersistido> {
  const bruto = await storage.getItem(CHAVE_STORAGE_ESTADO);
  if (!bruto) {
    return criarEstadoInicialVazio();
  }

  const parseado = JSON.parse(bruto) as Partial<EstadoEstudoPersistido>;
  return {
    versaoEstado: 1,
    ultimaLicaoAbertaId: parseado.ultimaLicaoAbertaId ?? null,
    progressoPorLicao: parseado.progressoPorLicao ?? {},
    tentativas: Array.isArray(parseado.tentativas) ? parseado.tentativas : [],
    execucoesConcluidas: Array.isArray(parseado.execucoesConcluidas)
      ? parseado.execucoesConcluidas
      : [],
  };
}

export async function salvarEstadoPersistido(
  storage: AdaptadorArmazenamento,
  estado: EstadoEstudoPersistido
): Promise<void> {
  await storage.setItem(CHAVE_STORAGE_ESTADO, JSON.stringify(estado));
}

export async function limparEstadoPersistido(storage: AdaptadorArmazenamento): Promise<void> {
  await storage.removeItem(CHAVE_STORAGE_ESTADO);
}

export function criarArmazenamentoEmMemoria(): AdaptadorArmazenamento {
  const mapa = new Map<string, string>();
  return {
    async getItem(chave: string) {
      return mapa.has(chave) ? (mapa.get(chave) as string) : null;
    },
    async setItem(chave: string, valor: string) {
      mapa.set(chave, valor);
    },
    async removeItem(chave: string) {
      mapa.delete(chave);
    },
  };
}
