import {
  degradadoCss,
  estilosToStyleObject,
  factorSubtitulo,
  factorTitulo,
  paddingBloque,
} from './estilos'
import {
  CAMPOS_TEXTO,
  normalizarContenido,
  textoPlano,
  tramosAHtml,
} from './formato'
import { enlaceGoogleFonts } from './fuentes'
import { normalizarIdioma, traducir } from './i18n'
import type { CampoTexto, Contenido, EntradaTexto, Estilos } from '../types'

/**
 * Escapa texto del usuario para inyectarlo seguro dentro del HTML del snippet.
 * El orden importa: & primero, para no escapar dos veces los ya escapados.
 */
export function escapeHtml(texto: unknown): string {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

const camelToKebab = (propiedad: string): string =>
  propiedad.replace(/[A-Z]/g, (letra) => `-${letra.toLowerCase()}`)

// Layout fijo del bloque de texto: no es configurable por el usuario, por eso
// vive acá como boilerplate y no en estilosToStyleObject.
// Layout del bloque: la estructura es fija, pero el padding lo elige el
// usuario. Vivir acá evita que preview y snippet tengan valores distintos.
const layoutFijo = (estilos: Estilos): string[] => [
  'display: flex;',
  'flex-direction: column;',
  `padding: ${paddingBloque(estilos)};`,
  'margin-inline: auto;',
]

function generarArticulo(contenido: Contenido): string[] {
  const estructura: Array<{
    campo: CampoTexto
    etiqueta: 'h2' | 'p' | 'h3'
  }> = [
    { campo: 'titulo', etiqueta: 'h2' },
    { campo: 'parrafo1', etiqueta: 'p' },
    { campo: 'parrafo2', etiqueta: 'p' },
    { campo: 'subtitulo', etiqueta: 'h3' },
    { campo: 'parrafo3', etiqueta: 'p' },
  ]

  const lineas: string[] = [`<article class='texto'>`]
  for (const { campo, etiqueta } of estructura) {
    const html = tramosAHtml(contenido.tramos[campo])
    const bloque = `<${etiqueta}>${html}</${etiqueta}>`

    // la cita en bloque solo tiene sentido en párrafos: un h2/h3 dentro de un
    // blockquote rompe la estructura del artículo
    if (contenido.citas[campo] && etiqueta === 'p') {
      lineas.push(`  <blockquote>`, `    ${bloque}`, `  </blockquote>`)
    } else {
      lineas.push(`  ${bloque}`)
    }
  }
  lineas.push(`</article>`)

  return lineas
}

/**
 * Hojas de Google Fonts necesarias: la del cuerpo y, si el título o el
 * subtítulo tienen fuente propia, también las de ellos. Sin duplicados si
 * comparten la misma web.
 */
function enlacesFuente(estilos: Estilos): string[] {
  const familias = [estilos.family]
  if (estilos.tituloFamilia !== 'heredar') {
    familias.push(estilos.tituloFamilia)
  }
  if (estilos.subtituloFamilia !== 'heredar') {
    familias.push(estilos.subtituloFamilia)
  }

  const enlaces: string[] = []
  for (const familia of familias) {
    const enlace = enlaceGoogleFonts(familia)
    if (enlace && !enlaces.includes(enlace)) enlaces.push(enlace)
  }

  return enlaces
}

/**
 * Reglas CSS interiores del snippet (sin las etiquetas <style>).
 */
function generarCssReglas(estilos: Estilos, contenido?: Contenido): string[] {
  const declaracionesCss = [
    ...Object.entries(estilosToStyleObject(estilos)).map(
      ([propiedad, valor]) => `${camelToKebab(propiedad)}: ${valor};`,
    ),
    ...layoutFijo(estilos),
  ].map((declaracion) => `    ${declaracion}`)

  const factorSub = factorSubtitulo(estilos.escalaSubtitulo)
  const subtituloPropio =
    estilos.subtituloFamilia !== 'heredar' ||
    estilos.subtituloPeso !== 'heredar' ||
    estilos.subtituloColor !== '' ||
    factorSub !== 1.17
  const conDegradado = estilos.degradado === 'degradado'
  const conColumnas = estilos.columnas === 'dos'
  // las reglas de formato solo se emiten si el contenido las usa: el snippet
  // por defecto no cambia y el código copiado sigue siendo autosuficiente
  const conResaltado =
    contenido !== undefined &&
    CAMPOS_TEXTO.some((campo) =>
      contenido.tramos[campo].some((tramo) =>
        tramo.marcas.includes('resaltado'),
      ),
    )
  const conCita =
    contenido !== undefined &&
    CAMPOS_TEXTO.some((campo) => contenido.citas[campo])

  return [
    `  .texto {`,
    ...declaracionesCss,
    `  }`,
    ``,
    // regla explícita del título: sin esto depende del UA y se rompe con
    // cualquier reset (Tailwind preflight, normalize...). Fuente, peso y color
    // solo se emiten si el usuario los separó del cuerpo: el snapshot por
    // defecto no cambia.
    `  .texto h2 {`,
    `    font-size: ${factorTitulo(estilos.escalaTitulo)}em;`,
    ...(estilos.tituloFamilia === 'heredar'
      ? []
      : [`    font-family: ${estilos.tituloFamilia};`]),
    ...(estilos.tituloPeso === 'heredar'
      ? []
      : [`    font-weight: ${estilos.tituloPeso};`]),
    ...(estilos.tituloColor === ''
      ? []
      : [`    color: ${estilos.tituloColor};`]),
    `  }`,
    // el subtítulo solo genera regla cuando el usuario lo separó del cuerpo:
    // con los defaults el h3 conserva el 1.17em y el bold del navegador
    ...(subtituloPropio
      ? [
          ``,
          `  .texto h3 {`,
          // siempre se fija el tamaño al emitir la regla: así un reset de CSS
          // que cambie el h3 no altera el 1.17em de partida
          `    font-size: ${factorSub}em;`,
          ...(estilos.subtituloFamilia === 'heredar'
            ? []
            : [`    font-family: ${estilos.subtituloFamilia};`]),
          ...(estilos.subtituloPeso === 'heredar'
            ? []
            : [`    font-weight: ${estilos.subtituloPeso};`]),
          ...(estilos.subtituloColor === ''
            ? []
            : [`    color: ${estilos.subtituloColor};`]),
          `  }`,
        ]
      : []),
    ``,
    // sangría solo en párrafos: text-indent se hereda y en el contenedor
    // también indentaría los títulos
    `  .texto p {`,
    `    text-indent: ${estilos.sangria}em;`,
    `  }`,
    // resaltado y cita: mismas variables que el preview, con los valores
    // explícitos para que el snippet no dependa de la app
    ...(conResaltado
      ? [
          ``,
          `  .texto mark {`,
          `    background-color: ${estilos.resaltadoFondo};`,
          `    color: ${estilos.resaltadoTexto};`,
          `  }`,
        ]
      : []),
    ...(conCita
      ? [
          ``,
          `  .texto blockquote {`,
          `    margin: 0;`,
          `    padding-inline-start: 1em;`,
          `    border-inline-start: ${estilos.citaBordeAncho}px solid ${estilos.citaBordeColor};`,
          `    font-style: ${estilos.citaCursiva === 'si' ? 'italic' : 'normal'};`,
          `  }`,
        ]
      : []),
    // capitular editorial: solo la primera letra del primer párrafo. Con
    // "none" no se emite nada y el snapshot por defecto no cambia.
    ...(estilos.letraCapitular === 'primera'
      ? [
          ``,
          `  .texto p:first-of-type::first-letter {`,
          `    float: left;`,
          `    font-size: 3.2em;`,
          `    line-height: 0.9;`,
          `    padding-right: 0.08em;`,
          `  }`,
        ]
      : []),
    // selección personalizada: solo se emite si el usuario la activó. El
    // -webkit-text-fill-color mantiene visible el texto seleccionado cuando
    // además hay degradado (el relleno normal es transparente).
    ...(estilos.seleccion === 'personalizada'
      ? [
          ``,
          `  .texto ::selection {`,
          `    background-color: ${estilos.seleccionFondo};`,
          `    color: ${estilos.seleccionTexto};`,
          `    -webkit-text-fill-color: ${estilos.seleccionTexto};`,
          `  }`,
        ]
      : []),
    // degradado de texto: va en los hijos y no en el bloque para que el fondo
    // sólido del article siga viéndose. Con "none" no se emite nada y el
    // snapshot por defecto no cambia.
    ...(conDegradado
      ? [
          ``,
          `  .texto h2,`,
          `  .texto h3,`,
          `  .texto p {`,
          `    background-image: ${degradadoCss(estilos)};`,
          `    -webkit-background-clip: text;`,
          `    background-clip: text;`,
          `    -webkit-text-fill-color: transparent;`,
          `    color: transparent;`,
          `  }`,
        ]
      : []),
    // sin selección propia, el navegador elige el fondo de la selección pero
    // el relleno transparente del degradado lo dejaría invisible
    ...(conDegradado && estilos.seleccion !== 'personalizada'
      ? [
          ``,
          `  .texto ::selection {`,
          `    -webkit-text-fill-color: HighlightText;`,
          `  }`,
        ]
      : []),
    // dos columnas: column-count no funciona en un contenedor flex, así que el
    // layout pasa a block y los títulos ocupan todo el ancho. Con "una" no se
    // emite nada y el snapshot por defecto no cambia.
    ...(conColumnas
      ? [
          ``,
          `  .texto {`,
          `    display: block;`,
          `    column-count: 2;`,
          `    column-gap: 2em;`,
          `  }`,
          ``,
          `  .texto h2,`,
          `  .texto h3 {`,
          `    column-span: all;`,
          `  }`,
        ]
      : []),
    // animación de entrada: solo transform para no pisar la opacidad. La
    // media query deja el bloque quieto si el sistema pide menos movimiento.
    // Con "none" no se emite nada y el snapshot por defecto no cambia.
    ...(estilos.animacion === 'entrada'
      ? [
          ``,
          `  @keyframes estila-texto-entrada {`,
          `    from {`,
          `      transform: translateY(0.6em);`,
          `    }`,
          `    to {`,
          `      transform: translateY(0);`,
          `    }`,
          `  }`,
          ``,
          `  .texto {`,
          `    animation: estila-texto-entrada 0.6s ease-out both;`,
          `  }`,
          ``,
          `  @media (prefers-reduced-motion: reduce) {`,
          `    .texto {`,
          `      animation: none;`,
          `    }`,
          `  }`,
        ]
      : []),
  ]
}

/**
 * Bloque <style> completo (reglas envueltas), para el snippet y el documento.
 */
function generarCss(estilos: Estilos, contenido?: Contenido): string[] {
  return [`<style>`, ...generarCssReglas(estilos, contenido), `</style>`]
}

/**
 * Parte HTML del snippet, con la hoja de la fuente web si corresponde.
 */
function generarHtmlConFuente(
  entrada: EntradaTexto,
  estilos: Estilos,
  idioma = 'es',
): string[] {
  const contenido = normalizarContenido(entrada)
  const enlaces = enlacesFuente(estilos)
  const comentario =
    enlaces.length > 1
      ? `<!-- ${traducir(
          idioma,
          'Fuentes web: carga estas hojas para que el texto se vea igual fuera de la app',
        )} -->`
      : `<!-- ${traducir(
          idioma,
          'Fuente web: carga esta hoja para que el texto se vea igual fuera de la app',
        )} -->`

  return [
    // solo para fuentes web: sin esta hoja el snippet se ve distinto fuera de
    // la app (el navegador cae al fallback). Las del sistema no la necesitan.
    ...(enlaces.length > 0
      ? [
          comentario,
          ...enlaces.map(
            (enlace) => `<link rel="stylesheet" href="${enlace}">`,
          ),
          ``,
        ]
      : []),
    ...generarArticulo(contenido),
  ]
}

/**
 * HTML del snippet listo para copiar por separado (sin el <style>).
 */
export function generateHtml(
  entrada: EntradaTexto,
  estilos: Estilos,
  idioma = 'es',
): string {
  return generarHtmlConFuente(entrada, estilos, idioma).join('\n')
}

/**
 * CSS del snippet listo para copiar por separado (sin las etiquetas <style>).
 * El contenido es opcional: sin él no se emiten las reglas de resaltado/cita.
 */
export function generateCss(estilos: Estilos, contenido?: Contenido): string {
  return generarCssReglas(estilos, contenido).join('\n')
}

/**
 * Genera el snippet HTML+CSS a partir del MISMO estado que alimenta el
 * preview. Es la única fuente de verdad: sirve para el <pre> y para copiar.
 */
export function generateCode(
  entrada: EntradaTexto,
  estilos: Estilos,
  idioma = 'es',
): string {
  const contenido = normalizarContenido(entrada)

  return [
    ...generarHtmlConFuente(contenido, estilos, idioma),
    ``,
    ...generarCss(estilos, contenido),
  ].join('\n')
}

/**
 * Documento HTML completo y autónomo para descargar: a diferencia del snippet,
 * el <style> y el <link> de la fuente van en el <head>, como corresponde.
 */
export function generateDocumento(
  entrada: EntradaTexto,
  estilos: Estilos,
  idioma = 'es',
): string {
  const contenido = normalizarContenido(entrada)
  const enlaces = enlacesFuente(estilos)
  const titulo = textoPlano(contenido).titulo.trim() || 'Estila tu Texto'

  return [
    `<!doctype html>`,
    `<html lang="${normalizarIdioma(idioma)}">`,
    `<head>`,
    `  <meta charset="utf-8">`,
    `  <meta name="viewport" content="width=device-width, initial-scale=1">`,
    `  <title>${escapeHtml(titulo)}</title>`,
    ...enlaces.map((enlace) => `  <link rel="stylesheet" href="${enlace}">`),
    ...generarCss(estilos, contenido).map((linea) =>
      linea ? `  ${linea}` : '',
    ),
    `</head>`,
    `<body>`,
    ...generarArticulo(contenido).map((linea) => `  ${linea}`),
    `</body>`,
    `</html>`,
    ``,
  ].join('\n')
}
