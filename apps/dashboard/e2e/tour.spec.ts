import { expect, test, type Page } from '@playwright/test';
import { SEED_USER } from './fixtures';

/**
 * Visite guidée filmée des écrans, pour la relecture humaine d'une livraison.
 * Ignorée par défaut : `pnpm --filter @factory/dashboard test:e2e:tour`.
 */
test.skip(!process.env.E2E_TOUR, 'visite guidée seulement avec E2E_TOUR=1');
test.use({ video: { mode: 'on', size: { width: 1440, height: 900 } } });
test.setTimeout(180_000);

const PAUSE = 1_400;

/** Bandeau de légende incrusté dans la page (la vidéo n'a pas de son). */
async function caption(page: Page, text: string) {
  await page.evaluate((label) => {
    let el = document.getElementById('e2e-caption');
    if (!el) {
      el = document.createElement('div');
      el.id = 'e2e-caption';
      el.style.cssText =
        'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99999;' +
        'background:#0a0a0a;color:#fff;font:500 18px Inter,system-ui,sans-serif;' +
        'padding:12px 22px;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.25);pointer-events:none';
      document.body.appendChild(el);
    }
    el.textContent = label;
  }, text);
  await page.waitForTimeout(PAUSE);
}

test('visite guidée des écrans', async ({ page }) => {
  // Connexion
  await page.goto('/boutiques');
  await caption(page, 'Non connecté : redirection vers la connexion');
  await page.getByLabel('E-mail').pressSequentially(SEED_USER.email, { delay: 40 });
  await page.getByLabel('Mot de passe').pressSequentially(SEED_USER.password, { delay: 40 });
  await page.getByRole('button', { name: 'Se connecter' }).click();

  // Portefeuille
  await expect(page.getByRole('heading', { name: `Bonjour ${SEED_USER.name}` })).toBeVisible();
  await page.waitForTimeout(800);
  await caption(page, 'Portefeuille : KPI du workspace et boutiques');
  await caption(page, 'Seules les lignes qui attendent une action sont colorées');
  await page.getByRole('tab', { name: 'Cartes' }).click();
  await caption(page, 'Vue cartes');
  await page.getByRole('tab', { name: 'Tableau' }).click();
  await page.getByRole('columnheader', { name: /CA/ }).click();
  await caption(page, 'Tri par colonne');

  // Évolutions à relire
  await page
    .getByRole('row', { name: /lumiphane\.fr/ })
    .getByRole('link', { name: 'Relire' })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'lumiphane.fr' })).toBeVisible();
  await caption(page, '« Relire » ouvre directement les PR du site à valider');

  // Détail d'une boutique
  await page.getByRole('link', { name: 'Portefeuille' }).first().click();
  await page.getByRole('row', { name: /postalemoi\.fr/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'postalemoi.fr' })).toBeVisible();
  await page.waitForTimeout(800);
  await caption(page, "Détail d'une boutique : ventes et dépenses sur 8 semaines");
  await page.mouse.wheel(0, 500);
  await caption(page, "Infrastructure et dernières actions de l'agent");
  await page.mouse.wheel(0, -500);
  await page.getByRole('tab', { name: /Commandes/ }).click();
  await caption(page, 'Commandes, la plus récente en premier');
  await page.getByRole('button', { name: 'Voir plus' }).scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'Voir plus' }).click();
  await caption(page, '« Voir plus » charge la page suivante');
  await page.mouse.wheel(0, -100_000);
  await page.getByRole('tab', { name: 'Dépenses' }).click();
  await caption(page, 'Dépenses, chacune rattachée à la boutique');
  await page.getByRole('tab', { name: 'Réglages' }).click();
  await caption(page, 'Réglages : plafond du jour et seuil de validation');

  // Pause / relance
  await page.getByRole('link', { name: 'Portefeuille' }).first().click();
  await page.getByRole('row', { name: /minimoi3d\.com/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'minimoi3d.com' })).toBeVisible();
  await page.getByRole('button', { name: 'Mettre en pause', exact: true }).click();
  await caption(page, 'Mise en pause : vrai appel API, statut et toast');
  await page.getByRole('button', { name: 'Relancer' }).click();
  await caption(page, 'Et relance');

  // Palette de commandes
  await page.keyboard.press('ControlOrMeta+k');
  await caption(page, '⌘K : palette de commandes');
  await page.keyboard.type('lumi', { delay: 80 });
  await caption(page, 'Recherche d’une boutique');
  await page.keyboard.press('Escape');

  // Inscription d'un nouveau workspace
  await page.context().clearCookies();
  await page.goto('/inscription');
  await caption(page, 'Inscription : chaque compte a son propre workspace');
  await page.getByLabel('Prénom').pressSequentially('Camille', { delay: 40 });
  await page
    .getByLabel('E-mail')
    .pressSequentially(`tour-${Date.now()}@factory.local`, { delay: 20 });
  await page.getByLabel('Mot de passe').pressSequentially('court', { delay: 40 });
  await page.getByRole('button', { name: 'Créer mon workspace' }).click();
  await caption(page, 'Mot de passe trop court : message clair');
  await page.getByLabel('Mot de passe').fill('');
  await page.getByLabel('Mot de passe').pressSequentially('mot-de-passe-local', { delay: 30 });
  await page.getByRole('button', { name: 'Créer mon workspace' }).click();
  await expect(page.getByText('Pas encore de boutique')).toBeVisible();
  await caption(page, 'Nouveau workspace vide : aucune donnée des autres');
});
