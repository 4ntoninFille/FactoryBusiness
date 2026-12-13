import { expect, test } from '@playwright/test';
import { AUTH_STATE, SEED_SHOPS, SEED_USER } from './fixtures';

test.use({ storageState: AUTH_STATE });

test.describe('portefeuille', () => {
  test('affiche les KPI et les boutiques du seed', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: `Bonjour ${SEED_USER.name}` })).toBeVisible();
    for (const label of [
      'CA · 30 jours',
      'Résultat net · 30 jours',
      'Budget du jour',
      'En attente de toi',
    ]) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
    const table = page.getByRole('table');
    for (const shop of SEED_SHOPS) {
      await expect(table.getByText(shop, { exact: true })).toBeVisible();
    }
  });

  test('bascule en vue cartes', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('tab', { name: 'Cartes' }).click();
    await expect(page.getByRole('table')).toHaveCount(0);
    for (const shop of SEED_SHOPS) {
      await expect(page.getByText(shop, { exact: true })).toBeVisible();
    }
  });

  test("l'action « Relire » ouvre les évolutions de la boutique", async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('row', { name: /lumiphane\.fr/ })
      .getByRole('link', { name: 'Relire' })
      .click();
    await expect(page).toHaveURL(/\/boutiques\/[\w-]+\?onglet=evolutions$/);
    await expect(page.getByRole('tab', { name: 'Évolutions du site' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('un clic sur une ligne ouvre le détail', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('row', { name: /quartierposter\.fr/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'quartierposter.fr' })).toBeVisible();
  });
});
