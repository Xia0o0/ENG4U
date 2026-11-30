import conteudoBruto from '../data/conteudo.json' with { type: 'json' };
import type {
  Capitulo,
  DocumentoConteudo,
  Exercicio,
  ItemVocabulario,
  Licao,
  Modulo,
} from '../types/domain.ts';

export interface ContextoLicao {
  modulo: Modulo;
  capitulo: Capitulo;
  licao: Licao;
  indiceGlobal: number;
}

export interface ContextoCapitulo {
  modulo: Modulo;
  capitulo: Capitulo;
  indiceGlobalCapitulo: number;
}

export interface EntradaVocabularioOrdenada {
  chaveNormalizada: string;
  item: ItemVocabulario;
  modulo: Modulo;
  capitulo: Capitulo;
  licao: Licao;
}

export interface ArvoreConteudo {
  documento: DocumentoConteudo;
  modulos: Modulo[];
  todasLicoes: ContextoLicao[];
  todosCapitulos: ContextoCapitulo[];
  moduloPorId: Record<string, Modulo>;
  capituloPorId: Record<string, ContextoCapitulo>;
  licaoPorId: Record<string, ContextoLicao>;
  exercicioPorId: Record<string, { exercicio: Exercicio; licaoId: string; capituloId: string }>;
  vocabularioOrdenado: EntradaVocabularioOrdenada[];
}

