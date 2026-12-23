import { expect, test } from '@playwright/test'
import { evaluarContraste } from '../src/lib/contraste.js'

/**
 * Abre la app y espera a que el preview y las fuentes estén listos: sin eso,
 * la exportación PNG puede capturar un fallback antes de que carguen las web.
 *
 * @param {import('@playwright/test').Page} page
 */
async function abrirApp(page) {
  await page.goto('/')
  await page.locator('article.visualizador').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}

/**
 * Abre una sección plegable del editor solo si todavía está cerrada.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} nombre
 */
async function abrirSeccion(page, nombre) {
  const boton = page.getByRole('button', { name: nombre, exact: true })
  if ((await boton.getAttribute('aria-expanded')) === 'false') {
    await boton.click()
  }
}

/**
 * Abre una sección plegable de la pantalla de paletas solo si está cerrada.
 * Se limita a `main` porque la barra lateral tiene el botón "Constructor de
 * paletas" y así no se confunde con las secciones de la pantalla.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string | RegExp} nombre
 */
async function abrirSeccionPaleta(page, nombre) {
  const opciones =
    typeof nombre === 'string'
      ? { name: nombre, exact: true }
      : { name: nombre }
  const boton = page.getByRole('main').getByRole('button', opciones)
  if ((await boton.getAttribute('aria-expanded')) === 'false') {
    await boton.click()
  }
}

/**
 * Cambia un input de color con los eventos nativos que React escucha. El
 * setter del prototipo evita que el value tracker de React descarte el cambio.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} etiqueta
 * @param {string} valor
 */
async function cambiarColor(page, etiqueta, valor) {
  await page
    .getByLabel(etiqueta, { exact: true })
    .evaluate((elemento, color) => {
      const input = /** @type {HTMLInputElement} */ (elemento)
      const descriptor = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )
      descriptor?.set?.call(input, color)
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
    }, valor)
}

/**
 * @param {string} rgb color computado por el navegador ("rgb(r, g, b)")
 * @returns {string}
 */
function rgbAHex(rgb) {
  const canales = (rgb.match(/\d+/g) ?? []).map(Number)
  return `#${canales
    .map((canal) => canal.toString(16).padStart(2, '0'))
    .join('')}`
}

/**
 * Dispara la descarga y devuelve el archivo y sus bytes.
 *
 * @param {import('@playwright/test').Page} page
 */
async function descargarPng(page) {
  const esperaDescarga = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar imagen' }).click()
  const download = await esperaDescarga
  const stream = await download.createReadStream()

  /** @type {Buffer[]} */
  const trozos = []
  for await (const trozo of stream) trozos.push(trozo)

  return { download, png: Buffer.concat(trozos) }
}

test('capturas de regresión visual del preview', async ({ page }) => {
  await abrirApp(page)
  const preview = page.locator('article.visualizador').first()

  // el scroll solo acepta píxeles enteros, así que si el borde superior del
  // preview queda en una fracción el texto se rasteriza en una fase distinta
  // según el alto del editor y el snapshot falla sin cambios reales. Un margen
  // mínimo deja el borde en un píxel entero: la captura arranca justo en el
  // borde y deja de depender de lo que haya arriba.
  const alinearPreview = () =>
    preview.evaluate((elemento) => {
      elemento.scrollIntoView({ block: 'start' })
      elemento.style.marginTop = '0px'
      const { top } = elemento.getBoundingClientRect()
      elemento.style.marginTop = `${Math.round(top) - top}px`
    })

  // sin cambios: el snapshot por defecto protege tipografía, colores y
  // espaciado del bloque base
  await alinearPreview()
  await expect(preview).toHaveScreenshot('preview-default.png')

  // tema claro + degradado: cubre variables, fondo y relleno del texto
  await page.getByLabel('Temas:').selectOption('editorial')
  await abrirSeccion(page, 'Selección y degradado')
  await page.getByLabel('Degradado de texto').selectOption('degradado')
  await alinearPreview()
  await expect(preview).toHaveScreenshot('preview-editorial-degradado.png')
})

