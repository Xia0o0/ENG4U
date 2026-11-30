import type {
  Alternativa,
  Capitulo,
  EstadoEstudoPersistido,
  ExecucaoAtividade,
  Exercicio,
  StatusLicao,
} from '../types/domain.ts';
import type { ArvoreConteudo } from './contentTree.ts';

export interface ResultadoCorrecao {
  valida: boolean;
  correta: boolean;
  respostaEnviada: string;
  textoExibidoResposta: string;
  gabaritoTexto: string;
  explicacao: string;
  mensagemErroValidacao?: string;
}

export interface IndicadorCapitulo {
  capituloId: string;
  moduloId: string;
  titulo: string;
  resumoTopicos: string;
  ordemNoModulo: number;
  totalLicoes: number;
  licoesConcluidas: number;
  licoesEmAndamento: number;
  percentualAcertos: number | null;
}

export interface IndicadorModulo {
  moduloId: string;
  totalLicoes: number;
  licoesConcluidas: number;
  licoesEmAndamento: number;
  percentualConclusao: number;
}

export interface ResumoProgressoGeral {
  totalLicoes: number;
  licoesConcluidas: number;
  licoesEmAndamento: number;
  percentualConclusao: number;
  mediaAcertosPercentual: number | null;
  porModulo: Record<string, IndicadorModulo>;
  porCapitulo: IndicadorCapitulo[];
  licaoParaContinuarId: string;
}

/**
 * Normalização textual conforme docs/regras-exercicios.md (Seção 4):
 * 1. Remove espaços no início e no fim;
 * 2. Reduz espaços consecutivos a um único espaço;
 * 3. Converte para minúsculas;
 * Preserva pontuação, acentos e apóstrofos.
 */
export function normalizarRespostaLacuna(texto: string): string {
  return texto.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function respostaEstaVazia(entrada: string | null | undefined): boolean {
  if (entrada == null) return true;
  return entrada.trim().length === 0;
}

/**
 * Valida uma resposta de múltipla escolha (pelo ID da alternativa) ou lacuna (com normalização).
 */
export function corrigirExercicio(
  exercicio: Exercicio,
  entradaBruta: string | null | undefined
): ResultadoCorrecao {
  if (respostaEstaVazia(entradaBruta)) {
    return {
      valida: false,
      correta: false,
      respostaEnviada: '',
      textoExibidoResposta: '',
      gabaritoTexto: obterGabaritoPrincipal(exercicio),
      explicacao: exercicio.explicacao,
      mensagemErroValidacao:
        exercicio.tipo === 'MULTIPLA_ESCOLHA'
          ? 'Selecione uma alternativa antes de verificar.'
          : 'Digite uma resposta antes de verificar.',
    };
  }

  const entrada = entradaBruta as string;

  if (exercicio.tipo === 'MULTIPLA_ESCOLHA') {
    const alternativaEscolhida = exercicio.alternativas.find((alt) => alt.id === entrada);
    const alternativaCorreta = exercicio.alternativas.find((alt) => alt.correta);
    const gabaritoTexto = alternativaCorreta ? alternativaCorreta.texto : '';

    if (!alternativaEscolhida) {
      return {
        valida: false,
        correta: false,
        respostaEnviada: '',
        textoExibidoResposta: '',
        gabaritoTexto,
        explicacao: exercicio.explicacao,
        mensagemErroValidacao: 'Selecione uma alternativa válida.',
      };
    }

    return {
      valida: true,
      correta: alternativaEscolhida.correta,
      respostaEnviada: alternativaEscolhida.id,
      textoExibidoResposta: alternativaEscolhida.texto,
      gabaritoTexto,
      explicacao: exercicio.explicacao,
    };
  }

  const entradaNormalizada = normalizarRespostaLacuna(entrada);
  const gabaritosNormalizados = exercicio.respostasAceitas.map(normalizarRespostaLacuna);
  const acertou = gabaritosNormalizados.includes(entradaNormalizada);

  return {
    valida: true,
    correta: acertou,
    respostaEnviada: entrada.trim().replace(/\s+/g, ' '),
    textoExibidoResposta: entrada.trim().replace(/\s+/g, ' '),
    gabaritoTexto: obterGabaritoPrincipal(exercicio),
    explicacao: exercicio.explicacao,
  };
}

export function obterGabaritoPrincipal(exercicio: Exercicio): string {
  if (exercicio.tipo === 'MULTIPLA_ESCOLHA') {
    return exercicio.alternativas.find((a) => a.correta)?.texto ?? '';
  }
  return exercicio.respostasAceitas[0] ?? '';
}

/**
 * Algoritmo de embaralhamento de Fisher-Yates sem alterar a lista original.
 * Preserva integralmente os objetos (identificadores, textos e gabaritos).
 */
export function embaralharFisherYates<T>(
  itens: readonly T[],
  geradorAleatorio: () => number = Math.random
): T[] {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(geradorAleatorio() * (i + 1));
    const temp = copia[i];
    copia[i] = copia[j];
    copia[j] = temp;
  }
  return copia;
}

