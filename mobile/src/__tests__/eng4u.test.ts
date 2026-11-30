import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ARVORE_CONTEUDO_PADRAO,
  validarConsistenciaConteudo,
} from '../services/contentTree.ts';
import {
  calcularIndicadoresProgresso,
  calcularPercentualAcertos,
  corrigirExercicio,
  embaralharFisherYates,
  normalizarRespostaLacuna,
  obterStatusLicao,
  prepararExercicioComAlternativasEmbaralhadas,
  selecionarExerciciosRevisaoCapitulo,
} from '../services/exerciseEngine.ts';
import {
  buscaBinariaPrefixoVocabulario,
  buscarNoConteudo,
} from '../services/searchEngine.ts';
import {
  aplicarAberturaLicao,
  aplicarConclusaoAtividade,
  carregarEstadoPersistido,
  criarArmazenamentoEmMemoria,
  criarEstadoDemonstracaoPrototipo,
  criarEstadoInicialVazio,
  salvarEstadoPersistido,
} from '../services/storageService.ts';

describe('ENG4U: Algoritmos, Estruturas de Dados e Regras de Negócio', () => {
  it('TA01: valida consistência do JSON e carrega árvore hierárquica (3 módulos, 6 capítulos, 12 lições)', () => {
    const erros = validarConsistenciaConteudo(ARVORE_CONTEUDO_PADRAO.documento);
    assert.deepEqual(erros, []);
    assert.equal(ARVORE_CONTEUDO_PADRAO.modulos.length, 3);
    assert.equal(ARVORE_CONTEUDO_PADRAO.todosCapitulos.length, 6);
    assert.equal(ARVORE_CONTEUDO_PADRAO.todasLicoes.length, 12);

    // Verifica ordenação léxica do índice de vocabulário para busca binária
    const chaves = ARVORE_CONTEUDO_PADRAO.vocabularioOrdenado.map(
      (v) => v.chaveNormalizada
    );
    const ordenadas = [...chaves].sort();
    assert.deepEqual(chaves, ordenadas);
  });

  it('TA02: encontra regra gramatical, vocabulário (via busca binária) e lição ao buscar "to be"', () => {
    const porBuscaBinaria = buscaBinariaPrefixoVocabulario(
      ARVORE_CONTEUDO_PADRAO.vocabularioOrdenado,
      'to be'
    );
    assert.ok(porBuscaBinaria.length >= 1);
    assert.equal(porBuscaBinaria[0].item.termo, 'to be');

    const resultados = buscarNoConteudo(ARVORE_CONTEUDO_PADRAO, 'to be');
    const tipos = new Set(resultados.map((r) => r.tipo));
    assert.ok(tipos.has('REGRA_GRAMATICAL'));
    assert.ok(tipos.has('VOCABULARIO'));
    assert.ok(tipos.has('LICAO'));
  });

  it('TA03: retorna lista vazia para termo ausente no conteúdo local', () => {
    const resultados = buscarNoConteudo(
      ARVORE_CONTEUDO_PADRAO,
      'termo-inexistente-xyz-999'
    );
    assert.equal(resultados.length, 0);
  });

  it('TA04 & TA05: corrige múltipla escolha pelo ID da alternativa (acerto e erro)', () => {
    const exe = ARVORE_CONTEUDO_PADRAO.exercicioPorId['exe-10'].exercicio;
    const acerto = corrigirExercicio(exe, 'alt-10-a');
    assert.equal(acerto.valida, true);
    assert.equal(acerto.correta, true);
    assert.equal(acerto.textoExibidoResposta, 'am');

    const erro = corrigirExercicio(exe, 'alt-10-c');
    assert.equal(erro.valida, true);
    assert.equal(erro.correta, false);
    assert.equal(erro.gabaritoTexto, 'am');
  });

  it('TA06, TA07 & TA08: corrige lacuna com normalização de espaços e caixa, preservando pontuação', () => {
    assert.equal(normalizarRespostaLacuna('   IS   '), 'is');
    assert.equal(normalizarRespostaLacuna('  does   NOT '), 'does not');

    const exe = ARVORE_CONTEUDO_PADRAO.exercicioPorId['exe-11'].exercicio;
    assert.equal(corrigirExercicio(exe, 'is').correta, true);
    assert.equal(corrigirExercicio(exe, '  IS ').correta, true);
    assert.equal(corrigirExercicio(exe, 'are').correta, false);
    // Pontuação extra não cadastrada no gabarito deve ser recusada (Seção 4)
    assert.equal(corrigirExercicio(exe, 'is.').correta, false);
  });

  it('TA09: rejeita resposta vazia ou apenas espaços sem registrar tentativa válida', () => {
    const exeMe = ARVORE_CONTEUDO_PADRAO.exercicioPorId['exe-10'].exercicio;
    const exeLac = ARVORE_CONTEUDO_PADRAO.exercicioPorId['exe-11'].exercicio;

    assert.equal(corrigirExercicio(exeMe, null).valida, false);
    assert.equal(corrigirExercicio(exeLac, '    ').valida, false);
  });

  it('TA11: calcula pontuação de 2 acertos em 3 questões como 67% e evita divisão por zero', () => {
    assert.equal(calcularPercentualAcertos(2, 3), 67);
    assert.equal(calcularPercentualAcertos(0, 0), null);
  });

  it('TA12, TA13 & TA14: gerencia progresso, novas tentativas, separação de revisão e persistência local', async () => {
    const storage = criarArmazenamentoEmMemoria();
    let estado = criarEstadoInicialVazio();

    assert.equal(obterStatusLicao(estado, 'lic-04'), 'NAO_INICIADA');

    // Abrir lição muda para EM_ANDAMENTO
    estado = aplicarAberturaLicao(estado, 'lic-04', '2026-11-30T12:00:00Z');
    assert.equal(obterStatusLicao(estado, 'lic-04'), 'EM_ANDAMENTO');

    // Concluir prática da lição muda para CONCLUIDA (2/3 = 67%)
    estado = aplicarConclusaoAtividade(estado, {
      execucaoId: 'exec-1',
      contexto: 'PRATICA_LICAO',
      referenciaId: 'lic-04',
      tentativasDaRodada: [
        {
          id: 't1',
          execucaoId: 'exec-1',
          contexto: 'PRATICA_LICAO',
          referenciaId: 'lic-04',
          exercicioId: 'exe-10',
          respostaEnviada: 'alt-10-a',
          textoExibidoResposta: 'am',
          correta: true,
          dataHora: '2026-11-30T12:01:00Z',
        },
        {
          id: 't2',
          execucaoId: 'exec-1',
          contexto: 'PRATICA_LICAO',
          referenciaId: 'lic-04',
          exercicioId: 'exe-11',
          respostaEnviada: 'are',
          textoExibidoResposta: 'are',
          correta: false,
          dataHora: '2026-11-30T12:01:10Z',
        },
        {
          id: 't3',
          execucaoId: 'exec-1',
          contexto: 'PRATICA_LICAO',
          referenciaId: 'lic-04',
          exercicioId: 'exe-12',
          respostaEnviada: 'alt-12-a',
          textoExibidoResposta: 'are',
          correta: true,
          dataHora: '2026-11-30T12:01:20Z',
        },
      ],
    });

    assert.equal(obterStatusLicao(estado, 'lic-04'), 'CONCLUIDA');

    // Nova tentativa com nota menor NÃO desfaz CONCLUIDA, mas atualiza última execução completa
    estado = aplicarConclusaoAtividade(estado, {
      execucaoId: 'exec-2',
      contexto: 'PRATICA_LICAO',
      referenciaId: 'lic-04',
      tentativasDaRodada: [
        {
          id: 't4',
          execucaoId: 'exec-2',
          contexto: 'PRATICA_LICAO',
          referenciaId: 'lic-04',
          exercicioId: 'exe-10',
          respostaEnviada: 'alt-10-a',
          textoExibidoResposta: 'am',
          correta: true,
          dataHora: '2026-11-30T12:05:00Z',
        },
        {
          id: 't5',
          execucaoId: 'exec-2',
          contexto: 'PRATICA_LICAO',
          referenciaId: 'lic-04',
          exercicioId: 'exe-11',
          respostaEnviada: 'is',
          textoExibidoResposta: 'is',
          correta: true,
          dataHora: '2026-11-30T12:05:10Z',
        },
        {
          id: 't6',
          execucaoId: 'exec-2',
          contexto: 'PRATICA_LICAO',
          referenciaId: 'lic-04',
          exercicioId: 'exe-12',
          respostaEnviada: 'alt-12-a',
          textoExibidoResposta: 'are',
          correta: true,
          dataHora: '2026-11-30T12:05:20Z',
        },
      ],
    });

    // Revisão de capítulo NÃO conclui automaticamente outras lições do capítulo
    estado = aplicarConclusaoAtividade(estado, {
      execucaoId: 'exec-rev-1',
      contexto: 'REVISAO_CAPITULO',
      referenciaId: 'cap-02',
      tentativasDaRodada: [
        {
          id: 'tr1',
          execucaoId: 'exec-rev-1',
          contexto: 'REVISAO_CAPITULO',
          referenciaId: 'cap-02',
          exercicioId: 'exe-07',
          respostaEnviada: 'alt-07-b',
          textoExibidoResposta: 'He',
          correta: false,
          dataHora: '2026-11-30T12:10:00Z',
        },
      ],
    });
    assert.equal(obterStatusLicao(estado, 'lic-03'), 'NAO_INICIADA');

    // Persistência local (salvar, encerrar e recarregar)
    await salvarEstadoPersistido(storage, estado);
    const recarregado = await carregarEstadoPersistido(storage);
    assert.equal(obterStatusLicao(recarregado, 'lic-04'), 'CONCLUIDA');
    assert.equal(recarregado.tentativas.length, 7);

    const indicadores = calcularIndicadoresProgresso(
      ARVORE_CONTEUDO_PADRAO,
      recarregado
    );
    assert.equal(indicadores.licoesConcluidas, 1);
    assert.equal(indicadores.mediaAcertosPercentual, 100);

    // Verifica estado demonstrativo (4/12 = 33%, média 75%)
    const demo = calcularIndicadoresProgresso(
      ARVORE_CONTEUDO_PADRAO,
      criarEstadoDemonstracaoPrototipo()
    );
    assert.equal(demo.licoesConcluidas, 4);
    assert.equal(demo.percentualConclusao, 33);
    assert.equal(demo.mediaAcertosPercentual, 75);
  });

  it('TA15 & TA16: seleciona revisão exclusivamente do capítulo sem repetição e embaralha preservando gabarito', () => {
    const cap02 = ARVORE_CONTEUDO_PADRAO.capituloPorId['cap-02'].capitulo;
    const idsPermitidos = new Set(
      cap02.licoes.flatMap((l) => l.exercicios.map((e) => e.id))
    );

    const sorteados = selecionarExerciciosRevisaoCapitulo(cap02, 3, () => 0.1);
    assert.equal(sorteados.length, 3);

    const idsSorteados = new Set(sorteados.map((e) => e.id));
    assert.equal(idsSorteados.size, 3);
    for (const id of idsSorteados) {
      assert.ok(idsPermitidos.has(id));
    }

    // Verifica que Fisher-Yates não altera gabarito nem muta original
    const original = ARVORE_CONTEUDO_PADRAO.exercicioPorId['exe-10'].exercicio;
    const ordemOriginalIds = original.alternativas.map((a) => a.id);
    const embaralhado = prepararExercicioComAlternativasEmbaralhadas(
      original,
      () => 0.0
    );

    assert.deepEqual(
      original.alternativas.map((a) => a.id),
      ordemOriginalIds
    );
    assert.equal(corrigirExercicio(embaralhado, 'alt-10-a').correta, true);
    assert.equal(embaralharFisherYates([1, 2, 3, 4], () => 0.25).length, 4);
  });
});