test('las secciones de configuración se abren y cierran al hacer click', async ({
  page,
}) => {
  await abrirApp(page)
  const tipografia = page.getByRole('button', {
    name: 'Tipografía',
    exact: true,
  })

  await expect(tipografia).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByLabel('Fuente', { exact: true })).toBeHidden()

  await tipografia.click()
  await expect(tipografia).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByLabel('Fuente', { exact: true })).toBeVisible()

  await tipografia.click()
  await expect(tipografia).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByLabel('Fuente', { exact: true })).toBeHidden()
})

test('todos los controles comparten tipografía, alto y radio', async ({
  page,
}) => {
  await abrirApp(page)
  await abrirSeccion(page, 'Tipografía')

  // una muestra de cada zona: header, temas, deshacer, inputs, preview y código
  const controles = [
    page.getByLabel('Idioma'),
    page.getByLabel('Temas:'),
    page.getByRole('button', { name: 'Restablecer estilos' }),
    page.getByRole('button', { name: 'Deshacer' }),
    page.getByLabel('Guardar tema actual'),
    page.getByLabel('Fuente', { exact: true }),
    page.getByLabel('Tamaño (rem)'),
    page.getByLabel('Color letra', { exact: true }),
    page.getByRole('button', { name: 'Descargar imagen' }),
    page.getByRole('button', { name: /Descargar \.html/ }),
    page.getByRole('button', { name: 'Compartir' }),
  ]

  for (const control of controles) {
    await expect(control).toHaveCSS('font-size', '16px')
    await expect(control).toHaveCSS('height', '32px')
    await expect(control).toHaveCSS('border-radius', '8px')
    await expect(control).toHaveCSS('border-style', 'solid')

    const familia = await control.evaluate(
      (elemento) => getComputedStyle(elemento).fontFamily,
    )
    expect(familia).toContain('system-ui')
  }
})

test('el preview y el snippet comparten variables y estado', async ({
  page,
}) => {
  await abrirApp(page)
  const preview = page.locator('article.visualizador').first()

  await abrirSeccion(page, 'Bloque')
  await cambiarColor(page, 'Color letra', '#123456')
  await cambiarColor(page, 'Color fondo', '#ffffff')

  // CSS computado real, no el style inline que ya cubre jsdom
  await expect(preview).toHaveCSS('color', 'rgb(18, 52, 86)')
  await expect(preview).toHaveCSS('background-color', 'rgb(255, 255, 255)')

  await abrirSeccion(page, 'Selección y degradado')
  await page.getByLabel('Degradado de texto').selectOption('degradado')
  await expect(preview).toHaveClass(/visualizador-degradado/)
  expect(
    await preview.evaluate((el) => el.style.getPropertyValue('--degradado')),
  ).toBe('linear-gradient(135deg, #F0F8FF, #2D5AAD)')
  await expect(preview.locator('h2')).toHaveCSS(
    'background-image',
    /linear-gradient/,
  )

  const codigo = (await page.locator('pre').textContent()) ?? ''
  expect(codigo).toContain('color: #123456;')
  expect(codigo).toContain('background: #ffffff;')
  expect(codigo).toContain(
    'background-image: linear-gradient(135deg, #F0F8FF, #2D5AAD);',
  )
})

test('usa los colores de la paleta seleccionada en los campos de color', async ({
  page,
}) => {
  await abrirApp(page)
  const preview = page.locator('article.visualizador').first()

  await abrirSeccion(page, 'Bloque')
  await cambiarColor(page, 'Color letra', '#123456')

  // la paleta seleccionada por defecto aporta su complementario
  await page
    .getByRole('button', { name: 'Usar #00FFFF en Color fondo' })
    .click()

  await expect(preview).toHaveCSS('color', 'rgb(18, 52, 86)')
  await expect(preview).toHaveCSS('background-color', 'rgb(0, 255, 255)')
  await expect(page.getByLabel('Color fondo', { exact: true })).toHaveValue(
    '#00ffff',
  )

  // ya no se crean paletas desde el campo: solo paleta + input de color
  await expect(
    page.getByRole('button', { name: /Crear paleta nueva/ }),
  ).toHaveCount(0)
})

