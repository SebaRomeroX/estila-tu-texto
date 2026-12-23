/**
 * Internacionalización mínima de la interfaz. El español es el idioma fuente:
 * las claves son los textos en español y el diccionario inglés solo traduce.
 * Los textos con partes variables usan marcadores `{nombre}`.
 */

import type { Idioma } from '../types'

export const CLAVE_IDIOMA = 'estila-tu-texto:idioma'
export const IDIOMA_POR_DEFECTO: Idioma = 'es'

export interface IdiomaDisponible {
  id: Idioma
  nombre: string
}

export const IDIOMAS: ReadonlyArray<IdiomaDisponible> = Object.freeze([
  { id: 'es', nombre: 'Español' },
  { id: 'en', nombre: 'English' },
])

const TEXTOS_EN: Readonly<Record<string, string>> = Object.freeze({
  Idioma: 'Language',
  Pantallas: 'Screens',
  'Estilar texto': 'Text Styling',
  'Constructor de paletas': 'Palette Builder',
  'Elegí un color base para empezar tu paleta.':
    'Pick a base color to start your palette.',
  'Paleta:': 'Palette:',
  'Restablecer paleta': 'Reset palette',
  Escarlata: 'Scarlet',
  Cobalto: 'Cobalt',
  Menta: 'Mint',
  Fucsia: 'Fuchsia',
  Esmeralda: 'Emerald',
  Ámbar: 'Amber',
  Amatista: 'Amethyst',
  'Color base': 'Base color',
  'Elegir color base': 'Pick base color',
  'Color base hexadecimal': 'Base color hex',
  Seleccionado: 'Selected',
  Complementario: 'Complementary',
  Armonía: 'Harmony',
  Triádico: 'Triadic',
  Analógico: 'Analogous',
  'Split complementaria': 'Split-complementary',
  Tétrada: 'Tetrad',
  Monocromática: 'Monochromatic',
  'Complementario monocromático': 'Monochromatic complement',
  'Paso de armonía': 'Harmony step',
  '{valor} grados': '{valor} degrees',
  '{valor}°': '{valor}°',
  'Mis paletas': 'My palettes',
  'Guardar paleta actual': 'Save current palette',
  'Guardar paleta': 'Save palette',
  'Ya existe una paleta «{nombre}»; guardar la reemplaza.':
    'A palette "{nombre}" already exists; saving will replace it.',
  'Mi paleta': 'My palette',
  Guardar: 'Save',
  'Eliminar paleta {nombre}': 'Delete palette {nombre}',
  'Paleta «{nombre}» guardada': 'Palette "{nombre}" saved',
  'Paleta «{nombre}» aplicada': 'Palette "{nombre}" applied',
  'Paleta «{nombre}» eliminada': 'Palette "{nombre}" deleted',
  'Colores de la paleta seleccionada': 'Colors from the selected palette',
  'Usar {color} en {campo}': 'Use {color} for {campo}',
  'Código de la paleta': 'Palette code',
  'Vista previa de la paleta': 'Palette preview',
  'Vista previa de la paleta aplicada': 'Preview of the applied palette',
  'Tu paleta en contexto': 'Your palette in context',
  'Así se ven los colores de tu paleta en una interfaz real.':
    'This is how your palette colors look in a real interface.',
  Marca: 'Brand',
  Ejemplo: 'Example',
  Tarjeta: 'Card',
  'Superficie con el segundo color de la paleta.':
    'Surface using the second palette color.',
  'Botón de ejemplo': 'Sample button',
  'Descargar .css': 'Download .css',
  'Armonía: {armonia}': 'Harmony: {armonia}',
  Brillo: 'Brightness',
  'Brillo {valor}%': 'Brightness {valor}%',
  'Brillo de {nombre}': 'Brightness of {nombre}',
  Saturación: 'Saturation',
  'Saturación {valor}%': 'Saturation {valor}%',
  'Saturación de {nombre}': 'Saturation of {nombre}',
  'Contraste de la paleta': 'Palette contrast',
  'Roles semánticos': 'Semantic roles',
  'Asigná un color de la paleta a cada rol y exportalo como variable CSS.':
    'Assign a palette color to each role and export it as a CSS variable.',
  Fondo: 'Background',
  Superficie: 'Surface',
  Texto: 'Text',
  Acento: 'Accent',
  'Color para {rol}': 'Color for {rol}',
  'Aplicar roles al editor de texto': 'Apply roles to text editor',
  'Roles aplicados al editor de texto': 'Roles applied to text editor',
  'Escalas tonales': 'Tonal scales',
  'Pasos 50–900 derivados del mismo matiz. Cada tono usa el color de texto con mejor contraste.':
    '50–900 steps derived from the same hue. Each tone uses the highest-contrast text color.',
  'Tono {paso}: {color}, texto {texto}, contraste {ratio}:1':
    'Tone {paso}: {color}, text {texto}, contrast {ratio}:1',
  'Paleta aleatoria': 'Random palette',
  'Generá colores nuevos con filtros; los colores fijados se conservan y solo se habilitan las armonías que les dan lugar.':
    'Generate new colors with filters; pinned colors are kept and only harmonies that fit them are enabled.',
  'Filtro de paleta': 'Palette filter',
  Todas: 'All',
  'Contraste mínimo': 'Minimum contrast',
  'Generar paleta aleatoria': 'Generate random palette',
  'Importar y exportar': 'Import and export',
  'Pegá una lista de colores hex o variables CSS para aplicar una paleta, o descargala en otros formatos.':
    'Paste a list of hex colors or CSS variables to apply a palette, or download it in other formats.',
  'Colores o variables CSS': 'Colors or CSS variables',
  'Importar paleta': 'Import palette',
  'No se encontraron colores hex en el texto':
    'No hex colors were found in the text',
  'Paleta importada con {cantidad} colores':
    'Palette imported with {cantidad} colors',
  'Descargar JSON': 'Download JSON',
  'Descargar SCSS': 'Download SCSS',
  'Descargar CSS oscuro': 'Download dark CSS',
  'Copiar {formato} de {nombre}': 'Copy {formato} of {nombre}',
  'Color copiado': 'Color copied',
  'Error al copiar el color': 'Error copying the color',
  'Componentes de muestra': 'Sample components',
  'La paleta aplicada a un botón, una tarjeta, una alerta y un bloque de código.':
    'The palette applied to a button, a card, an alert and a code block.',
  'Botón primario': 'Primary button',
  'Botón secundario': 'Secondary button',
  'Tarjeta de ejemplo': 'Sample card',
  'Superficie con borde y texto legibles.':
    'Surface with legible border and text.',
  Aviso: 'Notice',
  'Alerta de ejemplo con el color de acento.':
    'Sample alert using the accent color.',
  'Comparador A/B de paletas': 'Palette A/B comparison',
  'Elegí dos paletas y compará botón, tarjeta, alerta y código lado a lado.':
    'Pick two palettes and compare button, card, alert and code side by side.',
  'Paleta actual': 'Current palette',
  'Guardada: {nombre}': 'Saved: {nombre}',
  'Paleta A': 'Palette A',
  'Paleta B': 'Palette B',
  'Paleta desde una imagen': 'Palette from an image',
  'Subí una imagen y extraé hasta cinco colores dominantes como nueva paleta.':
    'Upload an image and extract up to five dominant colors as a new palette.',
  'Elegir imagen': 'Choose image',
  'Analizando imagen…': 'Analyzing image…',
  'No se encontraron colores en la imagen': 'No colors were found in the image',
  'Paleta extraída con {cantidad} colores':
    'Palette extracted with {cantidad} colors',
  'No se pudo leer la imagen': 'Could not read the image',
  Fijar: 'Pin',
  Fijado: 'Pinned',
  'Fijar {nombre}': 'Pin {nombre}',
  'Ratio entre cada color como texto y como fondo. AA exige 4.5:1.':
    'Ratio of each color as text on each color as background. AA requires 4.5:1.',
  'Matriz de contraste de la paleta': 'Palette contrast matrix',
  'Texto / fondo': 'Text / background',
  Base: 'Base',
  '{texto} sobre {fondo}: {ratio}:1, {nivel}':
    '{texto} on {fondo}: {ratio}:1, {nivel}',
  'Todos los pares alcanzan AA (4.5:1).': 'Every pair reaches AA (4.5:1).',
  '{cantidad} pares no alcanzan AA (4.5:1).':
    '{cantidad} pairs do not reach AA (4.5:1).',
  '1 par no alcanza AA (4.5:1).': '1 pair does not reach AA (4.5:1).',
  'Matiz {matiz}°, saturación {saturacion}%':
    'Hue {matiz}°, saturation {saturacion}%',
  'Hecho con ❤ por': 'Made with ❤ by',
  'Guardado local: tu texto, estilos y paletas se quedan en este navegador (localStorage); en un equipo compartido, quienes tengan acceso podrán verlos.':
    'Local storage: your text, styles and palettes stay in this browser (localStorage); on a shared computer, anyone with access can see them.',
  'Borrar datos guardados': 'Delete saved data',
  'Se borrarán tu texto, estilos y paletas guardados en este navegador. ¿Continuar?':
    'Your saved text, styles and palettes will be deleted from this browser. Continue?',
  'Datos guardados borrados': 'Saved data deleted',

  Configuracion: 'Settings',
  Tipografía: 'Typography',
  'Texto y formato': 'Text & formatting',
  Bloque: 'Block',
  Títulos: 'Titles',
  'Selección y degradado': 'Selection and gradient',
  'Temas:': 'Themes:',
  'Aplicar tema {nombre}': 'Apply {nombre} theme',
  'Restablecer estilos': 'Reset styles',
  Deshacer: 'Undo',
  Rehacer: 'Redo',
  'Mis temas': 'My themes',
  Cerrar: 'Close',
  'Aplicar tema propio {nombre}': 'Apply my theme {nombre}',
  'Eliminar tema propio {nombre}': 'Delete my theme {nombre}',
  'Guardar tema actual': 'Save current theme',
  'Mi tema': 'My theme',
  'Guardar tema': 'Save theme',
  'Tema «{nombre}» guardado': 'Theme "{nombre}" saved',
  'Tema «{nombre}» eliminado': 'Theme "{nombre}" deleted',

  Clásico: 'Classic',
  Consola: 'Console',
  Impacto: 'Impact',

  'Vista previa': 'Preview',
  'Descargar imagen': 'Download image',
  'Generando…': 'Generating…',
  'Vista limpia': 'Clean view',
  'Cerrar vista limpia': 'Close clean view',
  'Restablecer texto': 'Reset text',
  'Formato de texto': 'Text formatting',
  Negrita: 'Bold',
  Cursiva: 'Italic',
  Subrayado: 'Underline',
  Resaltado: 'Highlight',
  'Cita en bloque': 'Block quote',
  'Quitar formato': 'Clear formatting',
  'Fondo resaltado': 'Highlight background',
  'Texto resaltado': 'Highlight text',
  'Color borde cita': 'Quote border color',
  'Ancho borde cita (px)': 'Quote border width (px)',
  'Cursiva en citas': 'Italic quotes',
  'Generando imagen…': 'Generating image…',
  'Imagen descargada.': 'Image downloaded.',
  'No se pudo generar la imagen. Intentá de nuevo.':
    'Could not generate the image. Try again.',
  Título: 'Title',
  Subtítulo: 'Subtitle',
  'Párrafo 1': 'Paragraph 1',
  'Párrafo 2': 'Paragraph 2',
  'Párrafo 3': 'Paragraph 3',

  Codigo: 'Code',
  'Descargar .html': 'Download .html',
  Compartir: 'Share',
  'Copiar HTML': 'Copy HTML',
  'Copiar CSS': 'Copy CSS',
  'Copiar HTML y CSS': 'Copy HTML and CSS',
  'Copiar todo': 'Copy all',
  'Código copiado al portapapeles': 'Code copied to clipboard',
  'Cargando código…': 'Loading code…',
  'Error al copiar el código': 'Could not copy the code',
  'HTML copiado al portapapeles': 'HTML copied to clipboard',
  'Error al copiar el HTML': 'Could not copy the HTML',
  'CSS copiado al portapapeles': 'CSS copied to clipboard',
  'Error al copiar el CSS': 'Could not copy the CSS',
  'Enlace copiado al portapapeles': 'Link copied to clipboard',
  'Compartir paleta': 'Share palette',
  'Enlace de la paleta copiado al portapapeles':
    'Palette link copied to clipboard',
  'No se pudo copiar el enlace': 'Could not copy the link',

  'Espacio elementos': 'Element spacing',
  'Tamaño (rem)': 'Size (rem)',
  'Altura linea': 'Line height',
  'Espacio letras': 'Letter spacing',
  'Espacio palabras (em)': 'Word spacing (em)',
  'Sangría primera línea (em)': 'First-line indent (em)',
  'Ancho linea (ch)': 'Line width (ch)',
  'Tamaño titulo (%)': 'Title size (%)',
  'Tamaño subtítulo (%)': 'Subtitle size (%)',
  'Opacidad del bloque': 'Block opacity',
  'Ancho borde (px)': 'Border width (px)',
  'Radio del borde (px)': 'Border radius (px)',
  'Sombra X (px)': 'Shadow X (px)',
  'Sombra Y (px)': 'Shadow Y (px)',
  'Difuminado sombra (px)': 'Shadow blur (px)',
  'Ancho contorno (px)': 'Outline width (px)',
  'Padding vertical (px)': 'Vertical padding (px)',
  'Padding horizontal (px)': 'Horizontal padding (px)',

  'Posicion texto': 'Text position',
  'Ancho letra': 'Font weight',
  'Fuente título': 'Title font',
  'Ancho título': 'Title weight',
  'Fuente subtítulo': 'Subtitle font',
  'Ancho subtítulo': 'Subtitle weight',
  Mayusculas: 'Uppercase',
  Decoracion: 'Decoration',
  'Estilo letra': 'Font style',
  Versalitas: 'Small caps',
  'Corte de línea': 'Line break',
  'Letra capitular': 'Drop cap',
  Sombra: 'Shadow',
  'Selección de texto': 'Text selection',
  'Degradado de texto': 'Text gradient',
  Columnas: 'Columns',
  Borde: 'Border',
  'Contorno de texto': 'Text outline',
  'Animación de entrada': 'Entry animation',
  'Tarjeta glass': 'Glass card',

  'Color letra': 'Text color',
  'Color fondo': 'Background color',
  'Fondo selección': 'Selection background',
  'Texto seleccionado': 'Selected text',
  'Degradado inicio': 'Gradient start',
  'Degradado fin': 'Gradient end',
  'Color borde': 'Border color',
  'Color sombra': 'Shadow color',
  'Color contorno': 'Outline color',
  'Color título': 'Title color',
  'Color propio título': 'Custom title color',
  'Color subtítulo': 'Subtitle color',
  'Color propio subtítulo': 'Custom subtitle color',
  heredado: 'inherited',

  inicio: 'start',
  centrado: 'center',
  'color sólido': 'solid color',
  ninguna: 'none',
  ninguno: 'none',
  MAYÚSCULAS: 'UPPERCASE',
  minúsculas: 'lowercase',
  Capitalizar: 'Capitalize',
  subrayado: 'underline',
  tachado: 'strikethrough',
  normal: 'normal',
  cursiva: 'italic',
  versalitas: 'small caps',
  balanceado: 'balanced',
  pretty: 'pretty',
  'sí (primer párrafo)': 'yes (first paragraph)',
  suave: 'soft',
  resplandor: 'glow',
  personalizada: 'custom',
  degradado: 'gradient',
  una: 'one',
  dos: 'two',
  no: 'no',
  sí: 'yes',
  'entrada suave': 'soft entry',
  'sí, cargada': 'yes, loaded',
  cargada: 'loaded',
  'no instalada': 'not installed',
  Web: 'Web',
  Sistema: 'System',
  Genéricas: 'Generic',
  'Cargadas (siempre iguales)': 'Loaded (always the same)',
  'Del sistema (según tu equipo)': 'System (depending on your device)',
  'Genéricas (siempre disponibles)': 'Generic (always available)',
  'Serif (genérica)': 'Serif (generic)',
  'Sans-serif (genérica)': 'Sans-serif (generic)',
  'Monospace (genérica)': 'Monospace (generic)',
  'Cursive (genérica)': 'Cursive (generic)',
  'Fantasy (genérica)': 'Fantasy (generic)',
  'igual al cuerpo': 'same as body',
  'predeterminada (negrita)': 'default (bold)',
  Personalizado: 'Custom',

  'contraste texto/fondo': 'text/background contrast',
  'contraste selección': 'selection contrast',
  'contraste título': 'title contrast',
  'contraste subtítulo': 'subtitle contrast',
  'Contraste texto/fondo': 'Text/background contrast',
  'Contraste selección': 'Selection contrast',
  'Contraste título': 'Title contrast',
  'Contraste subtítulo': 'Subtitle contrast',
  Insuficiente: 'Insufficient',
  'AA (texto grande)': 'AA (large text)',

  Fuente: 'Font',
  'no está instalada': 'is not installed',
  'no están instaladas': 'are not installed',
  '{nombres} {verbo} en este equipo: la vista previa usa una fuente de respaldo. Elige una de las cargadas para que se vea igual en todos lados.':
    '{nombres} {verbo} on this computer: the preview uses a fallback font. Pick one of the loaded fonts so it looks the same everywhere.',
  ' está instalada': ' is installed',
  ' están instaladas': ' are installed',

  'Fuente web: carga esta hoja para que el texto se vea igual fuera de la app':
    'Web font: load this stylesheet so the text looks the same outside the app',
  'Fuentes web: carga estas hojas para que el texto se vea igual fuera de la app':
    'Web fonts: load these stylesheets so the text looks the same outside the app',
})