export function prepararExercicioComAlternativasEmbaralhadas(
  exercicio: Exercicio,
  geradorAleatorio: () => number = Math.random
): Exercicio {
  if (exercicio.tipo !== 'MULTIPLA_ESCOLHA') {
    return { ...exercicio };
  }
  const alternativasEmbaralhadas: Alternativa[] = embaralharFisherYates(
    exercicio.alternativas,
    geradorAleatorio
  );
  return {
    ...exercicio,
    alternativas: alternativasEmbaralhadas,
  };
}

/**
 * Prepara a prática de uma lição, embaralhando as alternativas de múltipla escolha
 * enquanto mantém a sequência didática das questões da lição.
 */
export function prepararExerciciosPraticaLicao(
  exercicios: readonly Exercicio[],
  geradorAleatorio: () => number = Math.random
): Exercicio[] {
  return exercicios.map((ex) =>
    prepararExercicioComAlternativasEmbaralhadas(ex, geradorAleatorio)
  );
}

/**
 * Seleciona até `limite` exercícios distintos pertencentes exclusivamente ao capítulo escolhido
 * (amostragem sem repetição com Fisher-Yates) e embaralha suas alternativas.
 */
export function selecionarExerciciosRevisaoCapitulo(
  capitulo: Capitulo,
  limite: number = 3,
  geradorAleatorio: () => number = Math.random
): Exercicio[] {
  const todosDoCapitulo: Exercicio[] = [];
  for (const licao of capitulo.licoes) {
    for (const exe of licao.exercicios) {
      todosDoCapitulo.push(exe);
    }
  }

  if (todosDoCapitulo.length === 0 || limite <= 0) {
    return [];
  }

  const embaralhados = embaralharFisherYates(todosDoCapitulo, geradorAleatorio);
  const selecionados = embaralhados.slice(0, Math.min(limite, embaralhados.length));

  return selecionados.map((exe) =>
    prepararExercicioComAlternativasEmbaralhadas(exe, geradorAleatorio)
  );
}

/**
 * Calcula percentual arredondado sem divisão por zero (docs/regras-exercicios.md Seção 6).
 */
export function calcularPercentualAcertos(
  acertos: number,
  totalQuestoes: number
): number | null {
  if (totalQuestoes <= 0) {
    return null;
  }
  const acertosSeguros = Math.max(0, Math.min(acertos, totalQuestoes));
  return Math.round((acertosSeguros / totalQuestoes) * 100);
}

export function obterStatusLicao(
  estado: EstadoEstudoPersistido,
  licaoId: string
): StatusLicao {
  return estado.progressoPorLicao[licaoId]?.status ?? 'NAO_INICIADA';
}

/**
 * Calcula todos os indicadores do Dashboard Inicial e da tela Meu Progresso
 * seguindo estritamente docs/regras-exercicios.md (Seções 7, 9, 10 e 11):
 * - Separa conclusão de atividades e percentual de acertos;
 * - Usa a última execução completa de PRATICA_LICAO de cada lição (soma acertos / soma questões);
 * - Mantém resultados de REVISAO_CAPITULO separados do desempenho das práticas das lições.
 */