test('la paleta genera variables CSS actualizadas con el disco', async ({
  page,
}) => {
  await abrirApp(page)

  await page.getByRole('button', { name: 'Constructor de paletas' }).click()

  const salida = page.locator('article.salida-codigo')
  await expect(
    salida.getByRole('heading', { name: 'Código de la paleta' }),
  ).toBeVisible()
  await expect(salida.locator('pre')).toContainText('--color-base: #FF0000;')
  await expect(salida.locator('pre')).toContainText(
    '--color-complementario: #00FFFF;',
  )

  await page.getByRole('slider', { name: 'Color base' }).press('ArrowRight')

  await expect(salida.locator('pre')).toContainText('--color-base: #FF0800;')
  await expect(salida.locator('pre')).toContainText(
    '--color-complementario: #00F7FF;',
  )
})

test('el brillo permite oscurecer la paleta', async ({ page }) => {
  await abrirApp(page)

  await page.getByRole('button', { name: 'Constructor de paletas' }).click()

  const salida = page.locator('article.salida-codigo')
  await expect(salida.locator('pre')).toContainText('--color-base: #FF0000;')

  const brillo = page.getByLabel('Brillo', { exact: true })
  expect(await brillo.inputValue()).toBe('100')
  await brillo.fill('50')

  await expect(salida.locator('pre')).toContainText('--color-base: #800000;')
  await expect(salida.locator('pre')).toContainText(
    '--color-complementario: #008080;',
  )
})

test('cada color generado ajusta su brillo por separado', async ({ page }) => {
  await abrirApp(page)

  await page.getByRole('button', { name: 'Constructor de paletas' }).click()
  await page.getByLabel('Armonía').selectOption('triadico')

  const salida = page.locator('article.salida-codigo')
  const primerColor = page.getByLabel('Brillo de Triádico 1')
  expect(await primerColor.inputValue()).toBe('100')

  await primerColor.fill('50')

  await expect(salida.locator('pre')).toContainText('--color-base: #FF0000;')
  await expect(salida.locator('pre')).toContainText(
    '--color-triada-1: #008000;',
  )
  await expect(salida.locator('pre')).toContainText(
    '--color-triada-2: #0000FF;',
  )

  // el segundo color conserva su propio brillo
  expect(await page.getByLabel('Brillo de Triádico 2').inputValue()).toBe('100')
})

test('cada color generado ajusta su saturación por separado', async ({
  page,
}) => {
  await abrirApp(page)

  await page.getByRole('button', { name: 'Constructor de paletas' }).click()
  await page.getByLabel('Armonía').selectOption('triadico')

  const salida = page.locator('article.salida-codigo')
  const primerColor = page.getByLabel('Saturación de Triádico 1')
  expect(await primerColor.inputValue()).toBe('100')

  await primerColor.fill('0')

  await expect(salida.locator('pre')).toContainText('--color-base: #FF0000;')
  await expect(salida.locator('pre')).toContainText(
    '--color-triada-1: #FFFFFF;',
  )
  await expect(salida.locator('pre')).toContainText(
    '--color-triada-2: #0000FF;',
  )
  expect(await page.getByLabel('Saturación de Triádico 2').inputValue()).toBe(
    '100',
  )
})

test('los presets, el hex y el historial actualizan la paleta', async ({
  page,
}) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()

  const salida = page.locator('article.salida-codigo')
  const guardar = page.getByRole('button', { name: 'Guardar paleta' })
  await expect(guardar).toBeDisabled()

  await page.getByLabel('Paleta:').selectOption('esmeralda')
  await expect(salida.locator('pre')).toContainText('--color-base: #1DB954;')
  await expect(guardar).toBeEnabled()

  await page.getByRole('button', { name: 'Deshacer' }).click()
  await expect(salida.locator('pre')).toContainText('--color-base: #FF0000;')

  await page.getByLabel('Color base hexadecimal').fill('#00FF00')
  await page.getByLabel('Color base hexadecimal').press('Enter')
  await expect(salida.locator('pre')).toContainText('--color-base: #00FF00;')
})

test('copia los formatos de color de las tarjetas', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()

  const casos = [
    ['HEX', '#FF0000'],
    ['RGB', 'rgb(255, 0, 0)'],
    ['HSL', 'hsl(0, 100%, 50%)'],
  ]

  for (const [formato, valor] of casos) {
    await page
      .getByRole('button', { name: `Copiar ${formato} de Seleccionado` })
      .click()

    await expect(page.getByText('Color copiado')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      valor,
    )
  }
})

