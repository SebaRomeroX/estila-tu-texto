/**
 * Tipos del dominio del proyecto. Fuente única de las formas que circulan
 * entre context, componentes y la generación de código.
 */

export interface Estilos {
  color: string
  background: string
  family: string
  size: string
  weight: string
  spacing: string
  height: string
  gap: string
  align: string
  ancho: string
  transform: string
  decoracion: string
  estiloLetra: string
  escalaTitulo: string
  sangria: string
  espacioPalabras: string
  versalitas: string
  corteLinea: string
  letraCapitular: string
  sombra: string
  sombraX: string
  sombraY: string
  sombraDifuminado: string
  sombraColor: string
  seleccion: string
  seleccionFondo: string
  seleccionTexto: string
  tituloFamilia: string
  tituloPeso: string
  tituloColor: string
  subtituloFamilia: string
  subtituloPeso: string
  subtituloColor: string
  escalaSubtitulo: string
  degradado: string
  degradadoInicio: string
  degradadoFin: string
  columnas: string
  opacidad: string
  borde: string
  bordeAncho: string
  bordeColor: string
  bordeRadio: string
  contorno: string
  contornoAncho: string
  contornoColor: string
  animacion: string
  glass: string
  paddingVertical: string
  paddingHorizontal: string
  resaltadoFondo: string
  resaltadoTexto: string
  citaBordeColor: string
  citaBordeAncho: string
  citaCursiva: string
}

export type CampoEstilo = keyof Estilos

/** Pantallas principales de la app: cada una vive en la barra lateral. */
export type Pantalla = 'texto' | 'paleta'

export interface Texto {
  titulo: string
  parrafo1: string
  parrafo2: string
  subtitulo: string
  parrafo3: string
}

export type CampoTexto = keyof Texto

/** Acepta la forma vieja (strings) o la nueva (tramos). */
export type EntradaTexto = Texto | Contenido

/** Formatos que se aplican a un tramo de texto, no al bloque completo. */
export type MarcaInline = 'negrita' | 'cursiva' | 'subrayado' | 'resaltado'

/** Trozo de texto con las marcas que lo cubren. */
export interface Tramo {
  texto: string
  marcas: MarcaInline[]
}

export type Tramos = Tramo[]

/**
 * Contenido del artículo: un tramo por campo (título, párrafos, subtítulo) y
 * qué campos se muestran como cita en bloque.
 */
export interface Contenido {
  tramos: Record<CampoTexto, Tramos>
  citas: Record<CampoTexto, boolean>
}

/** Rectángulo del rango seleccionado, en coordenadas de viewport. */
export interface RectanguloSeleccion {
  top: number
  left: number
  right: number
  bottom: number
  width: number
  height: number
}

/** Selección activa dentro de un campo editable del preview. */
export interface SeleccionTexto {
  campo: CampoTexto
  inicio: number
  fin: number
  rect: RectanguloSeleccion
}

export interface ContextoEstilos {
  estilos: Estilos
  actualizarEstilos: (campo: CampoEstilo, valor: string) => void
  aplicarEstilos: (nuevos: Estilos) => void
  puedeDeshacer: boolean
  puedeRehacer: boolean
  deshacer: () => void
  rehacer: () => void
  /** deja solo el estado actual */
  limpiarHistorial: () => void
}

export interface Preset {
  id: string
  nombre: string
  estilos: Estilos
}

export interface PresetPropio {
  /** clave única (sin distinguir mayúsculas) */
  nombre: string
  estilos: Estilos
}

export type TipoToken =
  | 'etiqueta'
  | 'atributo'
  | 'valor-html'
  | 'texto'
  | 'selector'
  | 'propiedad'
  | 'valor-css'
  | 'puntuacion'

export interface Token {
  tipo: TipoToken
  texto: string
}

export interface Rgb {
  r: number
  g: number
  b: number
}

/** Color en HSV: matiz 0-360, saturación y valor 0-1. */
export interface Hsv {
  h: number
  s: number
  v: number
}

/** Color en HSL: matiz 0-360, saturación y luminosidad 0-1. */
export interface Hsl {
  h: number
  s: number
  l: number
}

/** Formatos en los que se puede copiar un color de la paleta. */
export type FormatoColor = 'hex' | 'rgb' | 'hsl'

/** Armonías que el constructor puede generar a partir de un color base. */
export type Armonia =
  | 'complementario'
  | 'triadico'
  | 'analogico'
  | 'split'
  | 'tetrada'
  | 'monocromatica'
  | 'complementario-monocromatico'

/** Pasos de una escala tonal, de la tinta más clara a la sombra más oscura. */
export type PasoEscala =
  50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900

/** Un tono de la escala con el texto de mejor contraste sobre él. */
export interface TonoEscala {
  paso: PasoEscala
  color: string
  texto: string
  contraste: number
}

/** Roles de una paleta para exportarla como design system. */
export type RolSemantico = 'fondo' | 'superficie' | 'texto' | 'acento' | 'borde'

/**
 * Color de la paleta asignado a cada rol: 0 es el color base y 1.. los
 * generados por la armonía. Ausente = se usa la asignación por defecto.
 */
export type RolesSemanticos = Partial<Record<RolSemantico, number>>

/** Color final resuelto de cada rol semántico. */
export type RolesResueltos = Record<RolSemantico, string>

/** Armonía permitida al generar una paleta aleatoria. */
export type FiltroArmonia = Armonia | 'todas'

/** Filtros del generador de paletas aleatorias. */
export interface OpcionesPaletaAleatoria {
  armonia: FiltroArmonia
  /** ratio WCAG mínimo entre cada color libre y el color base */
  contrasteMinimo: number
}

