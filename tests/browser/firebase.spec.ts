import { test, expect } from '@playwright/test';
import { prepararTiles } from './map-tiles';

test.beforeEach(prepararTiles);

const firestoreLocal = 'http://' + (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080');

test('conta real no emulador cria dois reportes, atualiza ao voltar e lista por data/autor', async ({ page, request }) => {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  await page.goto('/');
  await expect(page.getByText('O Firebase ainda precisa ser configurado para ativar o login e os reportes.')).not.toBeVisible();
  await page.getByLabel('E-mail', { exact: true }).fill('teste-' + Date.now() + '@exemplo.com');
  await page.getByLabel('Senha', { exact: true }).fill('senha-local-123');
  await page.getByText('Criar conta', { exact: true }).click();
  await expect(page.getByText('Cada reporte faz a diferença')).toBeVisible({ timeout: 15000 });
  await page.reload();
  await expect(page.getByText('Buscando sua localização...')).not.toBeVisible();

  for (const titulo of ['Primeiro reporte do teste', 'Segundo reporte do teste']) {
    await page.getByLabel('Novo reporte', { exact: true }).click();
    await page.getByLabel('Título do reporte').fill(titulo);
    await page.getByLabel('Descrição do reporte').fill('Descrição criada pelo teste automatizado.');
    await page.getByText('Iluminação', { exact: true }).click();
    await page.getByRole('button', { name: 'Enviar reporte', exact: true }).click();
    await expect(page.getByText('Reporte enviado!', { exact: true })).toBeVisible({ timeout: 15000 });
    await page.getByText('Voltar ao mapa', { exact: true }).click();
  }
  await expect(page.getByText('2 reporte(s) encontrado(s).')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Mapa de reportes' })).toBeVisible();
  const pinos = page.locator('.leaflet-marker-icon');
  await expect(pinos).toHaveCount(2);
  await page.getByText('Resolvido', { exact: true }).click();
  await expect(pinos).toHaveCount(0);
  await page.getByText('Todos', { exact: true }).click();
  await expect(pinos).toHaveCount(2);
  await page.getByPlaceholder('Buscar título ou endereço...').fill('Segundo');
  await expect(pinos).toHaveCount(1);
  await pinos.last().click();
  await page.getByRole('button', { name: 'Ver detalhes do reporte', exact: true }).click();
  await expect(page.getByText('Identificador:', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await page.getByPlaceholder('Buscar título ou endereço...').fill('');
  await expect(pinos).toHaveCount(2);
  await page.getByRole('button', { name: 'Mostrar todos os pinos', exact: true }).click();
  await page.getByText('Ver reportes', { exact: true }).click();
  const cartoes = page.getByRole('button', { name: /^Ver reporte:/ });
  await expect(cartoes).toHaveCount(2);
  await expect(cartoes.nth(0)).toContainText('Segundo reporte do teste');
  await expect(cartoes.nth(1)).toContainText('Primeiro reporte do teste');
  await page.getByText('Meus reportes', { exact: true }).click();
  await expect(cartoes).toHaveCount(2);
  await page.getByLabel('Atualizar reportes').click();
  await expect(cartoes).toHaveCount(2);

  const resposta = await request.get(firestoreLocal + '/v1/projects/demo-falaa-buraco/databases/(default)/documents/ocorrencias');
  expect(resposta.ok()).toBeTruthy();
  const { documents } = await resposta.json();
  expect(documents).toHaveLength(2);
  for (const documento of documents) {
    expect(documento.fields.status.stringValue).toBe('aberto');
    expect(documento.fields.tipo.stringValue).toBe('iluminacao');
    expect(Number(documento.fields.latitude.doubleValue)).toBe(-15.6);
    expect(Number(documento.fields.longitude.doubleValue)).toBe(-56.1);
    expect(documento.fields.idNotificante.stringValue).toBeTruthy();
    expect(documento.fields.criadoEm.timestampValue).toBeTruthy();
  }
  await page.screenshot({ path: 'test-results/lista-emulador.png', fullPage: true });
  await cartoes.nth(0).click();
  await expect(page.getByText('Identificador:', { exact: false })).toBeVisible();

  await page.goto('/ranking');
  await expect(page.getByText('Sua posição: 1º · 20 pontos', { exact: true })).toBeVisible();
  await expect(page.getByText('Você', { exact: true })).toBeVisible();
  await expect(page.getByText('2 reportes enviados', { exact: true })).toBeVisible();

  const writes = Array.from({ length: 501 }, (_, indice) => ({ update: {
    name: 'projects/demo-falaa-buraco/databases/(default)/documents/ocorrencias/ranking-' + String(indice).padStart(4, '0'),
    fields: {
      titulo: { stringValue: 'Reporte de teste do ranking' },
      idNotificante: { stringValue: 'segundo-autor-local' },
      status: { stringValue: indice % 2 ? 'resolvido' : 'aberto' },
      latitude: { doubleValue: -15.6 }, longitude: { doubleValue: -56.1 },
    },
  } }));
  for (let inicio = 0; inicio < writes.length; inicio += 500) {
    const lote = await request.post(firestoreLocal + '/v1/projects/demo-falaa-buraco/databases/(default)/documents:commit', {
      headers: { Authorization: 'Bearer owner' }, data: { writes: writes.slice(inicio, inicio + 500) },
    });
    expect(lote.ok()).toBeTruthy();
  }
  await page.getByRole('button', { name: 'Atualizar ranking', exact: true }).click();
  await expect(page.getByText('5010 pts', { exact: true })).toBeVisible();
  await expect(page.getByText('Sua posição: 2º · 20 pontos', { exact: true })).toBeVisible();
  await page.goto('/mapa');
  await page.getByRole('tab', { name: /Ranking/ }).click();
  await expect(page.getByText('5010 pts', { exact: true })).toBeVisible();
  await page.screenshot({ path: 'test-results/ranking.png', fullPage: true });
  expect(erros).toEqual([]);
});

test('ranking vazio oferece participação sem inventar pontuação', async ({ page, request }) => {
  const limpeza = await request.delete(firestoreLocal + '/emulator/v1/projects/demo-falaa-buraco/databases/(default)/documents');
  expect(limpeza.ok()).toBeTruthy();
  await page.goto('/ranking');
  await expect(page.getByText('Nenhum participante ainda. O primeiro reporte começa o ranking.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Entrar para participar', exact: true })).toBeVisible();
  await expect(page.getByText('0 pts', { exact: true })).not.toBeVisible();
});
