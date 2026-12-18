import { useContext, useEffect, useRef, useState } from 'react'
import type {
  ChangeEvent,
  CSSProperties,
  KeyboardEvent,
  PointerEvent,
} from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import {
  hexAHsv,
  hsvAHex,
  normalizarHex,
  posicionARueda,
  ruedaAPosicion,
} from '../lib/color'
import type { Hsv } from '../types'

interface Props {
  color: string
  /** colores generados por la armonía; se marcan en el disco como guías */
  coloresGenerados?: ReadonlyArray<string>
  /** recibe el color elegido en formato `#rrggbb` */
  onCambiarColor: (color: string) => void
}

const HSV_POR_DEFECTO: Hsv = { h: 0, s: 1, v: 1 }

/**
 * Disco de color: ángulo = matiz, radio = saturación. El brillo se elige con
 * un control aparte, así que el disco siempre muestra los matices vivos.
 * Se puede elegir con puntero (click o arrastre) o con el teclado.
 */
export const RuedaColor = ({
  color,
  coloresGenerados = [],
  onCambiarColor,
}: Props) => {
  const { t } = useContext(IdiomaContext)
  const arrastrando = useRef(false)
  // el texto del hex se edita libremente y se confirma al salir o con Enter:
  // así escribir "#ff0" no dispara colores intermedios en el disco
  const [hex, setHex] = useState(color.toUpperCase())

  useEffect(() => {
    setHex(color.toUpperCase())
  }, [color])

  const actual = hexAHsv(color) ?? HSV_POR_DEFECTO
  // con brillo 0 el hex no guarda matiz ni saturación: se conserva el último
  // valor visible para que volver a subir el brillo no caiga en gris
  const ultimo = useRef<Hsv>(actual.v > 0 ? actual : HSV_POR_DEFECTO)
  useEffect(() => {
    if (actual.v > 0) ultimo.current = actual
  }, [actual])

  const visible = actual.v > 0 ? actual : { ...ultimo.current, v: actual.v }
  const brillo = Math.round(actual.v * 100)
  const colorPuro = hsvAHex({ ...visible, v: 1 })

  const marcador = ruedaAPosicion(visible.h, visible.s, 100, 100)
  const matiz = Math.round(visible.h) % 360
  const guias = coloresGenerados.flatMap((colorGenerado, indice) => {
    const hsv = hexAHsv(colorGenerado)
    if (!hsv) return []
    const punto = ruedaAPosicion(hsv.h, hsv.s, 100, 100)
    return [
      {
        clave: `${colorGenerado}-${indice}`,
        color: colorGenerado,
        ...punto,
      },
    ]
  })

  // al elegir sobre el disco se conserva el brillo; si el color es negro, el
  // click en el disco enciende el matiz elegido a pleno brillo
  const brilloBase = actual.v === 0 ? 1 : actual.v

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
    onCambiarColor(hsvAHex({ ...elegido, v: brilloBase }))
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
    let siguiente: Hsv = { ...visible, v: brilloBase }

    switch (evento.key) {
      case 'ArrowLeft':
        siguiente = { ...siguiente, h: siguiente.h - paso }
        break
      case 'ArrowRight':
        siguiente = { ...siguiente, h: siguiente.h + paso }
        break
      case 'ArrowDown':
        siguiente = { ...siguiente, s: Math.max(0, siguiente.s - paso / 100) }
        break
      case 'ArrowUp':
        siguiente = { ...siguiente, s: Math.min(1, siguiente.s + paso / 100) }
        break
      case 'Home':
        siguiente = { ...siguiente, h: 0 }
        break
      case 'End':
        siguiente = { ...siguiente, h: 359 }
        break
      default:
        return
    }

    evento.preventDefault()
    onCambiarColor(hsvAHex(siguiente))
  }

  function alCambiarBrillo(evento: ChangeEvent<HTMLInputElement>) {
    onCambiarColor(
      hsvAHex({ ...visible, v: Number(evento.target.value) / 100 }),
    )
  }

  // aplica el hex escrito si es válido; si no, vuelve al color vigente
  function confirmarHex() {
    const normalizado = normalizarHex(hex)
    if (normalizado) onCambiarColor(normalizado)
    else setHex(color.toUpperCase())
  }

  function alPresionarHex(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === 'Enter') {
      confirmarHex()
      evento.currentTarget.blur()
    } else if (evento.key === 'Escape') {
      setHex(color.toUpperCase())
      evento.currentTarget.blur()
    }
  }

  return (
    <div className='rueda-color-grupo'>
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
          saturacion: Math.round(visible.s * 100),
        })}
        onKeyDown={alPresionarTecla}
        onPointerDown={alPresionarPuntero}
        onPointerMove={alMoverPuntero}
        onPointerUp={alSoltarPuntero}
        onPointerCancel={alSoltarPuntero}
      >
        {guias.map((guia) => (
          <span
            key={guia.clave}
            className='rueda-color-guia'
            aria-hidden='true'
            style={
              {
                left: `${guia.x}%`,
                top: `${guia.y}%`,
                backgroundColor: guia.color,
              } satisfies CSSProperties
            }
          />
        ))}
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

      <div className='brillo-color'>
        <div className='brillo-color-fila'>
          <label htmlFor='color-brillo'>{t('Brillo')}</label>
          <span className='brillo-color-valor' aria-hidden='true'>
            {brillo}%
          </span>
        </div>
        <input
          id='color-brillo'
          className='rango-brillo'
          type='range'
          min={0}
          max={100}
          step={1}
          value={brillo}
          aria-valuetext={t('Brillo {valor}%', { valor: brillo })}
          style={{
            background: `linear-gradient(90deg, #000, ${colorPuro})`,
          }}
          onChange={alCambiarBrillo}
        />
      </div>

      <div className='color-base-manual'>
        <input
          id='paleta-color-nativo'
          type='color'
          value={color}
          aria-label={t('Elegir color base')}
          onChange={(e) => onCambiarColor(e.target.value)}
        />
        <span className='paleta-hex-etiqueta' aria-hidden='true'>
          HEX
        </span>
        <input
          id='paleta-hex'
          className='paleta-hex'
          type='text'
          value={hex}
          maxLength={7}
          spellCheck={false}
          autoComplete='off'
          aria-label={t('Color base hexadecimal')}
          onChange={(e) => setHex(e.target.value)}
          onBlur={confirmarHex}
          onKeyDown={alPresionarHex}
        />
      </div>
    </div>
  )
}
