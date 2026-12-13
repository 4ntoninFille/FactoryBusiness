import { expect, test } from '@playwright/test';
import { SEED_USER } from './fixtures';

test.describe('connexion', () => {
  test('une page protégée renvoie vers la connexion puis y revient', async ({ page }) => {
    await page.goto('/commandes');
    await expect(page).toHaveURL(/\/connexion\?suite=%2Fcommandes$/);
    await expect(page.getByRole('heading', { name: 'Content de te revoir' })).toBeVisible();

    await page.getByLabel('E-mail').fill(SEED_USER.email);
    await page.getByLabel('Mot de passe').fill(SEED_USER.password);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL('/commandes');
  });

  test('un mauvais mot de passe affiche une erreur', async ({ page }) => {
    await page.goto('/connexion');
    await page.getByLabel('E-mail').fill(SEED_USER.email);
    await page.getByLabel('Mot de passe').fill('pas-le-bon-mot-de-passe');
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page.getByText('E-mail ou mot de passe incorrect.')).toBeVisible();
    await expect(page).toHaveURL(/\/connexion/);
  });

  test('un suite= externe est ignoré (pas de redirection ouverte)', async ({ page }) => {
    await page.goto('/connexion?suite=https://exemple.com');
    await page.getByLabel('E-mail').fill(SEED_USER.email);
    await page.getByLabel('Mot de passe').fill(SEED_USER.password);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page).toHaveURL('/');
  });

  test("l'inscription crée un workspace vide et isolé", async ({ page }) => {
    const email = `e2e-${Date.now()}@factory.local`;
    await page.goto('/connexion');
    await page.getByRole('link', { name: 'En créer un' }).click();
    await expect(page).toHaveURL('/inscription');

    await page.getByLabel('Prénom').fill('Testeur');
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Mot de passe').fill('court');
    await page.getByRole('button', { name: 'Créer mon workspace' }).click();
    await expect(page.getByText(/au moins 10 caractères/)).toBeVisible();

    await page.getByLabel('Mot de passe').fill('e2e-mot-de-passe-local');
    await page.getByRole('button', { name: 'Créer mon workspace' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: 'Bonjour Testeur' })).toBeVisible();
    await expect(page.getByText('Pas encore de boutique')).toBeVisible();
  });
});
