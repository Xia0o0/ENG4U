import type { ResultadoBusca } from '../types/domain.ts';
import {
  normalizarChaveOrdenacao,
  type ArvoreConteudo,
  type EntradaVocabularioOrdenada,
} from './contentTree.ts';

/**
 * Busca binária (lower bound) sobre o índice de vocabulário ordenado lexicograficamente.
 * Complexidade O(log V + K), onde V é o total de vocábulos e K o número de correspondências de prefixo.
 */
export function buscaBinariaPrefixoVocabulario(
  indiceOrdenado: EntradaVocabularioOrdenada[],
  termoConsulta: string
): EntradaVocabularioOrdenada[] {
  const prefixo = normalizarChaveOrdenacao(termoConsulta);
  if (!prefixo || indiceOrdenado.length === 0) {
    return [];
  }

  let inicio = 0;
  let fim = indiceOrdenado.length - 1;
  let primeiraPosicao = indiceOrdenado.length;

  while (inicio <= fim) {
    const meio = Math.floor((inicio + fim) / 2);
    if (indiceOrdenado[meio].chaveNormalizada >= prefixo) {
      primeiraPosicao = meio;
      fim = meio - 1;
    } else {
      inicio = meio + 1;
    }
  }

  const encontrados: EntradaVocabularioOrdenada[] = [];
  for (let i = primeiraPosicao; i < indiceOrdenado.length; i += 1) {
    const entrada = indiceOrdenado[i];
    if (entrada.chaveNormalizada.startsWith(prefixo)) {
      encontrados.push(entrada);
    } else {
      break;
    }
  }

  return encontrados;
}

/**
 * Motor de busca textual local combinando:
 * 1. Busca binária por prefixo no índice ordenado de vocabulários;
 * 2. String matching ranqueado em regras gramaticais, traduções e conteúdo das lições.
 */
export function buscarNoConteudo(
  arvore: ArvoreConteudo,
  consultaBruta: string
): ResultadoBusca[] {
  const consulta = normalizarChaveOrdenacao(consultaBruta);
  if (!consulta) {
    return [];
  }

  const resultadosPorId = new Map<string, ResultadoBusca>();

  const vocabulosPorPrefixo = buscaBinariaPrefixoVocabulario(
    arvore.vocabularioOrdenado,
    consulta
  );
  for (const entrada of vocabulosPorPrefixo) {
    const id = `vocab-${entrada.licao.id}-${entrada.chaveNormalizada}`;
    const exato = entrada.chaveNormalizada === consulta;
    resultadosPorId.set(id, {
      id,
      tipo: 'VOCABULARIO',
      titulo: entrada.item.termo,
      contextoHierarquico: `${entrada.licao.titulo} · ${entrada.capitulo.titulo}`,
      trecho: entrada.item.traducao,
      moduloId: entrada.modulo.id,
      capituloId: entrada.capitulo.id,
      licaoId: entrada.licao.id,
      relevancia: exato ? 95 : 85,
    });
  }

  for (const ctx of arvore.todasLicoes) {
    const { modulo, capitulo, licao } = ctx;

    const tituloRegraNorm = normalizarChaveOrdenacao(licao.regraRapida.titulo);
    const textoRegraNorm = normalizarChaveOrdenacao(licao.regraRapida.texto);
    if (tituloRegraNorm.includes(consulta) || textoRegraNorm.includes(consulta)) {
      const idRegra = `regra-${licao.id}`;
      const destaqueTitulo = tituloRegraNorm.includes(consulta);
      resultadosPorId.set(idRegra, {
        id: idRegra,
        tipo: 'REGRA_GRAMATICAL',
        titulo: licao.regraRapida.titulo,
        contextoHierarquico: `${licao.titulo} · ${capitulo.titulo}`,
        trecho: licao.regraRapida.texto,
        moduloId: modulo.id,
        capituloId: capitulo.id,
        licaoId: licao.id,
        relevancia: destaqueTitulo ? 100 : 80,
      });
    }

    for (const vocab of licao.vocabulario) {
      const termoNorm = normalizarChaveOrdenacao(vocab.termo);
      const traducaoNorm = normalizarChaveOrdenacao(vocab.traducao);
      const idVocab = `vocab-${licao.id}-${termoNorm}`;
      if (!resultadosPorId.has(idVocab)) {
        if (termoNorm.includes(consulta) || traducaoNorm.includes(consulta)) {
          resultadosPorId.set(idVocab, {
            id: idVocab,
            tipo: 'VOCABULARIO',
            titulo: vocab.termo,
            contextoHierarquico: `${licao.titulo} · ${capitulo.titulo}`,
            trecho: vocab.traducao,
            moduloId: modulo.id,
            capituloId: capitulo.id,
            licaoId: licao.id,
            relevancia: termoNorm.includes(consulta) ? 82 : 76,
          });
        }
      }
    }

    const tituloLicNorm = normalizarChaveOrdenacao(licao.titulo);
    const subLicNorm = normalizarChaveOrdenacao(licao.subtitulo);
    const objNorm = normalizarChaveOrdenacao(licao.objetivo);
    const contNorm = normalizarChaveOrdenacao(licao.conteudo);
    const exemplosConcatenados = licao.exemplos
      .map((ex) => `${ex.ingles} ${ex.traducao}`)
      .join(' ');
    const exemplosNorm = normalizarChaveOrdenacao(exemplosConcatenados);

    if (
      tituloLicNorm.includes(consulta) ||
      subLicNorm.includes(consulta) ||
      objNorm.includes(consulta) ||
      contNorm.includes(consulta) ||
      exemplosNorm.includes(consulta)
    ) {
      const idLicao = `licao-${licao.id}`;
      let relevancia = 65;
      if (tituloLicNorm.includes(consulta)) relevancia = 90;
      else if (subLicNorm.includes(consulta)) relevancia = 78;

      resultadosPorId.set(idLicao, {
        id: idLicao,
        tipo: 'LICAO',
        titulo: licao.titulo,
        contextoHierarquico: `Módulo ${modulo.ordem} · Capítulo ${capitulo.ordem}`,
        trecho: licao.objetivo,
        moduloId: modulo.id,
        capituloId: capitulo.id,
        licaoId: licao.id,
        relevancia,
      });
    }
  }

  const ordemTipo: Record<ResultadoBusca['tipo'], number> = {
    REGRA_GRAMATICAL: 1,
    VOCABULARIO: 2,
    LICAO: 3,
  };

  return Array.from(resultadosPorId.values()).sort((a, b) => {
    if (b.relevancia !== a.relevancia) {
      return b.relevancia - a.relevancia;
    }
    return ordemTipo[a.tipo] - ordemTipo[b.tipo];
  });
}
