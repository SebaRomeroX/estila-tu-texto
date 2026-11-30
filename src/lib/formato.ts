import type {
  CampoTexto,
  Contenido,
  MarcaInline,
  Texto,
  Tramos,
} from '../types'

/**
 * Formato por tramos: el texto se guarda como una lista de trozos y cada trozo
 * lleva las marcas que lo cubren. No se guardan posiciones: si el usuario
 * edita, el DOM vuelve a serializar los tramos y no hay offsets que ajustar.
 */

export const CAMPOS_TEXTO: readonly CampoTexto[] = Object.freeze([
  'titulo',
  'parrafo1',
  'parrafo2',
  'subtitulo',
  'parrafo3',
])

export const MARCAS_INLINE: readonly MarcaInline[] = Object.freeze([
  'negrita',
  'cursiva',
  'subrayado',
  'resaltado',
])

// orden canónico de anidado: el snippet y el preview siempre envuelven igual
const ETIQUETAS: Record<MarcaInline, [string, string]> = {
  negrita: ['<strong>', '</strong>'],
  cursiva: ['<em>', '</em>'],
  subrayado: ['<u>', '</u>'],
  resaltado: ['<mark>', '</mark>'],
}

const MARCAS_POR_ETIQUETA: Record<string, MarcaInline> = {
  STRONG: 'negrita',
  B: 'negrita',
  EM: 'cursiva',
  I: 'cursiva',
  U: 'subrayado',
  MARK: 'resaltado',
}

// un pegado con HTML podría traer bloques ejecutables: su texto no se conserva
const ETIQUETAS_IGNORADAS = new Set(['SCRIPT', 'STYLE'])

/** true si el valor tiene la forma nueva (tramos + citas). */
export function esContenido(valor: Texto | Contenido): valor is Contenido {
  return 'tramos' in valor
}

export function contenidoDesdeTexto(texto: Texto): Contenido {
  const tramos = {} as Record<CampoTexto, Tramos>
  const citas = {} as Record<CampoTexto, boolean>

  for (const campo of CAMPOS_TEXTO) {
    tramos[campo] = texto[campo] ? [{ texto: texto[campo], marcas: [] }] : []
    citas[campo] = false
  }

  return { tramos, citas }
}

/** Proyección a texto plano: títulos de documento, i18n y tests. */
export function textoPlano(contenido: Contenido): Texto {
  const texto = {} as Texto

  for (const campo of CAMPOS_TEXTO) {
    texto[campo] = contenido.tramos[campo].map((tramo) => tramo.texto).join('')
  }

  return texto
}

/** Acepta la forma vieja (strings) o la nueva y devuelve siempre tramos. */
export function normalizarContenido(entrada: Texto | Contenido): Contenido {
  return esContenido(entrada) ? entrada : contenidoDesdeTexto(entrada)
}

export function tieneFormato(contenido: Contenido): boolean {
  return CAMPOS_TEXTO.some(
    (campo) =>
      contenido.citas[campo] ||
      contenido.tramos[campo].some((tramo) => tramo.marcas.length > 0),
  )
}

function mismasMarcas(a: MarcaInline[], b: MarcaInline[]): boolean {
  return (
    a.length === b.length && a.every((marca, indice) => marca === b[indice])
  )
}

/** Deja solo marcas conocidas, sin repetir y en el orden canónico. */
function normalizarMarcas(marcas: readonly unknown[]): MarcaInline[] {
  const validas = MARCAS_INLINE.filter((marca) => marcas.includes(marca))

  return validas
}

/** Une tramos contiguos con las mismas marcas y descarta los vacíos. */
export function normalizarTramos(tramos: Tramos): Tramos {
  const salida: Tramos = []

  for (const tramo of tramos) {
    const marcas = normalizarMarcas(tramo.marcas)
    if (!tramo.texto) continue

    const ultimo = salida[salida.length - 1]
    if (ultimo && mismasMarcas(ultimo.marcas, marcas)) {
      ultimo.texto += tramo.texto
    } else {
      salida.push({ texto: tramo.texto, marcas })
    }
  }

  return salida
}

interface Caracter {
  texto: string
  marcas: MarcaInline[]
}

// split('') separa por unidades UTF-16, igual que Range.toString().length:
// así los offsets del DOM y los del modelo siempre coinciden (emoji incluido)
function aCaracteres(tramos: Tramos): Caracter[] {
  const caracteres: Caracter[] = []

  for (const tramo of normalizarTramos(tramos)) {
    for (const texto of tramo.texto.split('')) {
      caracteres.push({ texto, marcas: [...tramo.marcas] })
    }
  }

  return caracteres
}

function deCaracteres(caracteres: Caracter[]): Tramos {
  const tramos: Tramos = []

  for (const { texto, marcas } of caracteres) {
    const ultimo = tramos[tramos.length - 1]
    if (ultimo && mismasMarcas(ultimo.marcas, marcas)) {
      ultimo.texto += texto
    } else {
      tramos.push({ texto, marcas })
    }
  }

  return tramos
}

/** Normaliza el rango al texto disponible y lo devuelve ordenado. */
function rangoValido(
  inicio: number,
  fin: number,
  largo: number,
): { desde: number; hasta: number } {
  const desde = Math.max(0, Math.min(inicio, fin, largo))
  const hasta = Math.min(largo, Math.max(inicio, fin))

  return { desde, hasta }
}

