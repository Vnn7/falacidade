import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { calcularRanking } from '../services/dados-ranking';

test('ranking soma por autor, ordena e não depende do limite de 50 do mapa', () => {
  const reportes = Array.from({ length: 65 }, (_, i) => ({ id: String(i), idNotificante: 'a' }));
  assert.deepEqual(calcularRanking([...reportes, { id: 'outro', idNotificante: 'b' }]), [
    { idNotificante: 'a', reportes: 65, pontos: 650, posicao: 1 },
    { idNotificante: 'b', reportes: 1, pontos: 10, posicao: 2 },
  ]);
});
test('empates compartilham posição e têm ordem estável', () => {
  const ranking = calcularRanking([
    { id: 'b1', idNotificante: 'b' }, { id: 'b2', idNotificante: 'b' },
    { id: 'a1', idNotificante: 'a' }, { id: 'a2', idNotificante: 'a' },
    { id: 'c1', idNotificante: 'c' },
  ]);
  assert.deepEqual(ranking.map(({ idNotificante, posicao }) => [idNotificante, posicao]), [['a', 1], ['b', 1], ['c', 3]]);
});
test('ranking vazio, autores ausentes e documentos repetidos não geram pontos indevidos', () => {
  assert.deepEqual(calcularRanking([]), []);
  assert.deepEqual(calcularRanking([
    { id: '1', idNotificante: '' }, { id: '2', idNotificante: '  ' },
    { id: '3', idNotificante: 'a' }, { id: '3', idNotificante: 'a' },
  ]), [{ idNotificante: 'a', reportes: 1, pontos: 10, posicao: 1 }]);
});
