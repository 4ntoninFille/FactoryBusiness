import { expect, test, type Page } from '@playwright/test';
import { AUTH_STATE } from './fixtures';

test.use({ storageState: AUTH_STATE });

async function openShop(page: Page, name: string) {
  await page.goto('/');
  await page.getByRole('row', { name: new RegExp(name.replace('.', '\\.')) }).click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

test.describe("détail d'une boutique", () => {
  test('les onglets suivent l’URL', async ({ page }) => {
    await openShop(page, 'postalemoi.fr');
    await expect(page.getByText('Ventes et dépenses')).toBeVisible();

    await page.getByRole('tab', { name: /Commandes/ }).click();
    await expect(page).toHaveURL(/onglet=commandes/);
    await expect(page.getByRole('columnheader', { name: 'Commande' })).toBeVisible();

    await page.getByRole('tab', { name: 'Dépenses' }).click();
    await expect(page).toHaveURL(/onglet=depenses/);
    await expect(page.getByRole('columnheader', { name: 'Fournisseur' })).toBeVisible();

    await page.getByRole('tab', { name: 'Réglages' }).click();
    await expect(page).toHaveURL(/onglet=reglages/);
    await expect(page.getByText('Plafond de dépense par jour')).toBeVisible();

    await page.reload();
    await expect(page.getByRole('tab', { name: 'Réglages' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('« Voir plus » charge la page suivante des commandes', async ({ page }) => {
    await openShop(page, 'postalemoi.fr');
    await page.getByRole('tab', { name: /Commandes/ }).click();
    const rows = page.getByRole('table').locator('tbody tr');
    await expect(rows).toHaveCount(50);
    await page.getByRole('button', { name: 'Voir plus' }).click();
    await expect(rows).toHaveCount(100);
  });

  test('mettre en pause puis relancer', async ({ page }) => {
    await openShop(page, 'minimoi3d.com');
    await page.getByRole('button', { name: 'Mettre en pause', exact: true }).click();
    await expect(page.getByText('minimoi3d.com est en pause')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Relancer' })).toBeVisible();

    await page.getByRole('button', { name: 'Relancer' }).click();
    await expect(page.getByText('minimoi3d.com est relancée')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mettre en pause', exact: true })).toBeVisible();
  });

  test('une boutique inconnue affiche « Boutique introuvable »', async ({ page }) => {
    await page.goto('/boutiques/00000000-0000-7000-8000-000000000000');
    await expect(page.getByText('Boutique introuvable')).toBeVisible();
  });
});
