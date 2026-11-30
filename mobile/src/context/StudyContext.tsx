import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ARVORE_CONTEUDO_PADRAO,
  type ArvoreConteudo,
} from '../services/contentTree.ts';
import {
  calcularIndicadoresProgresso,
  type ResumoProgressoGeral,
} from '../services/exerciseEngine.ts';
import {
  aplicarAberturaLicao,
  aplicarConclusaoAtividade,
  carregarEstadoPersistido,
  criarEstadoDemonstracaoPrototipo,
  criarEstadoInicialVazio,
  limparEstadoPersistido,
  salvarEstadoPersistido,
} from '../services/storageService.ts';
import type {
  ContextoExecucao,
  EstadoEstudoPersistido,
  Tentativa,
} from '../types/domain.ts';

interface StudyContextValue {
  arvore: ArvoreConteudo;
  estado: EstadoEstudoPersistido;
  resumo: ResumoProgressoGeral;
  carregando: boolean;
  erroPersistencia: string | null;
  registrarAberturaLicao: (licaoId: string) => Promise<void>;
  registrarConclusaoAtividade: (params: {
    execucaoId: string;
    contexto: ContextoExecucao;
    referenciaId: string;
    tentativasDaRodada: Tentativa[];
  }) => Promise<boolean>;
  carregarDadosDemonstracao: () => Promise<void>;
  limparProgressoLocal: () => Promise<void>;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const arvore = ARVORE_CONTEUDO_PADRAO;
  const [estado, setEstado] = useState<EstadoEstudoPersistido>(criarEstadoInicialVazio);
  const estadoRef = useRef<EstadoEstudoPersistido>(estado);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [erroPersistencia, setErroPersistencia] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const carregado = await carregarEstadoPersistido(AsyncStorage);
        if (ativo) {
          estadoRef.current = carregado;
          setEstado(carregado);
          setErroPersistencia(null);
        }
      } catch {
        if (ativo) {
          setErroPersistencia(
            'Não foi possível recuperar os registros salvos anteriormente no dispositivo.'
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    })();

    return () => {
      ativo = false;
    };
  }, []);

  const persistirNovoEstado = useCallback(
    async (novoEstado: EstadoEstudoPersistido): Promise<boolean> => {
      try {
        await salvarEstadoPersistido(AsyncStorage, novoEstado);
        estadoRef.current = novoEstado;
        setEstado(novoEstado);
        setErroPersistencia(null);
        return true;
      } catch {
        setErroPersistencia(
          'Falha ao salvar os dados localmente. Verifique o armazenamento disponível.'
        );
        return false;
      }
    },
    []
  );

  const registrarAberturaLicao = useCallback(
    async (licaoId: string) => {
      const atualizado = aplicarAberturaLicao(estadoRef.current, licaoId);
      await persistirNovoEstado(atualizado);
    },
    [persistirNovoEstado]
  );

  const registrarConclusaoAtividade = useCallback(
    async (params: {
      execucaoId: string;
      contexto: ContextoExecucao;
      referenciaId: string;
      tentativasDaRodada: Tentativa[];
    }): Promise<boolean> => {
      const atualizado = aplicarConclusaoAtividade(estadoRef.current, params);
      return persistirNovoEstado(atualizado);
    },
    [persistirNovoEstado]
  );

  const carregarDadosDemonstracao = useCallback(async () => {
    const demo = criarEstadoDemonstracaoPrototipo();
    await persistirNovoEstado(demo);
  }, [persistirNovoEstado]);

  const limparProgressoLocal = useCallback(async () => {
    try {
      await limparEstadoPersistido(AsyncStorage);
      const vazio = criarEstadoInicialVazio();
      estadoRef.current = vazio;
      setEstado(vazio);
      setErroPersistencia(null);
    } catch {
      setErroPersistencia('Não foi possível limpar os registros locais.');
    }
  }, []);

  const resumo = useMemo(
    () => calcularIndicadoresProgresso(arvore, estado),
    [arvore, estado]
  );

  const valor = useMemo<StudyContextValue>(
    () => ({
      arvore,
      estado,
      resumo,
      carregando,
      erroPersistencia,
      registrarAberturaLicao,
      registrarConclusaoAtividade,
      carregarDadosDemonstracao,
      limparProgressoLocal,
    }),
    [
      arvore,
      estado,
      resumo,
      carregando,
      erroPersistencia,
      registrarAberturaLicao,
      registrarConclusaoAtividade,
      carregarDadosDemonstracao,
      limparProgressoLocal,
    ]
  );

  return <StudyContext.Provider value={valor}>{children}</StudyContext.Provider>;
}

export function useStudy(): StudyContextValue {
  const ctx = useContext(StudyContext);
  if (!ctx) {
    throw new Error('useStudy deve ser utilizado dentro de um StudyProvider.');
  }
  return ctx;
}
