import { test, expect } from '@playwright/test';

const BASE = 'https://practice.expandtesting.com';

// ══════════════════════════════════════════════
// 1. FORMULARIOS — CHECKBOXES
// ══════════════════════════════════════════════
test.describe('Checkboxes', () => {

  test.beforeEach(async ({ page }) => {
    // Navegamos antes de cada prueba de este grupo
    await page.goto(`${BASE}/checkboxes`);
  });

  test('verificar estado inicial de los checkboxes', async ({ page }) => {
    const checkboxes = page.locator('input[type="checkbox"]');

    // Contamos cuántos checkboxes hay en la página
    const cantidad = await checkboxes.count();
    console.log(`Checkboxes encontrados: ${cantidad}`);

    // Verificamos que existen al menos 2
    expect(cantidad).toBeGreaterThanOrEqual(2);
  });

  test('activar el primer checkbox', async ({ page }) => {
    const primero = page.locator('input[type="checkbox"]').nth(0);

    // Guardamos si estaba marcado antes
    const estadoAntes = await primero.isChecked();

    // Hacemos click para cambiar el estado
    await primero.click({ force: true });

    // El estado debe ser el opuesto al inicial
    if (estadoAntes) {
      await expect(primero).not.toBeChecked();
    } else {
      await expect(primero).toBeChecked();
    }
  });

  test('marcar todos los checkboxes con check()', async ({ page }) => {
    const checkboxes = page.locator('input[type="checkbox"]');
    const cantidad = await checkboxes.count();

    // Iteramos sobre todos y los marcamos
    // count() nos da el total, nth(i) nos da cada uno por índice
    for (let i = 0; i < cantidad; i++) {
      await checkboxes.nth(i).check({ force: true });
      await expect(checkboxes.nth(i)).toBeChecked();
    }
  });

  test('desmarcar todos los checkboxes con uncheck()', async ({ page }) => {
    const checkboxes = page.locator('input[type="checkbox"]');
    const cantidad = await checkboxes.count();

    for (let i = 0; i < cantidad; i++) {
      await checkboxes.nth(i).uncheck({ force: true });
      await expect(checkboxes.nth(i)).not.toBeChecked();
    }
  });

});

// ══════════════════════════════════════════════
// 2. FORMULARIOS — DROPDOWN
// ══════════════════════════════════════════════
test.describe('Dropdown', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/dropdown`);
  });

  test('seleccionar opción por su label visible', async ({ page }) => {
    const select = page.locator('select').first();

    // selectOption({ label }) busca por el texto visible del <option>
    await select.selectOption({ label: 'Option 1' });
    await expect(select).toHaveValue('1');
  });

  test('seleccionar opción por su value', async ({ page }) => {
    const select = page.locator('select').first();

    // selectOption('valor') busca por el atributo value del <option>
    await select.selectOption('2');
    await expect(select).toHaveValue('2');
  });

  test('verificar que hay opciones disponibles', async ({ page }) => {
    const opciones = page.locator('select option');
    const cantidad = await opciones.count();

    // El dropdown debe tener más de 1 opción
    expect(cantidad).toBeGreaterThan(1);
    console.log(`Opciones en el dropdown: ${cantidad}`);
  });

});

// ══════════════════════════════════════════════
// 3. ALERTAS DE JAVASCRIPT
// ══════════════════════════════════════════════
test.describe('Alertas de JavaScript', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/js-dialogs`);
  });

  test('alert simple — solo botón Aceptar', async ({ page }) => {
    // REGLA DE ORO: registrar el listener ANTES de hacer click
    // Si lo haces después, la alerta aparece y desaparece sin capturarla
    page.once('dialog', async (dialog) => {
      console.log('Tipo:', dialog.type());     // "alert"
      console.log('Mensaje:', dialog.message());
      await dialog.accept();                   // Presiona OK
    });

    // Usamos el ID real del botón que encontramos inspeccionando el sitio
    await page.click('#js-alert');

    // El resultado aparece en la página después de cerrar el alert
    await expect(page.locator('#result')).toContainText('Alert');
  });

  test('confirm — click en OK', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      // dialog.type() → "confirm"
      await dialog.accept(); // OK
    });

    await page.click('#js-confirm');
    await expect(page.locator('#result')).toContainText('Ok');
  });

  test('confirm — click en Cancelar', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      await dialog.dismiss(); // Cancelar
    });

    await page.click('#js-confirm');
    await expect(page.locator('#result')).toContainText('Cancel');
  });

  test('prompt — escribir texto y aceptar', async ({ page }) => {
    const miTexto = 'Hola desde Playwright!';

    page.once('dialog', async (dialog) => {
      // dialog.type() → "prompt"
      await dialog.accept(miTexto); // accept() recibe el texto del prompt directamente
    });

    await page.click('#js-prompt');
    await expect(page.locator('#result')).toContainText(miTexto);
  });

  test('prompt — cancelar sin escribir nada', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      await dialog.dismiss(); // Cancelar sin escribir
    });

    await page.click('#js-prompt');
    // Al cancelar el prompt, el resultado es null
    await expect(page.locator('#result')).toContainText('null');
  });

});

// ══════════════════════════════════════════════
// 4. IFRAMES
// ══════════════════════════════════════════════
test.describe('Iframes', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE}/iframe`);
  });

  test('interactuar con formulario dentro del iframe', async ({ page }) => {
    // frameLocator() accede al contenido del <iframe>
    // El selector '#email-subscribe' es el id del elemento <iframe> en el HTML principal
    const frame = page.frameLocator('#email-subscribe');

    // Desde aquí usamos frame igual que page — mismos métodos, misma sintaxis
    const emailInput = frame.locator('#email');
    await expect(emailInput).toBeVisible();

    // Escribimos un email dentro del iframe
    await emailInput.fill('test@playwright.com');
    await expect(emailInput).toHaveValue('test@playwright.com');
  });

  test('hacer click en botón dentro del iframe', async ({ page }) => {
    const frame = page.frameLocator('#email-subscribe');

    // Llenamos el email
    await frame.locator('#email').fill('usuario@prueba.com');

    // Hacemos click en el botón de suscripción dentro del iframe
    await frame.locator('#btn-subscribe').click();

    // Verificamos el mensaje de éxito — también dentro del iframe
    const mensaje = frame.locator('#success-message');
    await expect(mensaje).toBeVisible();
    await expect(mensaje).toContainText('You are now subscribed!');
  });

});