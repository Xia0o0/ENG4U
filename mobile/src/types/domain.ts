export type TipoExercicio = 'MULTIPLA_ESCOLHA' | 'LACUNA';

export type StatusLicao = 'NAO_INICIADA' | 'EM_ANDAMENTO' | 'CONCLUIDA';

export type ContextoExecucao = 'PRATICA_LICAO' | 'REVISAO_CAPITULO';

export type TemaModulo = 'amber' | 'green' | 'coral';

export interface Alternativa {
  id: string;
  texto: string;
  correta: boolean;
}

export interface Exercicio {
  id: string;
  tipo: TipoExercicio;
  enunciado: string;
  dica?: string;
  explicacao: string;
  respostasAceitas: string[];
  alternativas: Alternativa[];
}

export interface ItemTabelaReferencia {
  chave: string;
  valor: string;
}

export interface RegraRapida {
  titulo: string;
  texto: string;
}

export interface ItemVocabulario {
  termo: string;
  traducao: string;
}

export interface ExemploTraduzido {
  ingles: string;
  traducao: string;
}

export interface Licao {
  id: string;
  titulo: string;
  subtitulo: string;
  ordem: number;
  objetivo: string;
  tituloExplicacao: string;
  conteudo: string;
  tabelaReferencia: ItemTabelaReferencia[];
  regraRapida: RegraRapida;
  vocabulario: ItemVocabulario[];
  exemplos: ExemploTraduzido[];
  exercicios: Exercicio[];
}

export interface Capitulo {
  id: string;
  titulo: string;
  resumoTopicos: string;
  ordem: number;
  licoes: Licao[];
}

export interface Modulo {
  id: string;
  titulo: string;
  descricao: string;
  temaCor: TemaModulo;
  ordem: number;
  capitulos: Capitulo[];
}

export interface DocumentoConteudo {
  versaoEstrutura: number;
  versaoConteudo: string;
  demonstrativo: boolean;
  modulos: Modulo[];
}

export interface ProgressoLicao {
  licaoId: string;
  status: StatusLicao;
  ultimaAtualizacao: string;
}

export interface Tentativa {
  id: string;
  execucaoId: string;
  contexto: ContextoExecucao;
  referenciaId: string;
  exercicioId: string;
  respostaEnviada: string;
  textoExibidoResposta: string;
  correta: boolean;
  dataHora: string;
}

export interface ExecucaoAtividade {
  id: string;
  contexto: ContextoExecucao;
  referenciaId: string;
  totalQuestoes: number;
  acertos: number;
  percentual: number;
  concluida: boolean;
  dataConclusao: string;
}

export interface EstadoEstudoPersistido {
  versaoEstado: number;
  ultimaLicaoAbertaId: string | null;
  progressoPorLicao: Record<string, ProgressoLicao>;
  tentativas: Tentativa[];
  execucoesConcluidas: ExecucaoAtividade[];
}

export type TipoResultadoBusca = 'REGRA_GRAMATICAL' | 'VOCABULARIO' | 'LICAO';

export interface ResultadoBusca {
  id: string;
  tipo: TipoResultadoBusca;
  titulo: string;
  contextoHierarquico: string;
  trecho: string;
  moduloId: string;
  capituloId: string;
  licaoId: string;
  relevancia: number;
}
