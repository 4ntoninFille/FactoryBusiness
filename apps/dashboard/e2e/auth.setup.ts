import { expect, test as setup } from '@playwright/test';
import { AUTH_STATE, SEED_USER } from './fixtures';

setup('se connecter avec le compte du seed', async ({ page }) => {
  await page.goto('/connexion');
  await page.getByLabel('E-mail').fill(SEED_USER.email);
  await page.getByLabel('Mot de passe').fill(SEED_USER.password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL('/');
  await page.context().storageState({ path: AUTH_STATE });
});