test('los filtros de paleta aleatoria comparten el estilo de controles', async ({
  page,
}) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()
  await abrirSeccionPaleta(page, 'Paleta aleatoria')

  const controles = [
    page.getByLabel('Filtro de paleta'),
    page.getByLabel('Contraste mínimo'),
  ]

  for (const control of controles) {
    await expect(control).toHaveCSS('font-size', '16px')
    await expect(control).toHaveCSS('height', '32px')
    await expect(control).toHaveCSS('border-radius', '8px')
    await expect(control).toHaveCSS('border-style', 'solid')
    await expect(control).toHaveCSS('background-color', 'rgb(29, 29, 29)')
  }
})

test('los controles de paletas se agrupan como los del editor', async ({
  page,
}) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()

  const mismaFila = async (...locators) => {
    const cajas = await Promise.all(locators.map((l) => l.boundingBox()))
    for (const caja of cajas) expect(caja).not.toBeNull()
    const centros = cajas.map((caja) => (caja ? caja.y + caja.height / 2 : 0))
    for (const centro of centros) {
      expect(Math.abs(centro - centros[0])).toBeLessThan(8)
    }
  }

  await mismaFila(
    page.getByLabel('Paleta:'),
    page.getByRole('button', { name: 'Restablecer paleta' }),
  )

  await page.getByLabel('Armonía').selectOption('triadico')
  await page.getByLabel('Guardar paleta actual').fill('Prueba')
  await page.getByRole('button', { name: 'Guardar paleta' }).click()

  const misPaletas = page.getByRole('button', { name: /^Mis paletas/ })
  await expect(misPaletas).toBeVisible()
  await mismaFila(
    page.getByLabel('Paleta:'),
    misPaletas,
    page.getByRole('button', { name: 'Restablecer paleta' }),
  )
  await mismaFila(
    page.getByRole('button', { name: 'Deshacer' }),
    page.getByRole('button', { name: 'Rehacer' }),
    page.getByLabel('Guardar paleta actual'),
    page.getByRole('button', { name: 'Guardar paleta' }),
  )

  await misPaletas.click()
  const dialogo = page.getByRole('dialog', { name: 'Mis paletas' })
  await expect(dialogo).toBeVisible()
  await expect(
    dialogo.getByRole('button', { name: 'Prueba', exact: true }),
  ).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(dialogo).toBeHidden()
  await expect(misPaletas).toBeFocused()
})

test('la matriz avisa los pares que no alcanzan AA', async ({ page }) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()
  await abrirSeccionPaleta(page, 'Contraste de la paleta')

  await expect(
    page.getByRole('table', { name: 'Matriz de contraste de la paleta' }),
  ).toBeVisible()
  await expect(page.getByText('1 par no alcanza AA (4.5:1).')).toBeVisible()
})

test('la paleta aplicada se descarga como PNG', async ({ page }) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()

  const esperaDescarga = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Descargar imagen' }).click()
  const download = await esperaDescarga
  const stream = await download.createReadStream()

  /** @type {Buffer[]} */
  const trozos = []
  for await (const trozo of stream) trozos.push(trozo)
  const png = Buffer.concat(trozos)

  expect(download.suggestedFilename()).toBe('estila-tu-paleta.png')
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
})

test('los roles semánticos se exportan y se aplican al editor', async ({
  page,
}) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()
  await abrirSeccionPaleta(page, 'Roles semánticos')

  await page.getByLabel('Color para Fondo').selectOption('1')
  await page.getByLabel('Color para Texto').selectOption('0')
  const salida = page.locator('article.salida-codigo')
  await expect(salida.locator('pre')).toContainText('--color-fondo: #00FFFF;')
  await expect(salida.locator('pre')).toContainText('--color-texto: #FF0000;')

  await page
    .getByRole('button', { name: 'Aplicar roles al editor de texto' })
    .click()
  const preview = page.locator('article.visualizador').first()
  await expect(preview).toHaveCSS('background-color', 'rgb(0, 255, 255)')
  await expect(preview).toHaveCSS('color', 'rgb(255, 0, 0)')
})

