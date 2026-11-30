import { useContext, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IdiomaContext } from '../context/idiomaContext'
import type { MarcaInline, RectanguloSeleccion } from '../types'

interface ParametrosBarraFormato {
  rect: RectanguloSeleccion
  marcas: MarcaInline[]
  esCita: boolean
  puedeCita: boolean
  colorResaltado: string
  onMarca: (marca: MarcaInline) => void
  onCita: () => void
  onQuitar: () => void
}

const MARGEN = 8

/**
 * Barra flotante que aparece sobre el texto seleccionado. Vive en un portal
 * para que ninguna transformación del preview (la animación de entrada crea
 * un containing block) desplace el `position: fixed`.
 */
export const BarraFormato = ({
  rect,
  marcas,
  esCita,
  puedeCita,
  colorResaltado,
  onMarca,
  onCita,
  onQuitar,
}: ParametrosBarraFormato) => {
  const { t } = useContext(IdiomaContext)
  const ref = useRef<HTMLDivElement | null>(null)
  const [posicion, setPosicion] = useState<{
    top: number
    left: number
  } | null>(null)

  useLayoutEffect(() => {
    const elemento = ref.current
    if (!elemento) return

    const ancho = elemento.offsetWidth
    const alto = elemento.offsetHeight
    const centro = rect.left + rect.width / 2
    const left = Math.min(
      Math.max(MARGEN, centro - ancho / 2),
      window.innerWidth - ancho - MARGEN,
    )
    // arriba de la selección; si no entra, debajo
    let top = rect.top - alto - MARGEN
    if (top < MARGEN) top = rect.bottom + MARGEN

    setPosicion({ top, left })
  }, [rect.top, rect.left, rect.width, rect.bottom])

  // mousedown con preventDefault: el campo no pierde foco ni selección al
  // pulsar un botón, así los offsets siguen siendo válidos
  const conservarSeleccion = (evento: { preventDefault: () => void }) =>
    evento.preventDefault()

  return createPortal(
    <div
      ref={ref}
      className='barra-formato'
      role='toolbar'
      aria-label={t('Formato de texto')}
      onMouseDown={conservarSeleccion}
      style={{
        top: posicion?.top ?? 0,
        left: posicion?.left ?? 0,
        visibility: posicion ? 'visible' : 'hidden',
      }}
    >
      <button
        type='button'
        aria-label={t('Negrita')}
        title={t('Negrita')}
        aria-pressed={marcas.includes('negrita')}
        onClick={() => onMarca('negrita')}
      >
        <strong aria-hidden='true'>B</strong>
      </button>
      <button
        type='button'
        aria-label={t('Cursiva')}
        title={t('Cursiva')}
        aria-pressed={marcas.includes('cursiva')}
        onClick={() => onMarca('cursiva')}
      >
        <em aria-hidden='true'>I</em>
      </button>
      <button
        type='button'
        aria-label={t('Subrayado')}
        title={t('Subrayado')}
        aria-pressed={marcas.includes('subrayado')}
        onClick={() => onMarca('subrayado')}
      >
        <u aria-hidden='true'>U</u>
      </button>
      <button
        type='button'
        aria-label={t('Resaltado')}
        title={t('Resaltado')}
        aria-pressed={marcas.includes('resaltado')}
        onClick={() => onMarca('resaltado')}
      >
        <span
          className='barra-formato-swatch'
          aria-hidden='true'
          style={{ backgroundColor: colorResaltado }}
        />
      </button>
      {puedeCita && (
        <button
          type='button'
          aria-label={t('Cita en bloque')}
          title={t('Cita en bloque')}
          aria-pressed={esCita}
          onClick={onCita}
        >
          <span aria-hidden='true'>❝</span>
        </button>
      )}
      <button
        type='button'
        aria-label={t('Quitar formato')}
        title={t('Quitar formato')}
        onClick={onQuitar}
      >
        <span aria-hidden='true'>⌫</span>
      </button>
    </div>,
    document.body,
  )
}
