import type { Idioma, Texto } from '../types'

/**
 * Texto de presentación: cuenta qué es la app y qué se puede hacer con ella.
 * Hay una versión por idioma y el preview la sigue mientras el usuario no la
 * edite.
 */
const TEXTO_ES: Texto = Object.freeze({
  titulo: 'Estila tu Texto',
  parrafo1: 'Una herramienta visual para diseñar tipografía sin escribir CSS.',
  parrafo2:
    'Ajustá fuentes, tamaños, colores, sombras y espaciados, y mirá el resultado al instante. Cuando te guste, copiá el HTML y el CSS listos para usar, descargá una imagen o compartí un enlace con tus estilos. Todo se guarda en tu navegador, sin cuentas ni servidores.',
  subtitulo: 'Probá, editá y llevate el código',
  parrafo3:
    'Este es el texto de presentación: hacé click en cualquier línea para reemplazarla por la tuya y seguí experimentando con el editor.',
})

const TEXTO_EN: Texto = Object.freeze({
  titulo: 'Style Your Text',
  parrafo1: 'A visual tool for designing typography without writing CSS.',
  parrafo2:
    'Adjust fonts, sizes, colors, shadows and spacing, and see the result instantly. When you like it, copy the ready-to-use HTML and CSS, download an image or share a link with your styles. Everything is saved in your browser, with no accounts or servers.',
  subtitulo: 'Try it, edit it, take the code',
  parrafo3:
    'This is the presentation text: click any line to replace it with your own and keep experimenting with the editor.',
})

export const TEXTOS_POR_DEFECTO: Readonly<Record<Idioma, Texto>> =
  Object.freeze({
    es: TEXTO_ES,
    en: TEXTO_EN,
  })

/**
 * Español: fuente única para el saneo de enlaces compartidos y los tests.
 */
export const TEXTO_POR_DEFECTO = TEXTO_ES

/**
 * Copia del texto de presentación del idioma pedido: el estado recibe siempre
 * un objeto nuevo, nunca la constante compartida.
 */
export function textoPorDefecto(idioma: Idioma): Texto {
  return { ...TEXTOS_POR_DEFECTO[idioma] }
}

/**
 * true si el texto sigue siendo el de presentación en algún idioma. Solo en
 * ese caso se traduce al cambiar de idioma; una edición del usuario se
 * conserva tal cual.
 */
export function esTextoPorDefecto(texto: Texto): boolean {
  return Object.values(TEXTOS_POR_DEFECTO).some((porDefecto) =>
    (Object.keys(porDefecto) as Array<keyof Texto>).every(
      (campo) => texto[campo] === porDefecto[campo],
    ),
  )
}
