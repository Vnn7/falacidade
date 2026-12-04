import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import type { ParticipanteRanking } from '@/services/dados-ranking';
import { buscarRanking } from '@/services/ranking';
import { mensagemDoErro } from '@/services/erros';

export function useRanking() {
  const [ranking, setRanking] = useState<ParticipanteRanking[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const geracao = useRef(0);
  const focada = useRef(false);
  const recarregar = useCallback(async () => {
    if (!focada.current) return;
    const atual = ++geracao.current;
    setCarregando(true); setErro(null);
    try {
      const lista = await buscarRanking();
      if (atual === geracao.current) setRanking(lista);
    } catch (falha) {
      if (atual === geracao.current) { setRanking([]); setErro(mensagemDoErro(falha)); }
    } finally {
      if (atual === geracao.current) setCarregando(false);
    }
  }, []);
  useFocusEffect(useCallback(() => {
    focada.current = true;
    void recarregar();
    return () => { focada.current = false; geracao.current += 1; };
  }, [recarregar]));
  return { ranking, carregando, erro, recarregar };
}