export function normalizarChaveOrdenacao(texto: string): string {
  return texto.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Valida o documento JSON conforme as regras de consistência definidas em docs/estrutura-conteudo.md.
 */
export function validarConsistenciaConteudo(doc: DocumentoConteudo): string[] {
  const erros: string[] = [];
  const idsGlobais = new Set<string>();

  const registrarId = (id: string, tipo: string) => {
    if (!id || id.trim().length === 0) {
      erros.push(`${tipo} possui identificador vazio.`);
      return;
    }
    if (idsGlobais.has(id)) {
      erros.push(`Identificador duplicado encontrado: "${id}" (${tipo}).`);
    }
    idsGlobais.add(id);
  };

  if (!Array.isArray(doc.modulos) || doc.modulos.length === 0) {
    erros.push('O documento de conteúdo deve possuir ao menos um módulo.');
    return erros;
  }

  const ordensModulos = new Set<number>();
  for (const mod of doc.modulos) {
    registrarId(mod.id, 'Módulo');
    if (!mod.titulo.trim()) erros.push(`Módulo ${mod.id} sem título.`);
    if (mod.ordem <= 0 || ordensModulos.has(mod.ordem)) {
      erros.push(`Ordem inválida ou repetida no módulo ${mod.id}: ${mod.ordem}.`);
    }
    ordensModulos.add(mod.ordem);

    const ordensCapitulos = new Set<number>();
    for (const cap of mod.capitulos) {
      registrarId(cap.id, 'Capítulo');
      if (!cap.titulo.trim()) erros.push(`Capítulo ${cap.id} sem título.`);
      if (cap.ordem <= 0 || ordensCapitulos.has(cap.ordem)) {
        erros.push(`Ordem inválida ou repetida no capítulo ${cap.id}: ${cap.ordem}.`);
      }
      ordensCapitulos.add(cap.ordem);

      const ordensLicoes = new Set<number>();
      for (const lic of cap.licoes) {
        registrarId(lic.id, 'Lição');
        if (!lic.titulo.trim() || !lic.conteudo.trim()) {
          erros.push(`Lição ${lic.id} possui campos obrigatórios vazios.`);
        }
        if (lic.ordem <= 0 || ordensLicoes.has(lic.ordem)) {
          erros.push(`Ordem inválida ou repetida na lição ${lic.id}: ${lic.ordem}.`);
        }
        ordensLicoes.add(lic.ordem);

        for (const exe of lic.exercicios) {
          registrarId(exe.id, 'Exercício');
          if (!exe.enunciado.trim() || !exe.explicacao.trim()) {
            erros.push(`Exercício ${exe.id} sem enunciado ou explicação.`);
          }

          if (exe.tipo === 'MULTIPLA_ESCOLHA') {
            if (exe.alternativas.length < 2) {
              erros.push(`Exercício ${exe.id} deve ter pelo menos 2 alternativas.`);
            }
            const corretas = exe.alternativas.filter((a) => a.correta);
            if (corretas.length !== 1) {
              erros.push(
                `Exercício ${exe.id} deve ter exatamente 1 alternativa correta (encontradas: ${corretas.length}).`
              );
            }
            if (exe.respostasAceitas.length > 0) {
              erros.push(`Exercício ${exe.id} de múltipla escolha deve manter respostasAceitas vazia.`);
            }
            for (const alt of exe.alternativas) {
              registrarId(alt.id, 'Alternativa');
              if (!alt.texto.trim()) {
                erros.push(`Alternativa ${alt.id} possui texto vazio.`);
              }
            }
          } else if (exe.tipo === 'LACUNA') {
            if (exe.respostasAceitas.length < 1 || exe.respostasAceitas.some((r) => !r.trim())) {
              erros.push(`Exercício ${exe.id} de lacuna deve ter ao menos 1 resposta aceita válida.`);
            }
            if (exe.alternativas.length > 0) {
              erros.push(`Exercício ${exe.id} de lacuna deve manter alternativas vazia.`);
            }
          }
        }
      }
    }
  }

  return erros;
}

/**
 * Constrói a hierarquia lógica em árvore (Módulo -> Capítulo -> Lição -> Exercício),
 * dicionários de acesso O(1) e índice léxico ordenado para busca binária de vocabulário.
 */
export function construirArvoreConteudo(
  documento: DocumentoConteudo = conteudoBruto as DocumentoConteudo
): ArvoreConteudo {
  const erros = validarConsistenciaConteudo(documento);
  if (erros.length > 0) {
    throw new Error(`Falha de consistência no JSON de conteúdo:\n- ${erros.join('\n- ')}`);
  }

  const modulosOrdenados: Modulo[] = [...documento.modulos]
    .sort((a, b) => a.ordem - b.ordem)
    .map((mod) => ({
      ...mod,
      capitulos: [...mod.capitulos]
        .sort((a, b) => a.ordem - b.ordem)
        .map((cap) => ({
          ...cap,
          licoes: [...cap.licoes].sort((a, b) => a.ordem - b.ordem),
        })),
    }));

  const todasLicoes: ContextoLicao[] = [];
  const todosCapitulos: ContextoCapitulo[] = [];
  const moduloPorId: Record<string, Modulo> = {};
  const capituloPorId: Record<string, ContextoCapitulo> = {};
  const licaoPorId: Record<string, ContextoLicao> = {};
  const exercicioPorId: Record<
    string,
    { exercicio: Exercicio; licaoId: string; capituloId: string }
  > = {};
  const vocabularioOrdenado: EntradaVocabularioOrdenada[] = [];

  let contadorLicao = 0;
  let contadorCapitulo = 0;

  for (const mod of modulosOrdenados) {
    moduloPorId[mod.id] = mod;
    for (const cap of mod.capitulos) {
      contadorCapitulo += 1;
      const ctxCap: ContextoCapitulo = {
        modulo: mod,
        capitulo: cap,
        indiceGlobalCapitulo: contadorCapitulo,
      };
      todosCapitulos.push(ctxCap);
      capituloPorId[cap.id] = ctxCap;

      for (const lic of cap.licoes) {
        contadorLicao += 1;
        const ctxLic: ContextoLicao = {
          modulo: mod,
          capitulo: cap,
          licao: lic,
          indiceGlobal: contadorLicao,
        };
        todasLicoes.push(ctxLic);
        licaoPorId[lic.id] = ctxLic;

        for (const vocab of lic.vocabulario) {
          vocabularioOrdenado.push({
            chaveNormalizada: normalizarChaveOrdenacao(vocab.termo),
            item: vocab,
            modulo: mod,
            capitulo: cap,
            licao: lic,
          });
        }

        for (const exe of lic.exercicios) {
          exercicioPorId[exe.id] = {
            exercicio: exe,
            licaoId: lic.id,
            capituloId: cap.id,
          };
        }
      }
    }
  }

  vocabularioOrdenado.sort((a, b) =>
    a.chaveNormalizada < b.chaveNormalizada
      ? -1
      : a.chaveNormalizada > b.chaveNormalizada
        ? 1
        : 0
  );

  return {
    documento,
    modulos: modulosOrdenados,
    todasLicoes,
    todosCapitulos,
    moduloPorId,
    capituloPorId,
    licaoPorId,
    exercicioPorId,
    vocabularioOrdenado,
  };
}

export const ARVORE_CONTEUDO_PADRAO: ArvoreConteudo = construirArvoreConteudo();
