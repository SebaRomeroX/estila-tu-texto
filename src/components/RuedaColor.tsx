import { useContext, useRef } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { hexAHsv, hsvAHex, posicionARueda, ruedaAPosicion } from '../lib/color'
import type { Hsv } from '../types'

interface Props {
  color: string
  /** recibe el color elegido en formato `#rrggbb` */
  onCambiarColor: (color: string) => void
}

const HSV_POR_DEFECTO: Hsv = { h: 0, s: 1, v: 1 }

/**
 * Disco de color: ángulo = matiz, radio = saturación. Se puede elegir con
 * puntero (click o arrastre) o con el teclado cuando tiene el foco.
 */
export const RuedaColor = ({ color, onCambiarColor }: Props) => {
  const { t } = useContext(IdiomaContext)
  const arrastrando = useRef(false)

  const hsv = hexAHsv(color) ?? HSV_POR_DEFECTO
  const marcador = ruedaAPosicion(hsv.h, hsv.s, 100, 100)
  const matiz = Math.round(hsv.h) % 360

  function elegirDesdePunto(
    clientX: number,
    clientY: number,
    elemento: HTMLDivElement,
  ) {
    const caja = elemento.getBoundingClientRect()
    const elegido = posicionARueda(
      clientX - caja.left,
      clientY - caja.top,
      caja.width,
      caja.height,
    )
    onCambiarColor(hsvAHex(elegido))
  }

  function alPresionarPuntero(evento: PointerEvent<HTMLDivElement>) {
    arrastrando.current = true
    evento.currentTarget.setPointerCapture?.(evento.pointerId)
    elegirDesdePunto(evento.clientX, evento.clientY, evento.currentTarget)
  }

  function alMoverPuntero(evento: PointerEvent<HTMLDivElement>) {
    if (!arrastrando.current) return
    elegirDesdePunto(evento.clientX, evento.clientY, evento.currentTarget)
  }

  function alSoltarPuntero(evento: PointerEvent<HTMLDivElement>) {
    arrastrando.current = false
    if (evento.currentTarget.hasPointerCapture?.(evento.pointerId)) {
      evento.currentTarget.releasePointerCapture(evento.pointerId)
    }
  }

  // teclado: izquierda/derecha mueven el matiz, arriba/abajo la saturación
  function alPresionarTecla(evento: KeyboardEvent<HTMLDivElement>) {
    const paso = evento.shiftKey ? 10 : 2
    let siguiente = hsv

    switch (evento.key) {
      case 'ArrowLeft':
        siguiente = { ...hsv, h: hsv.h - paso }
        break
      case 'ArrowRight':
        siguiente = { ...hsv, h: hsv.h + paso }
        break
      case 'ArrowDown':
        siguiente = { ...hsv, s: Math.max(0, hsv.s - paso / 100) }
        break
      case 'ArrowUp':
        siguiente = { ...hsv, s: Math.min(1, hsv.s + paso / 100) }
        break
      case 'Home':
        siguiente = { ...hsv, h: 0 }
        break
      case 'End':
        siguiente = { ...hsv, h: 359 }
        break
      default:
        return
    }

    evento.preventDefault()
    onCambiarColor(hsvAHex(siguiente))
  }

  return (
    <div
      className='rueda-color'
      role='slider'
      tabIndex={0}
      aria-label={t('Color base')}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={matiz}
      aria-valuetext={t('Matiz {matiz}°, saturación {saturacion}%', {
        matiz,
        saturacion: Math.round(hsv.s * 100),
      })}
      onKeyDown={alPresionarTecla}
      onPointerDown={alPresionarPuntero}
      onPointerMove={alMoverPuntero}
      onPointerUp={alSoltarPuntero}
      onPointerCancel={alSoltarPuntero}
    >
      <span
        className='rueda-color-marcador'
        aria-hidden='true'
        style={
          {
            left: `${marcador.x}%`,
            top: `${marcador.y}%`,
            backgroundColor: color,
          } satisfies CSSProperties
        }
      />
    </div>
  )
}