/** true si TODOS los caracteres del rango tienen la marca. */
export function rangoTieneMarca(
  tramos: Tramos,
  inicio: number,
  fin: number,
  marca: MarcaInline,
): boolean {
  const caracteres = aCaracteres(tramos)
  const { desde, hasta } = rangoValido(inicio, fin, caracteres.length)
  if (desde >= hasta) return false

  return caracteres
    .slice(desde, hasta)
    .every((caracter) => caracter.marcas.includes(marca))
}

/**
 * Aplica o quita la marca en el rango: si todo el rango ya la tiene, la quita;
 * si no, la agrega. Devuelve tramos normalizados.
 */
export function alternarMarca(
  tramos: Tramos,
  inicio: number,
  fin: number,
  marca: MarcaInline,
): Tramos {
  const caracteres = aCaracteres(tramos)
  const { desde, hasta } = rangoValido(inicio, fin, caracteres.length)
  if (desde >= hasta) return normalizarTramos(tramos)

  const yaLaTiene = caracteres
    .slice(desde, hasta)
    .every((caracter) => caracter.marcas.includes(marca))

  for (let indice = desde; indice < hasta; indice += 1) {
    const caracter = caracteres[indice]
    caracter.marcas = yaLaTiene
      ? caracter.marcas.filter((actual) => actual !== marca)
      : normalizarMarcas([...caracter.marcas, marca])
  }

  return deCaracteres(caracteres)
}

/** Quita todas las marcas del rango. */
export function quitarMarcas(
  tramos: Tramos,
  inicio: number,
  fin: number,
): Tramos {
  const caracteres = aCaracteres(tramos)
  const { desde, hasta } = rangoValido(inicio, fin, caracteres.length)
  if (desde >= hasta) return normalizarTramos(tramos)

  for (let indice = desde; indice < hasta; indice += 1) {
    caracteres[indice].marcas = []
  }

  return deCaracteres(caracteres)
}

function escaparTexto(texto: string): string {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

/** HTML seguro para el preview y el snippet, con anidado canónico. */
export function tramosAHtml(tramos: Tramos): string {
  return normalizarTramos(tramos)
    .map(({ texto, marcas }) => {
      let html = escaparTexto(texto)
      // de adentro hacia afuera: resaltado queda lo más interno
      for (const marca of [...MARCAS_INLINE].reverse()) {
        if (!marcas.includes(marca)) continue
        const [apertura, cierre] = ETIQUETAS[marca]
        html = `${apertura}${html}${cierre}`
      }

      return html
    })
    .join('')
}

/**
 * Serializa el DOM editable a tramos. Solo se conservan los tags que la app
 * entiende; el resto aporta su texto con las marcas heredadas.
 */
export function tramosDesdeDom(raiz: Element): Tramos {
  const tramos: Tramos = []

  const recorrer = (nodo: Node, marcas: MarcaInline[]) => {
    // 3 = text node, 1 = element node
    if (nodo.nodeType === 3) {
      // en un nodo de texto textContent siempre es string (vacío incluido)
      const texto = nodo.textContent as string
      if (texto) tramos.push({ texto, marcas: [...marcas] })
      return
    }
    if (nodo.nodeType !== 1) return

    const elemento = nodo as Element
    if (ETIQUETAS_IGNORADAS.has(elemento.tagName)) return

    const marca = MARCAS_POR_ETIQUETA[elemento.tagName]
    const heredadas =
      marca && !marcas.includes(marca) ? [...marcas, marca] : marcas

    for (const hijo of Array.from(nodo.childNodes)) {
      recorrer(hijo, heredadas)
    }
  }

  for (const hijo of Array.from(raiz.childNodes)) {
    recorrer(hijo, [])
  }

  return normalizarTramos(tramos)
}

/**
 * Sanea contenido que viene de storage o de un enlace: acepta la forma vieja
 * (strings) y la nueva, y nunca lanza.
 */
export function sanearContenido(
  guardado: unknown,
  porDefecto: Texto,
): Contenido {
  const defecto = contenidoDesdeTexto(porDefecto)
  if (typeof guardado !== 'object' || guardado === null) return defecto

  const objeto = guardado as Record<string, unknown>
  if (!('tramos' in objeto) && !('citas' in objeto)) {
    // forma vieja: objeto plano de strings
    const texto = {} as Texto
    for (const campo of CAMPOS_TEXTO) {
      const valor = objeto[campo]
      texto[campo] = typeof valor === 'string' ? valor : porDefecto[campo]
    }

    return contenidoDesdeTexto(texto)
  }

  const tramosEntrada =
    typeof objeto.tramos === 'object' && objeto.tramos !== null
      ? (objeto.tramos as Record<string, unknown>)
      : {}
  const citasEntrada =
    typeof objeto.citas === 'object' && objeto.citas !== null
      ? (objeto.citas as Record<string, unknown>)
      : {}

  const tramos = {} as Record<CampoTexto, Tramos>
  const citas = {} as Record<CampoTexto, boolean>
  for (const campo of CAMPOS_TEXTO) {
    const valor = tramosEntrada[campo]
    tramos[campo] = Array.isArray(valor)
      ? sanearTramos(valor)
      : defecto.tramos[campo]
    citas[campo] = citasEntrada[campo] === true
  }

  return { tramos, citas }
}

function sanearTramos(valor: unknown[]): Tramos {
  const tramos: Tramos = []

  for (const item of valor) {
    if (typeof item !== 'object' || item === null) continue
    const { texto, marcas } = item as Record<string, unknown>
    if (typeof texto !== 'string' || texto === '') continue

    tramos.push({
      texto,
      marcas: Array.isArray(marcas) ? normalizarMarcas(marcas) : [],
    })
  }

  return normalizarTramos(tramos)
}