test('las escalas tonales se ven y se exportan en el CSS', async ({ page }) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()
  await abrirSeccionPaleta(page, 'Escalas tonales')

  await expect(
    page.getByRole('heading', { name: 'Escalas tonales' }),
  ).toBeVisible()
  await expect(
    page.getByLabel(/^Tono 900: #240000, texto #FFFFFF, contraste /),
  ).toHaveCount(1)
  await expect(
    page.getByLabel(/^Tono 900: #002424, texto #FFFFFF, contraste /),
  ).toHaveCount(1)

  const salida = page.locator('article.salida-codigo')
  await expect(salida.locator('pre')).toContainText('--color-base-50: #F5C4C4;')
  await expect(salida.locator('pre')).toContainText(
    '--color-complementario-900: #002424;',
  )

  await page.getByLabel('Color base hexadecimal').fill('#00FF00')
  await page.getByLabel('Color base hexadecimal').press('Enter')
  await expect(salida.locator('pre')).toContainText(
    '--color-base-900: #002400;',
  )
})

test('fijar colores y regenerar con filtros conserva lo fijado', async ({
  page,
}) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()
  await abrirSeccionPaleta(page, 'Paleta aleatoria')

  const salida = page.locator('article.salida-codigo')
  const pin = page.getByRole('button', { name: 'Fijar Complementario' })
  await pin.click()
  await expect(pin).toHaveAttribute('aria-pressed', 'true')
  await expect(salida.locator('pre')).toContainText(
    '--color-complementario: #00FFFF;',
  )

  await page.getByLabel('Color base hexadecimal').fill('#00FF00')
  await page.getByLabel('Color base hexadecimal').press('Enter')
  await expect(salida.locator('pre')).toContainText('--color-base: #00FF00;')
  await expect(salida.locator('pre')).toContainText(
    '--color-complementario: #00FFFF;',
  )

  await page.getByLabel('Filtro de paleta').selectOption('complementario')
  await page.getByLabel('Contraste mínimo').selectOption('4.5')
  await page.getByRole('button', { name: 'Generar paleta aleatoria' }).click()

  await expect(pin).toHaveAttribute('aria-pressed', 'true')
  await expect(salida.locator('pre')).toContainText(
    '--color-complementario: #00FFFF;',
  )
  await expect(salida.locator('pre')).not.toContainText(
    '--color-base: #00FF00;',
  )
})