/** Color base y armonía que el usuario está editando en este momento. */
export interface PaletaActual {
  color: string
  armonia: Armonia
  /**
   * Paso en grados entre colores de las armonías que lo permiten (analógica y
   * split-complementaria). Ausente = 30°.
   */
  paso?: number
  /**
   * Brillo (0-1) propio de cada color generado, en el orden de la armonía.
   * `null` o ausente = hereda el brillo del color base.
   */
  brillos?: Array<number | null>
  /**
   * Saturación (0-1) propia de cada color generado, en el orden de la armonía.
   * `null` o ausente = hereda la saturación del color base.
   */
  saturaciones?: Array<number | null>
  /**
   * Colores bloqueados por posición: 0 es el base (solo marca el bloqueo) y
   * 1.. son los generados, cuyo hex exacto se conserva al regenerar. Las
   * posiciones que exceden la armonía actual se muestran como colores
   * fijados extra para no perder ninguno.
   */
  fijados?: Array<string | null>
  /** Asignaciones manuales de roles semánticos; las faltantes usan defaults. */
  roles?: RolesSemanticos
}

/** Paleta guardada con nombre en este navegador. */
export interface PaletaGuardada extends PaletaActual {
  nombre: string
}

/** Paleta predefinida del constructor: punto de partida con nombre. */
export interface PresetPaleta {
  id: string
  nombre: string
  paleta: PaletaActual
}

/** Estado compartido del constructor de paletas entre ambas pantallas. */
export interface ContextoPaletas {
  paletaActual: PaletaActual
  paletas: PaletaGuardada[]
  /** colores de la paleta seleccionada, sin repetir */
  coloresDisponibles: string[]
  cambiarColor: (color: string) => void
  cambiarArmonia: (armonia: Armonia) => void
  /** paso en grados de las armonías configurables (analógica y split) */
  cambiarPaso: (paso: number) => void
  /** brillo 0-1 de un color generado; null/ausente hereda el del base */
  cambiarBrilloGenerado: (indice: number, brillo: number) => void
  /** saturación 0-1 de un color generado; null/ausente hereda la del base */
  cambiarSaturacionGenerado: (indice: number, saturacion: number) => void
  /** asigna un color de la paleta (índice) a un rol semántico */
  cambiarRol: (rol: RolSemantico, indice: number) => void
  /** bloquea o libera un color de la paleta por índice (0 = base) */
  alternarFijado: (indice: number) => void
  /** genera una paleta aleatoria respetando filtros y colores fijados */
  regenerar: (opciones: OpcionesPaletaAleatoria) => void
  /** guarda la paleta activa; devuelve el nombre o null si está vacío */
  guardarActual: (nombre: string) => string | null
  /** reemplaza el borrador (presets, paletas guardadas o reset) */
  aplicar: (paleta: PaletaActual) => void
  eliminar: (nombre: string) => void
  puedeDeshacer: boolean
  puedeRehacer: boolean
  deshacer: () => void
  rehacer: () => void
  /** deja solo el estado actual en el historial */
  limpiarHistorial: () => void
}

export type NivelContraste = 'AAA' | 'AA' | 'AA (texto grande)' | 'Insuficiente'

export interface ResultadoContraste {
  ratio: number
  nivel: NivelContraste
}

/** Par de colores de una paleta que no alcanza el contraste mínimo. */
export interface ParContraste {
  texto: string
  fondo: string
  resultado: ResultadoContraste
}

/** Colores que usa la vista previa de una paleta aplicada. */
export interface RolesVistaPaleta {
  fondo: string
  texto: string
  superficie: string
  textoSuperficie: string
  acento: string
  textoAcento: string
}

export interface Opcion {
  nombre: string
  contenido: string | number
}

export interface Fuente {
  nombre: string
  /** pila CSS que se guarda y se emite */
  contenido: string
  /** true si se self-hostea en public/fonts */
  web: boolean
  /** familia para la CSS2 API de Google Fonts */
  google?: string
  /** etiqueta del <optgroup> */
  grupo: string
}

export interface ElementoInput {
  label: string
  campo: CampoEstilo
}

export type ElementoInputNumber = ElementoInput & {
  min: number
  max: number
  step: number
}

export type ElementoInputSelect = ElementoInput & {
  opciones: Opcion[]
}

export interface ParametrosInput {
  elemento: ElementoInput
}

export interface ParametrosInputNumber {
  elemento: ElementoInputNumber
}

export interface ParametrosInputSelect {
  elemento: ElementoInputSelect
}

export interface ParametrosEditableText {
  /** etiqueta HTML a renderizar (default: p) */
  etiqueta?: string
  /** nombre accesible del campo editable */
  nombre?: string
  /** campo del contenido al que pertenece este texto */
  campo: CampoTexto
  tramos: Tramos
  onCambio: (tramos: Tramos) => void
  /** avisa el rango seleccionado o null cuando no hay selección propia */
  onSeleccion: (seleccion: SeleccionTexto | null) => void
}

export interface ParametrosVisualizador {
  contenido: Contenido
  actualizarCampo: (campo: CampoTexto, tramos: Tramos) => void
  alternarCita: (campo: CampoTexto) => void
  restablecerTexto: () => void
}

export interface ParametrosSalida {
  contenido: Contenido
}

export type Idioma = 'es' | 'en'
export type DatosTraduccion = Record<string, string | number>

export interface ContextoIdioma {
  idioma: Idioma
  cambiarIdioma: (idioma: string) => void
  t: (texto: string, datos?: DatosTraduccion) => string
}

export interface EstadoCompartido {
  contenido: Contenido
  estilos: Estilos
}
