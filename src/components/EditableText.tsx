import { useLayoutEffect, useRef } from 'react'
import type {
  ClipboardEvent,
  DragEvent,
  ElementType,
  KeyboardEvent,
} from 'react'
import { normalizarTramos, tramosAHtml, tramosDesdeDom } from '../lib/formato'
import type { ParametrosEditableText, Tramo } from '../types'

// firma estable para no reescribir el DOM mientras el usuario tipea: React
// solo vuelve a pintar cuando el cambio vino de afuera (toolbar, reset, idioma)
const firma = (tramos: Tramo[]): string =>
  JSON.stringify(normalizarTramos(tramos))

interface Offsets {
  inicio: number
  fin: number
}

/** Posición en caracteres de un punto del DOM, relativa al campo. */
function posicion(
  elemento: HTMLElement,
  nodo: Node,
  offset: number,
): number | null {
  if (!elemento.contains(nodo)) return null

  const rango = document.createRange()
  rango.selectNodeContents(elemento)
  rango.setEnd(nodo, offset)

  return rango.toString().length
}

function offsetsDeSeleccion(elemento: HTMLElement): Offsets | null {
  const seleccion = window.getSelection()
  if (!seleccion || seleccion.rangeCount === 0) return null

  const rango = seleccion.getRangeAt(0)
  const inicio = posicion(elemento, rango.startContainer, rango.startOffset)
  const fin = posicion(elemento, rango.endContainer, rango.endOffset)
  if (inicio === null || fin === null) return null

  return { inicio, fin }
}

/** Punto (nodo de texto + offset) para una posición en caracteres. */
function puntoEn(
  elemento: HTMLElement,
  posicionBuscada: number,
): { nodo: Node; offset: number } {
  const caminante = document.createTreeWalker(elemento, 4) // 4 = SHOW_TEXT
  let acumulado = 0
  let ultimo: Text | null = null

  while (caminante.nextNode()) {
    const nodo = caminante.currentNode as Text
    if (posicionBuscada <= acumulado + nodo.length) {
      return { nodo, offset: posicionBuscada - acumulado }
    }
    acumulado += nodo.length
    ultimo = nodo
  }

  return ultimo
    ? { nodo: ultimo, offset: ultimo.length }
    : { nodo: elemento, offset: 0 }
}

function restaurarSeleccion(elemento: HTMLElement, { inicio, fin }: Offsets) {
  const seleccion = window.getSelection()
  if (!seleccion) return

  const desde = puntoEn(elemento, inicio)
  const hasta = puntoEn(elemento, fin)
  const rango = document.createRange()
  rango.setStart(desde.nodo, desde.offset)
  rango.setEnd(hasta.nodo, hasta.offset)

  seleccion.removeAllRanges()
  seleccion.addRange(rango)
}

// Elemento editable con formato por tramos. Igual que la versión de texto
// plano, React NUNCA pinta children: el DOM lo escribe este componente para
// que el caret no salte mientras se tipea.
export const EditableText = ({
  etiqueta = 'p',
  nombre,
  campo,
  tramos,
  onCambio,
  onSeleccion,
}: ParametrosEditableText) => {
  const ref = useRef<HTMLElement | null>(null)
  const firmaEscrita = useRef<string | null>(null)
  const Tag = etiqueta as ElementType

  // useLayoutEffect: escribe ANTES del paint → nunca hay frame en blanco al
  // montar ni al aplicar un formato desde la barra
  useLayoutEffect(() => {
    const elemento = ref.current
    if (!elemento) return

    const nueva = firma(tramos)
    if (nueva === firmaEscrita.current) return

    const offsets = offsetsDeSeleccion(elemento)
    elemento.innerHTML = tramosAHtml(tramos)
    firmaEscrita.current = nueva
    if (offsets) restaurarSeleccion(elemento, offsets)
  }, [tramos])

  function manejarInput() {
    const elemento = ref.current
    if (!elemento) return

    const nuevos = tramosDesdeDom(elemento)
    firmaEscrita.current = firma(nuevos)
    onCambio(nuevos)
    // al tipear la selección se colapsa: la barra de formato se cierra
    onSeleccion(null)
  }

  function reportarSeleccion() {
    const elemento = ref.current
    if (!elemento) return

    const seleccion = window.getSelection()
    if (!seleccion || seleccion.rangeCount === 0) {
      onSeleccion(null)
      return
    }

    const rango = seleccion.getRangeAt(0)
    if (
      rango.collapsed ||
      !elemento.contains(rango.startContainer) ||
      !elemento.contains(rango.endContainer)
    ) {
      onSeleccion(null)
      return
    }

    const inicio = posicion(elemento, rango.startContainer, rango.startOffset)
    const fin = posicion(elemento, rango.endContainer, rango.endOffset)
    if (inicio === null || fin === null || inicio === fin) {
      onSeleccion(null)
      return
    }

    const rect =
      typeof rango.getBoundingClientRect === 'function'
        ? rango.getBoundingClientRect()
        : { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }
    onSeleccion({
      campo,
      inicio,
      fin,
      rect: {
        top: rect.top,
        left: rect.left,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      },
    })
  }

  function manejarTecla(e: KeyboardEvent<HTMLElement>) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return

    // el formato lo aplica el estado, no el execCommand nativo: si no se
    // frena, el navegador mete <b>/<i>/<u> y el modelo se desincroniza
    const tecla = e.key.toLowerCase()
    if (tecla === 'b' || tecla === 'i' || tecla === 'u') e.preventDefault()
  }

  // sanitiza el pegado en TODOS los navegadores: siempre texto plano
  function manejarPaste(e: ClipboardEvent<HTMLElement>) {
    if (typeof document.execCommand !== 'function') return
    e.preventDefault()
    const textoPlano = e.clipboardData.getData('text/plain')
    document.execCommand('insertText', false, textoPlano)
  }

  // arrastrar HTML podría meter tags que la app no entiende
  function manejarDrop(e: DragEvent<HTMLElement>) {
    e.preventDefault()
  }

  return (
    <Tag
      ref={ref}
      // el nombre accesible de un campo editable no debe ser su contenido:
      // así el lector de pantalla anuncia qué campo es antes de leerlo
      aria-label={nombre}
      contentEditable
      suppressContentEditableWarning
      onInput={manejarInput}
      onMouseUp={reportarSeleccion}
      onKeyUp={reportarSeleccion}
      onKeyDown={manejarTecla}
      onPaste={manejarPaste}
      onDrop={manejarDrop}
    />
  )
}