test('el filtro aleatorio solo habilita armonías que conservan los fijados', async ({
  page,
}) => {
  await abrirApp(page)
  await page.getByRole('button', { name: 'Constructor de paletas' }).click()
  await page.getByLabel('Armonía').selectOption('analogico')
  await page.getByRole('button', { name: 'Fijar Seleccionado' }).click()
  await page.getByRole('button', { name: 'Fijar Analógico 1' }).click()
  await page.getByRole('button', { name: 'Fijar Analógico 2' }).click()
  await abrirSeccionPaleta(page, 'Paleta aleatoria')

  const filtro = page.getByLabel('Filtro de paleta')
  await expect(filtro.locator('option[value="complementario"]')).toBeDisabled()
  await expect(filtro.locator('option[value="triadico"]')).toBeEnabled()

  await filtro.selectOption('triadico')
  await page.getByRole('button', { name: 'Generar paleta aleatoria' }).click()

  const salida = page.locator('article.salida-codigo')
  await expect(page.getByLabel('Armonía')).toHaveValue('triadico')
  await expect(
    page.getByRole('button', { name: 'Fijar Seleccionado' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    page.getByRole('button', { name: 'Fijar Triádico 1' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(
    page.getByRole('button', { name: 'Fijar Triádico 2' }),
  ).toHaveAttribute('aria-pressed', 'true')
  await expect(salida.locator('pre')).toContainText('--color-base: #FF0000;')
  await expect(salida.locator('pre')).toContainText(
    '--color-triada-1: #FF00FF;',
  )
  await expect(salida.locator('pre')).toContainText(
    '--color-triada-2: #FF0080;',
  )
})

test('dos columnas se reparten en el navegador', async ({ page }, testInfo) => {
  await abrirApp(page)

  // con una medida angosta el texto se reparte sí o sí en dos columnas
  await abrirSeccion(page, 'Texto y formato')
  await page.getByLabel('Ancho linea (ch)').fill('30')
  await abrirSeccion(page, 'Bloque')
  await page.getByLabel('Columnas').selectOption('dos')

  const preview = page.locator('article.visualizador').first()
  await expect(preview).toHaveCSS('column-count', '2')
  await expect(preview.locator('h2')).toHaveCSS('column-span', 'all')

  const columnas = await preview.evaluate((el) => {
    const rango = document.createRange()
    rango.selectNodeContents(el)
    const posiciones = [...rango.getClientRects()].map((rect) =>
      Math.round(rect.x),
    )
    return new Set(posiciones).size
  })
  expect(columnas).toBeGreaterThanOrEqual(2)

  const captura = await preview.screenshot()
  expect(captura.subarray(1, 4).toString()).toBe('PNG')
  await testInfo.attach('preview-dos-columnas.png', {
    body: captura,
    contentType: 'image/png',
  })
})

test('el idioma cambia la interfaz y se recuerda al recargar', async ({
  page,
}) => {
  await abrirApp(page)
  const preview = page.locator('article.visualizador').first()

  await expect(preview.locator('h2')).toHaveText('Estila tu Texto')

  await page.getByLabel('Idioma').selectOption('en')

  await expect(page.getByRole('heading', { name: 'Preview' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(preview.locator('h2')).toHaveText('Style Your Text')

  await page.reload()
  await page.locator('article.visualizador').first().waitFor()

  await expect(page.getByRole('heading', { name: 'Preview' })).toBeVisible()
  await expect(preview.locator('h2')).toHaveText('Style Your Text')
  await abrirSeccion(page, 'Block')
  await expect(page.getByLabel('Block opacity')).toBeVisible()
})

test('la tarjeta glass aplica desenfoque y fondo translúcido', async ({
  page,
}) => {
  await abrirApp(page)
  await abrirSeccion(page, 'Bloque')
  await page.getByLabel('Tarjeta glass').selectOption('si')

  const preview = page.locator('article.visualizador').first()
  await expect(preview).toHaveCSS('background-color', 'rgba(2, 2, 2, 0.55)')
  expect(
    await preview.evaluate((el) => getComputedStyle(el).backdropFilter),
  ).toContain('blur(14px)')
})

test('la animación de entrada respeta prefers-reduced-motion', async ({
  page,
}) => {
  await abrirApp(page)
  await abrirSeccion(page, 'Bloque')
  await page.getByLabel('Animación de entrada').selectOption('entrada')

  const preview = page.locator('article.visualizador').first()
  await expect(preview).toHaveClass(/visualizador-animacion/)
  await expect(preview).toHaveCSS('animation-name', 'texto-entrada-preview')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(preview).toHaveCSS('animation-name', 'none')
})

test('el contraste indicado coincide con los colores renderizados', async ({
  page,
}) => {
  await abrirApp(page)
  const preview = page.locator('article.visualizador').first()

  const [color, fondo] = await preview.evaluate((el) => {
    const estilos = getComputedStyle(el)
    return [estilos.color, estilos.backgroundColor]
  })

  const resultado = evaluarContraste(rgbAHex(color), rgbAHex(fondo))
  if (!resultado) throw new Error('Los colores renderizados no son hex')

  const indicador = page.locator('.contraste', {
    hasText: 'Contraste texto/fondo',
  })
  await expect(indicador).toContainText(`${resultado.ratio.toFixed(2)}:1`)
  await expect(indicador).toContainText(resultado.nivel)

  // texto y fondo iguales: el peor caso debe reflejarse en el indicador
  await cambiarColor(page, 'Color letra', '#020202')
  await expect(indicador).toContainText('1.00:1')
  await expect(indicador).toContainText('Insuficiente')
})

test('descarga un PNG real del preview', async ({ page }, testInfo) => {
  await abrirApp(page)
  const { download, png } = await descargarPng(page)

  expect(download.suggestedFilename()).toBe('estila-tu-texto.png')
  // firma PNG + ancho y alto del IHDR en big-endian
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  expect(png.readUInt32BE(16)).toBeGreaterThan(0)
  expect(png.readUInt32BE(20)).toBeGreaterThan(0)

  await testInfo.attach('preview-export.png', {
    body: png,
    contentType: 'image/png',
  })
})

/**
 * Selecciona un tramo de texto plano dentro de un campo editable y dispara el
 * mouseup que abre la barra de formato.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} nombre etiqueta accesible del campo
 * @param {number} inicio
 * @param {number} fin
 */
async function seleccionarCampo(page, nombre, inicio, fin) {
  await page.getByLabel(nombre, { exact: true }).evaluate(
    (elemento, rangoTexto) => {
      const nodo = elemento.firstChild
      if (!nodo) throw new Error('el campo no tiene texto')
      const rango = document.createRange()
      rango.setStart(nodo, rangoTexto.inicio)
      rango.setEnd(nodo, rangoTexto.fin)
      const seleccion = window.getSelection()
      if (!seleccion) throw new Error('sin selección')
      seleccion.removeAllRanges()
      seleccion.addRange(rango)
      elemento.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    },
    { inicio, fin },
  )
}

test('el formato por tramos se aplica desde la barra flotante', async ({
  page,
}) => {
  await abrirApp(page)
  const preview = page.locator('article.visualizador').first()
  const titulo = preview.locator('h2')

  await seleccionarCampo(page, 'Título', 0, 6)
  const barra = page.getByRole('toolbar', { name: 'Formato de texto' })
  await expect(barra).toBeVisible()

  await barra.getByRole('button', { name: 'Negrita' }).click()
  await expect(titulo.locator('strong')).toHaveText('Estila')

  // el snippet refleja el mismo formato y su regla de CSS
  const codigo = (await page.locator('pre').textContent()) ?? ''
  expect(codigo).toContain('<h2><strong>Estila</strong> tu Texto</h2>')

  // el botón queda marcado mientras el rango sigue seleccionado
  await expect(
    page.getByRole('toolbar').getByRole('button', { name: 'Negrita' }),
  ).toHaveAttribute('aria-pressed', 'true')

  // aplicar de nuevo quita la marca
  await page
    .getByRole('toolbar')
    .getByRole('button', { name: 'Negrita' })
    .click()
  await expect(titulo.locator('strong')).toHaveCount(0)
})

test('la cita en bloque envuelve el párrafo y llega al snippet', async ({
  page,
}) => {
  await abrirApp(page)
  const preview = page.locator('article.visualizador').first()

  await seleccionarCampo(page, 'Párrafo 1', 0, 8)
  await page
    .getByRole('toolbar')
    .getByRole('button', { name: 'Cita en bloque' })
    .click()

  await expect(preview.locator('blockquote')).toHaveCount(1)
  expect(await preview.locator('blockquote p').count()).toBe(1)
  await expect(preview.locator('blockquote')).toBeVisible()

  const codigo = (await page.locator('pre').textContent()) ?? ''
  expect(codigo).toContain('<blockquote>')
  expect(codigo).toContain('.texto blockquote {')
})

test('el formato se conserva al recargar la página', async ({ page }) => {
  await abrirApp(page)
  const preview = page.locator('article.visualizador').first()

  await seleccionarCampo(page, 'Título', 0, 6)
  await page
    .getByRole('toolbar')
    .getByRole('button', { name: 'Cursiva' })
    .click()
  await expect(preview.locator('h2 em')).toHaveText('Estila')

  await page.reload()
  await page.locator('article.visualizador').first().waitFor()
  await expect(preview.locator('h2 em')).toHaveText('Estila')
})

test('captura de regresión visual con formato aplicado', async ({ page }) => {
  await abrirApp(page)
  const preview = page.locator('article.visualizador').first()

  await seleccionarCampo(page, 'Título', 0, 6)
  await page
    .getByRole('toolbar')
    .getByRole('button', { name: 'Resaltado' })
    .click()

  await preview.evaluate((elemento) => {
    elemento.scrollIntoView({ block: 'start' })
    elemento.style.marginTop = '0px'
    const { top } = elemento.getBoundingClientRect()
    elemento.style.marginTop = `${Math.round(top) - top}px`
  })

  await expect(preview).toHaveScreenshot('preview-formato.png')
})
