import { collection, documentId, getDocs, limit, orderBy, query, startAfter,
  type QueryDocumentSnapshot } from 'firebase/firestore';
import { exigirBanco } from '@/firebase-config';
import { converterOcorrencia } from './dados-reporte';
import { calcularRanking } from './dados-ranking';

export async function buscarRanking() {
  const colecao = collection(exigirBanco(), 'ocorrencias');
  const reportes: { id: string; idNotificante: string }[] = [];
  let ultimo: QueryDocumentSnapshot | undefined;
  while (true) {
    const pagina = await getDocs(query(colecao, orderBy(documentId()),
      ...(ultimo ? [startAfter(ultimo)] : []), limit(500)));
    for (const documento of pagina.docs) {
      const reporte = converterOcorrencia(documento.id, documento.data());
      if (reporte) reportes.push(reporte);
    }
    if (pagina.size < 500) break;
    ultimo = pagina.docs[pagina.size - 1];
  }
  return calcularRanking(reportes);
}