/**
 * Un idioma desconocido (storage editado a mano) cae a español.
 */
export function normalizarIdioma(valor: string): Idioma {
  return valor === 'en' ? 'en' : 'es'
}

/**
 * Traduce un texto de la interfaz. En español devuelve el original; en inglés
 * busca en el diccionario y, si falta la clave, conserva el español. Los
 * marcadores `{nombre}` se reemplazan con `datos`; si falta el dato, el
 * marcador queda visible en vez de romper el texto.
 */
export function traducir(
  idioma: string,
  texto: string,
  datos: Record<string, string | number> = {},
): string {
  const plantilla =
    normalizarIdioma(idioma) === 'en' ? (TEXTOS_EN[texto] ?? texto) : texto

  return plantilla.replace(/\{(\w+)\}/g, (marcador, nombre) =>
    Object.hasOwn(datos, nombre) ? String(datos[nombre]) : marcador,
  )
}

/**
 * Lee el idioma guardado en este navegador. Nunca lanza.
 */
export function cargarIdioma(): Idioma {
  try {
    return normalizarIdioma(localStorage.getItem(CLAVE_IDIOMA) ?? '')
  } catch {
    return IDIOMA_POR_DEFECTO
  }
}

/**
 * Guarda el idioma para la próxima visita. Si el storage falla, la sesión
 * sigue funcionando con el idioma elegido en memoria.
 */
export function guardarIdioma(idioma: string): void {
  try {
    localStorage.setItem(CLAVE_IDIOMA, normalizarIdioma(idioma))
  } catch {
    // sin persistencia, pero la UI ya cambió de idioma
  }
}
