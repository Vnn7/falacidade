export const PONTOS_POR_REPORTE = 10;
export type ParticipanteRanking = {
  idNotificante: string; reportes: number; pontos: number; posicao: number;
};

export function calcularRanking(reportes: { id: string; idNotificante: string }[]): ParticipanteRanking[] {
  const autores = new Map<string, number>();
  const contados = new Set<string>();
  for (const reporte of reportes) {
    if (!reporte.idNotificante.trim() || contados.has(reporte.id)) continue;
    contados.add(reporte.id);
    autores.set(reporte.idNotificante, (autores.get(reporte.idNotificante) ?? 0) + 1);
  }
  const lista = [...autores].map(([idNotificante, quantidade]) => ({
    idNotificante, reportes: quantidade, pontos: quantidade * PONTOS_POR_REPORTE, posicao: 0,
  })).sort((a, b) => b.pontos - a.pontos || a.idNotificante.localeCompare(b.idNotificante));
  lista.forEach((item, indice) => {
    item.posicao = indice > 0 && item.pontos === lista[indice - 1].pontos
      ? lista[indice - 1].posicao : indice + 1;
  });
  return lista;
}
