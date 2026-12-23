import { useContext, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import {
  PASO_ARMONIA_POR_DEFECTO,
  coloresArmonia,
  hexAHsv,
  hsvAHex,
  rangoPaso,
} from '../lib/color'
import { coloresDePaleta, totalColoresArmonia } from '../lib/coloresPaleta'
import { FORMATOS_COLOR, formatearColor } from '../lib/formatosColor'
import { ContrastePaleta } from './ContrastePaleta'
import { EscalasTonales } from './EscalasTonales'
import { IntercambioPaleta } from './IntercambioPaleta'
import { PaletaAleatoria } from './PaletaAleatoria'
import { PaletaDesdeImagen } from './PaletaDesdeImagen'
import { RolesPaleta } from './RolesPaleta'
import { useCopiar } from './useCopiar'
import {
  ARMONIAS,
  NOMBRES_ARMONIA,
  PALETA_POR_DEFECTO,
} from '../lib/paletasGuardadas'
import {
  esMismaPaleta,
  PRESETS_PALETA,
  presetPaletaActivo,
} from '../lib/presetsPaleta'
import { RuedaColor } from './RuedaColor'
import type { Armonia, PaletaGuardada } from '../types'

interface MuestraProps {
  etiqueta: string
  color: string
  /** color con el mismo matiz a pleno brillo; pinta los degradados */
  colorPuro?: string
  /** bloqueado: se conserva al regenerar la paleta */
  fijado: boolean
  alAlternarFijado: () => void
  /** si se pasa, el color generado tiene brillo propio ajustable */
  alCambiarBrillo?: (brillo: number) => void
  /** si se pasa, el color generado tiene saturación propia ajustable */
  alCambiarSaturacion?: (saturacion: number) => void
}

interface AjusteProps {
  etiqueta: string
  ariaLabel: string
  ariaValueText: string
  valor: number
  gradiente: string
  alCambiar: (valor: number) => void
}

/** Fila etiqueta + slider + valor de un ajuste de la tarjeta de color. */
const Ajuste = ({
  etiqueta,
  ariaLabel,
  ariaValueText,
  valor,
  gradiente,
  alCambiar,
}: AjusteProps) => (
  <div className='color-tarjeta-ajuste'>
    <span className='color-tarjeta-ajuste-etiqueta' aria-hidden='true'>
      {etiqueta}
    </span>
    <input
      className='rango-brillo'
      type='range'
      min={0}
      max={100}
      step={1}
      value={valor}
      aria-label={ariaLabel}
      aria-valuetext={ariaValueText}
      style={{ background: gradiente }}
      onChange={(e) => alCambiar(Number(e.target.value) / 100)}
    />
    <span className='color-tarjeta-ajuste-valor' aria-hidden='true'>
      {valor}%
    </span>
  </div>
)

const Muestra = ({
  etiqueta,
  color,
  colorPuro,
  fijado,
  alAlternarFijado,
  alCambiarBrillo,
  alCambiarSaturacion,
}: MuestraProps) => {
  const { t } = useContext(IdiomaContext)
  const copia = useCopiar()
  const hsv = hexAHsv(color) ?? { h: 0, s: 1, v: 1 }
  const brillo = Math.round(hsv.v * 100)
  const saturacion = Math.round(hsv.s * 100)
  // matiz de referencia a pleno brillo: aunque el color esté oscuro o
  // desaturado, los degradados conservan el tono de la armonía
  const degradado = colorPuro ?? hsvAHex({ ...hsv, v: 1 })
  const hsvPuro = hexAHsv(degradado) ?? hsv
  const sinSaturacion = hsvAHex({ ...hsvPuro, s: 0, v: hsv.v })
  const saturado = hsvAHex({ ...hsvPuro, s: 1, v: hsv.v })

  return (
    <div className='color-tarjeta'>
      <div className='color-tarjeta-fila'>
        <span
          className='color-tarjeta-muestra'
          aria-hidden='true'
          style={{ backgroundColor: color }}
        />
        <span className='color-tarjeta-datos'>
          <span className='color-tarjeta-etiqueta'>{etiqueta}</span>
          <code>{color.toUpperCase()}</code>
        </span>
        <button
          type='button'
          className='color-tarjeta-pin'
          aria-pressed={fijado}
          aria-label={t('Fijar {nombre}', { nombre: etiqueta })}
          onClick={alAlternarFijado}
        >
          <span aria-hidden='true'>📌</span>{' '}
          <span aria-hidden='true'>{fijado ? t('Fijado') : t('Fijar')}</span>
        </button>
      </div>
      <div className='color-tarjeta-formatos'>
        {FORMATOS_COLOR.map((formato) => (
          <button
            key={formato}
            type='button'
            aria-label={t('Copiar {formato} de {nombre}', {
              formato: formato.toUpperCase(),
              nombre: etiqueta,
            })}
            onClick={() =>
              copia.copiar(formatearColor(color, formato) ?? color)
            }
          >
            {formato.toUpperCase()}
          </button>
        ))}
        <span className='color-tarjeta-copia' role='status' aria-live='polite'>
          {copia.estado === 'ok'
            ? t('Color copiado')
            : copia.estado === 'error'
              ? t('Error al copiar el color')
              : ''}
        </span>
      </div>
      {alCambiarBrillo && alCambiarSaturacion && (
        <>
          <Ajuste
            etiqueta={t('Brillo')}
            ariaLabel={t('Brillo de {nombre}', { nombre: etiqueta })}
            ariaValueText={t('Brillo {valor}%', { valor: brillo })}
            valor={brillo}
            gradiente={`linear-gradient(90deg, #000, ${degradado})`}
            alCambiar={alCambiarBrillo}
          />
          <Ajuste
            etiqueta={t('Saturación')}
            ariaLabel={t('Saturación de {nombre}', { nombre: etiqueta })}
            ariaValueText={t('Saturación {valor}%', { valor: saturacion })}
            valor={saturacion}
            gradiente={`linear-gradient(90deg, ${sinSaturacion}, ${saturado})`}
            alCambiar={alCambiarSaturacion}
          />
        </>
      )}
    </div>
  )
}

interface Props {
  /** se llama después de aplicar los roles al editor de texto */
  alAplicarRoles?: () => void
}

/**
 * Pantalla del constructor de paletas: color base con el disco, armonía,
 * colores generados y paletas guardadas en este navegador.
 */
export const ConstructorPaletas = ({ alAplicarRoles }: Props) => {
  const { t } = useContext(IdiomaContext)
  const {
    paletaActual: paleta,
    paletas,
    cambiarColor,
    cambiarArmonia,
    cambiarPaso,
    cambiarBrilloGenerado,
    cambiarSaturacionGenerado,
    alternarFijado,
    guardarActual,
    aplicar,
    eliminar,
    puedeDeshacer,
    puedeRehacer,
    deshacer,
    rehacer,
  } = useContext(PaletasContext)
  // null = el usuario no tocó el nombre: se muestra el sugerido, que sigue
  // cambiando con la paleta actual. Al escribir, su valor manda.
  const [nombreNuevo, setNombreNuevo] = useState<string | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [paletasAbiertas, setPaletasAbiertas] = useState(false)
  const botonMisPaletas = useRef<HTMLButtonElement>(null)

  const { color, armonia } = paleta
  const paso = paleta.paso ?? PASO_ARMONIA_POR_DEFECTO
  const { minimo: pasoMinimo, maximo: pasoMaximo } = rangoPaso(armonia)
  const pasoConfigurable = armonia === 'analogico' || armonia === 'split'
  const activo = presetPaletaActivo(paleta)
  const coloresPaleta = coloresDePaleta(paleta)
  const generados = coloresPaleta.slice(1)
  const generadosPuros = coloresArmonia(color, armonia, paso)
  const totalArmonia = totalColoresArmonia(paleta)
  const esFijado = (indice: number) =>
    indice >= totalArmonia || typeof paleta.fijados?.[indice] === 'string'
  const firmaPaleta = coloresPaleta.join('|')
  const nombreArmonia = t(NOMBRES_ARMONIA[armonia])
  const numeroPaleta = paletas.length + 1
  const valorNombre =
    nombreNuevo ?? `${numeroPaleta}. ${color.toUpperCase()} · ${nombreArmonia}`
  // la última paleta guardada (o los defaults) es la frontera: guardar solo
  // tiene sentido cuando el borrador ya no coincide con ella
  const referencia = paletas[paletas.length - 1]
  const hayCambios = !esMismaPaleta(paleta, referencia ?? PALETA_POR_DEFECTO)
  const nombreLimpio = valorNombre.trim()
  const puedeGuardar = hayCambios && nombreLimpio !== ''
  const reemplaza = paletas.some(
    ({ nombre }) => nombre.toLowerCase() === nombreLimpio.toLowerCase(),
  )

  // el diálogo se cierra con Escape y devuelve el foco al botón que lo abrió
  useEffect(() => {
    if (!paletasAbiertas) return

    function alPresionar(e: KeyboardEvent) {
      if (e.key !== 'Escape') return

      setPaletasAbiertas(false)
      botonMisPaletas.current?.focus()
    }

    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [paletasAbiertas])

  // si se borran todas las paletas guardadas, el diálogo deja de tener sentido
  useEffect(() => {
    if (paletas.length === 0) setPaletasAbiertas(false)
  }, [paletas.length])

  function cerrarPaletas() {
    setPaletasAbiertas(false)
    botonMisPaletas.current?.focus()
  }

  function guardarPaleta(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!puedeGuardar) return

    const nombre = guardarActual(valorNombre)
    if (!nombre) return

    setNombreNuevo(null)
    setMensaje(t('Paleta «{nombre}» guardada', { nombre }))
  }

  function aplicarPaleta(guardada: PaletaGuardada) {
    aplicar(guardada)
    setMensaje(t('Paleta «{nombre}» aplicada', { nombre: guardada.nombre }))
  }

  function eliminarPaleta(nombre: string) {
    eliminar(nombre)
    setMensaje(t('Paleta «{nombre}» eliminada', { nombre }))
  }

  return (
    <section className='seccion'>
      <h2>{t('Constructor de paletas')}</h2>
      <p className='pantalla-pendiente'>
        {t('Elegí un color base para empezar tu paleta.')}
      </p>
      <div className='temas paletas-presets'>
        <label className='temas-selector'>
          <span>{t('Paleta:')}</span>
          <select
            value={activo ?? ''}
            onChange={(e) => {
              const preset = PRESETS_PALETA.find(
                ({ id }) => id === e.target.value,
              )
              if (preset) aplicar(preset.paleta)
            }}
          >
            <option value='' disabled>
              {t('Personalizado')}
            </option>
            {PRESETS_PALETA.map(({ id, nombre }) => (
              <option key={id} value={id}>
                {t(nombre)}
              </option>
            ))}
          </select>
        </label>
        {paletas.length > 0 && (
          <button
            ref={botonMisPaletas}
            type='button'
            aria-haspopup='dialog'
            onClick={() => setPaletasAbiertas(true)}
          >
            {t('Mis paletas')}{' '}
            <span className='mis-temas-cuenta'>({paletas.length})</span>
          </button>
        )}
        <button
          type='button'
          className='temas-reset'
          onClick={() => aplicar(PALETA_POR_DEFECTO)}
        >
          {t('Restablecer paleta')} <span aria-hidden='true'>↺</span>
        </button>
      </div>
      <div className='deshacer-rehacer paleta-deshacer'>
        <button type='button' onClick={deshacer} disabled={!puedeDeshacer}>
          <span aria-hidden='true'>↶</span> {t('Deshacer')}
        </button>
        <button type='button' onClick={rehacer} disabled={!puedeRehacer}>
          <span aria-hidden='true'>↷</span> {t('Rehacer')}
        </button>

        <form className='guardar-tema guardar-paleta' onSubmit={guardarPaleta}>
          <label>
            <span>{t('Guardar paleta actual')}</span>
            <input
              type='text'
              value={valorNombre}
              maxLength={64}
              placeholder={t('Mi paleta')}
              onChange={(e) => setNombreNuevo(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              onClick={(e) => e.currentTarget.select()}
            />
          </label>
          <button
            type='submit'
            className='guardar-tema-boton guardar-paleta-boton'
            aria-label={t('Guardar paleta')}
            title={t('Guardar paleta')}
            disabled={!puedeGuardar}
          >
            <svg
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.8'
              strokeLinecap='round'
              strokeLinejoin='round'
              aria-hidden='true'
              focusable='false'
            >
              <path d='M5 3h11l3 3v15H5z' />
              <path d='M8 3v6h8V3' />
              <path d='M8 15h8v6H8z' />
            </svg>
          </button>
          <span className='sr-only' role='status' aria-live='polite'>
            {mensaje}
          </span>
        </form>
      </div>
      {reemplaza && hayCambios && (
        <p className='aviso-reemplazo' role='status'>
          <span aria-hidden='true'>⚠ </span>
          {t('Ya existe una paleta «{nombre}»; guardar la reemplaza.', {
            nombre: nombreLimpio,
          })}
        </p>
      )}
      <div className='constructor-paletas'>
        <RuedaColor
          color={color}
          coloresGenerados={generados}
          onCambiarColor={cambiarColor}
        />
        <div className='paleta-columna'>
          <div className='paleta-controles'>
            <label className='armonia-selector'>
              <span>{t('Armonía')}</span>
              <select
                value={armonia}
                onChange={(e) => cambiarArmonia(e.target.value as Armonia)}
              >
                {ARMONIAS.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {t(NOMBRES_ARMONIA[opcion])}
                  </option>
                ))}
              </select>
            </label>
            {pasoConfigurable && (
              <label className='armonia-paso'>
                <span>{t('Paso de armonía')}</span>
                <input
                  type='range'
                  min={pasoMinimo}
                  max={pasoMaximo}
                  step={5}
                  value={paso}
                  aria-label={t('Paso de armonía')}
                  aria-valuetext={t('{valor} grados', { valor: paso })}
                  onChange={(e) => cambiarPaso(Number(e.target.value))}
                />
                <output>{t('{valor}°', { valor: paso })}</output>
              </label>
            )}
          </div>
          <div className='colores-paleta'>
            <Muestra
              etiqueta={t('Seleccionado')}
              color={color}
              fijado={esFijado(0)}
              alAlternarFijado={() => alternarFijado(0)}
            />
            {generados.map((generado, indice) => {
              const posicion = indice + 1
              const esExtra = posicion >= totalArmonia
              const etiqueta = esExtra
                ? t('Color fijado {numero}', {
                    numero: posicion - totalArmonia + 1,
                  })
                : generadosPuros.length > 1
                  ? `${nombreArmonia} ${indice + 1}`
                  : nombreArmonia

              return (
                <Muestra
                  // clave estable: si incluyera el color, cada cambio de brillo
                  // remontaría el input y se cortaría el arrastre
                  key={`${armonia}-${indice}`}
                  etiqueta={etiqueta}
                  color={generado}
                  colorPuro={generadosPuros[indice]}
                  fijado={esFijado(posicion)}
                  alAlternarFijado={() => alternarFijado(posicion)}
                  alCambiarBrillo={(brillo) =>
                    cambiarBrilloGenerado(indice, brillo)
                  }
                  alCambiarSaturacion={(saturacion) =>
                    cambiarSaturacionGenerado(indice, saturacion)
                  }
                />
              )
            })}
          </div>
        </div>
      </div>

      <PaletaAleatoria />

      <PaletaDesdeImagen />

      <IntercambioPaleta />

      <ContrastePaleta />

      <RolesPaleta alAplicar={alAplicarRoles} />

      <EscalasTonales />

      {paletasAbiertas && paletas.length > 0 && (
        <div
          className='dialogo-fondo'
          role='presentation'
          onClick={cerrarPaletas}
        >
          <div
            className='dialogo'
            role='dialog'
            aria-modal='true'
            aria-labelledby='titulo-mis-paletas'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='dialogo-header'>
              <h3 id='titulo-mis-paletas'>{t('Mis paletas')}</h3>
              <button
                type='button'
                className='dialogo-cerrar'
                aria-label={t('Cerrar')}
                onClick={cerrarPaletas}
                autoFocus
              >
                ×
              </button>
            </div>
            <div className='dialogo-temas'>
              {paletas.map((guardada) => (
                <span key={guardada.nombre} className='paleta-guardada'>
                  <button
                    type='button'
                    className='paleta-aplicar'
                    aria-pressed={
                      coloresDePaleta(guardada).join('|') === firmaPaleta
                    }
                    onClick={() => {
                      aplicarPaleta(guardada)
                      cerrarPaletas()
                    }}
                  >
                    <span className='paleta-muestras' aria-hidden='true'>
                      {coloresDePaleta(guardada).map((muestra, indice) => (
                        <span
                          key={`${muestra}-${indice}`}
                          style={{ backgroundColor: muestra }}
                        />
                      ))}
                    </span>
                    <span>{guardada.nombre}</span>
                  </button>
                  <button
                    type='button'
                    className='paleta-borrar'
                    aria-label={t('Eliminar paleta {nombre}', {
                      nombre: guardada.nombre,
                    })}
                    onClick={() => eliminarPaleta(guardada.nombre)}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
