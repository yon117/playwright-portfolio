import { test, expect } from '@playwright/test';

const BASE = 'https://practice.expandtesting.com';

test.describe('Login', () => {

  test('login exitoso con credenciales válidas', async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.fill('#username', 'practice');
    await page.fill('#password', 'SuperSecretPassword!');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(`${BASE}/secure`);

    // ✅ Selector actualizado con las clases reales del sitio
    const flash = page.locator('#flash');
    await expect(flash).toBeVisible();
    await expect(flash).toContainText('You logged into a secure area!');
  });

  test('login fallido muestra mensaje de error', async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.fill('#username', 'usuario_falso');
    await page.fill('#password', 'clave_incorrecta');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(`${BASE}/login`);

    // ✅ Mismo id #flash pero con clase alert-danger para errores
    const error = page.locator('#flash');
    await expect(error).toBeVisible();
    await expect(error).toContainText('Your username is invalid!');
  });

});