export function calcularIndicadoresProgresso(
  arvore: ArvoreConteudo,
  estado: EstadoEstudoPersistido
): ResumoProgressoGeral {
  const totalLicoes = arvore.todasLicoes.length;
  let licoesConcluidas = 0;
  let licoesEmAndamento = 0;

  // Mapa da última execução completa de prática por lição
  const ultimaPraticaPorLicao = new Map<string, ExecucaoAtividade>();
  for (const exec of estado.execucoesConcluidas) {
    if (exec.concluida && exec.contexto === 'PRATICA_LICAO') {
      ultimaPraticaPorLicao.set(exec.referenciaId, exec);
    }
  }

  let somaAcertosGeral = 0;
  let somaQuestoesGeral = 0;
  for (const exec of ultimaPraticaPorLicao.values()) {
    somaAcertosGeral += exec.acertos;
    somaQuestoesGeral += exec.totalQuestoes;
  }

  const porModulo: Record<string, IndicadorModulo> = {};
  const porCapitulo: IndicadorCapitulo[] = [];

  for (const mod of arvore.modulos) {
    let modTotal = 0;
    let modConcluidas = 0;
    let modEmAndamento = 0;

    for (const cap of mod.capitulos) {
      let capConcluidas = 0;
      let capEmAndamento = 0;
      let capSomaAcertos = 0;
      let capSomaQuestoes = 0;

      for (const lic of cap.licoes) {
        modTotal += 1;
        const status = obterStatusLicao(estado, lic.id);
        if (status === 'CONCLUIDA') {
          licoesConcluidas += 1;
          modConcluidas += 1;
          capConcluidas += 1;
        } else if (status === 'EM_ANDAMENTO') {
          licoesEmAndamento += 1;
          modEmAndamento += 1;
          capEmAndamento += 1;
        }

        const pratica = ultimaPraticaPorLicao.get(lic.id);
        if (pratica) {
          capSomaAcertos += pratica.acertos;
          capSomaQuestoes += pratica.totalQuestoes;
        }
      }

      porCapitulo.push({
        capituloId: cap.id,
        moduloId: mod.id,
        titulo: cap.titulo,
        resumoTopicos: cap.resumoTopicos,
        ordemNoModulo: cap.ordem,
        totalLicoes: cap.licoes.length,
        licoesConcluidas: capConcluidas,
        licoesEmAndamento: capEmAndamento,
        percentualAcertos: calcularPercentualAcertos(capSomaAcertos, capSomaQuestoes),
      });
    }

    porModulo[mod.id] = {
      moduloId: mod.id,
      totalLicoes: modTotal,
      licoesConcluidas: modConcluidas,
      licoesEmAndamento: modEmAndamento,
      percentualConclusao: modTotal > 0 ? Math.round((modConcluidas / modTotal) * 100) : 0,
    };
  }

  // Determina qual lição destacar em "Continuar estudando":
  // 1) última lição aberta se estiver EM_ANDAMENTO;
  // 2) primeira lição EM_ANDAMENTO;
  // 3) primeira lição NAO_INICIADA;
  // 4) última lição aberta ou primeira lição do curso.
  let licaoParaContinuarId = arvore.todasLicoes[0]?.licao.id ?? 'lic-01';
  if (
    estado.ultimaLicaoAbertaId &&
    obterStatusLicao(estado, estado.ultimaLicaoAbertaId) === 'EM_ANDAMENTO'
  ) {
    licaoParaContinuarId = estado.ultimaLicaoAbertaId;
  } else {
    const primeiraEmAndamento = arvore.todasLicoes.find(
      (ctx) => obterStatusLicao(estado, ctx.licao.id) === 'EM_ANDAMENTO'
    );
    if (primeiraEmAndamento) {
      licaoParaContinuarId = primeiraEmAndamento.licao.id;
    } else {
      const primeiraNaoIniciada = arvore.todasLicoes.find(
        (ctx) => obterStatusLicao(estado, ctx.licao.id) === 'NAO_INICIADA'
      );
      if (primeiraNaoIniciada) {
        licaoParaContinuarId = primeiraNaoIniciada.licao.id;
      } else if (estado.ultimaLicaoAbertaId && arvore.licaoPorId[estado.ultimaLicaoAbertaId]) {
        licaoParaContinuarId = estado.ultimaLicaoAbertaId;
      }
    }
  }

  return {
    totalLicoes,
    licoesConcluidas,
    licoesEmAndamento,
    percentualConclusao:
      totalLicoes > 0 ? Math.round((licoesConcluidas / totalLicoes) * 100) : 0,
    mediaAcertosPercentual: calcularPercentualAcertos(somaAcertosGeral, somaQuestoesGeral),
    porModulo,
    porCapitulo,
    licaoParaContinuarId,
  };
}
