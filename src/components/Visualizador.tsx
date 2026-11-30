import { Fragment, useContext, useEffect, useRef, useState } from 'react'
import { EstilosContext } from '../context/estilosContext'
import { IdiomaContext } from '../context/idiomaContext'
import { descargarImagen } from '../lib/descargarImagen'
import { estilosToPreviewStyle } from '../lib/estilos'
import {
  MARCAS_INLINE,
  alternarMarca,
  quitarMarcas,
  rangoTieneMarca,
  tramosAHtml,
} from '../lib/formato'
import { BarraFormato } from './BarraFormato'
import { EditableText } from './EditableText'
import type {
  CampoTexto,
  Contenido,
  MarcaInline,
  ParametrosVisualizador,
  SeleccionTexto,
} from '../types'
import type { ElementType, KeyboardEvent } from 'react'

interface CampoPreview {
  campo: CampoTexto
  etiqueta: string
  nombre: string
}

// estructura del preview: qué campo edita, con qué etiqueta HTML y cómo
// nombra ese campo para lectores de pantalla
const CAMPOS: CampoPreview[] = [
  { campo: 'titulo', etiqueta: 'h2', nombre: 'Título' },
  { campo: 'parrafo1', etiqueta: 'p', nombre: 'Párrafo 1' },
  { campo: 'parrafo2', etiqueta: 'p', nombre: 'Párrafo 2' },
  { campo: 'subtitulo', etiqueta: 'h3', nombre: 'Subtítulo' },
  { campo: 'parrafo3', etiqueta: 'p', nombre: 'Párrafo 3' },
]

// la cita en bloque solo tiene sentido en párrafos
const CAMPOS_CITA: CampoTexto[] = ['parrafo1', 'parrafo2', 'parrafo3']

const puedeSerCita = (campo: CampoTexto): boolean => CAMPOS_CITA.includes(campo)

interface ParametrosContenidoTexto {
  contenido: Contenido
}

/**
 * Texto no editable para la vista limpia: los mismos campos y etiquetas que el
 * preview, pero sin contentEditable ni nombres accesibles de campo.
 */
const ContenidoTexto = ({ contenido }: ParametrosContenidoTexto) => (
  <>
    {CAMPOS.map(({ campo, etiqueta }) => {
      const Tag = etiqueta as ElementType
      const bloque = (
        <Tag
          key={campo}
          dangerouslySetInnerHTML={{
            __html: tramosAHtml(contenido.tramos[campo]),
          }}
        />
      )

      return contenido.citas[campo] && etiqueta === 'p' ? (
        <blockquote key={campo}>{bloque}</blockquote>
      ) : (
        <Fragment key={campo}>{bloque}</Fragment>
      )
    })}
  </>
)

export const Visualizador = ({
  contenido,
  actualizarCampo,
  alternarCita,
  restablecerTexto,
}: ParametrosVisualizador) => {
  const { estilos } = useContext(EstilosContext)
  const { t } = useContext(IdiomaContext)
  const conCapitular = estilos.letraCapitular === 'primera'
  const conSeleccion = estilos.seleccion === 'personalizada'
  const conDegradado = estilos.degradado === 'degradado'
  const conColumnas = estilos.columnas === 'dos'
  const conAnimacion = estilos.animacion === 'entrada'
  const articuloRef = useRef<HTMLElement | null>(null)
  const [estadoImagen, setEstadoImagen] = useState('idle')
  const [vistaLimpia, setVistaLimpia] = useState(false)
  const [seleccion, setSeleccion] = useState<SeleccionTexto | null>(null)
  const botonVistaRef = useRef<HTMLButtonElement | null>(null)
  const cerrarVistaRef = useRef<HTMLButtonElement | null>(null)
  const clasesVisualizador =
    'visualizador' +
    (conCapitular ? ' visualizador-capitular' : '') +
    (conSeleccion ? ' visualizador-seleccion' : '') +
    (conDegradado ? ' visualizador-degradado' : '') +
    (conColumnas ? ' visualizador-columnas' : '') +
    (conAnimacion ? ' visualizador-animacion' : '')

  // la vista limpia bloquea el scroll de la página, lleva el foco al cierre y
  // lo devuelve al botón que la abrió al salir (Escape o "Cerrar")
  useEffect(() => {
    if (!vistaLimpia) return

    const overflowPrevio = document.body.style.overflow
    const botonQueAbrio = botonVistaRef.current
    document.body.style.overflow = 'hidden'
    cerrarVistaRef.current?.focus()

    return () => {
      document.body.style.overflow = overflowPrevio
      botonQueAbrio?.focus()
    }
  }, [vistaLimpia])

  /**
   * Con un solo control enfocable, el Tab se queda en el cierre: es un foco
   * atrapado real y no depende de que el navegador entienda aria-modal.
   */
  function manejarTeclaVistaLimpia(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.preventDefault()
      setVistaLimpia(false)
      return
    }

    if (e.key === 'Tab') {
      e.preventDefault()
      cerrarVistaRef.current?.focus()
    }
  }

  /**
   * Captura el artículo tal como se ve (fondo y estilos incluidos) y dispara
   * la descarga. El estado alimenta el role="status" para lectores de pantalla.
   */
  async function descargarVista() {
    if (!articuloRef.current) return

    setEstadoImagen('generando')
    try {
      await descargarImagen(articuloRef.current, estilos.background)
      setEstadoImagen('listo')
    } catch {
      setEstadoImagen('error')
    }
  }

  const tramosSeleccion = seleccion ? contenido.tramos[seleccion.campo] : []
  const marcasActivas = seleccion
    ? MARCAS_INLINE.filter((marca) =>
        rangoTieneMarca(
          tramosSeleccion,
          seleccion.inicio,
          seleccion.fin,
          marca,
        ),
      )
    : []
  const esCita = seleccion ? contenido.citas[seleccion.campo] : false
  const admiteCita = seleccion ? puedeSerCita(seleccion.campo) : false

  function aplicarMarca(marca: MarcaInline) {
    if (!seleccion) return

    actualizarCampo(
      seleccion.campo,
      alternarMarca(
        contenido.tramos[seleccion.campo],
        seleccion.inicio,
        seleccion.fin,
        marca,
      ),
    )
  }

  function alternarCitaSeleccion() {
    if (!seleccion || !puedeSerCita(seleccion.campo)) return

    alternarCita(seleccion.campo)
  }

  function quitarFormatoSeleccion() {
    if (!seleccion) return

    actualizarCampo(
      seleccion.campo,
      quitarMarcas(
        contenido.tramos[seleccion.campo],
        seleccion.inicio,
        seleccion.fin,
      ),
    )
  }

  // atajos de teclado: el formato lo aplica el estado, no el navegador.
  // EditableText frena el execCommand nativo y este handler hace el trabajo.
  function manejarAtajo(e: KeyboardEvent<HTMLElement>) {
    if (!seleccion || !(e.ctrlKey || e.metaKey) || e.altKey) return

    const atajos: Record<string, MarcaInline> = {
      b: 'negrita',
      i: 'cursiva',
      u: 'subrayado',
    }
    const marca = atajos[e.key.toLowerCase()]
    if (!marca) return

    e.preventDefault()
    aplicarMarca(marca)
  }

  // la barra se cierra al salir de la selección, con Escape, al scrollear o al
  // redimensionar: mantenerla flotando sobre un rango que ya no se ve confunde
  useEffect(() => {
    if (!seleccion) return

    const cerrar = () => setSeleccion(null)
    const alBajar = (e: MouseEvent) => {
      const objetivo = e.target instanceof Element ? e.target : null
      if (objetivo?.closest('.barra-formato')) return
      if (objetivo && articuloRef.current?.contains(objetivo)) return
      cerrar()
    }
    const alTeclear = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') cerrar()
    }

    document.addEventListener('mousedown', alBajar)
    document.addEventListener('keydown', alTeclear)
    window.addEventListener('scroll', cerrar, true)
    window.addEventListener('resize', cerrar)

    return () => {
      document.removeEventListener('mousedown', alBajar)
      document.removeEventListener('keydown', alTeclear)
      window.removeEventListener('scroll', cerrar, true)
      window.removeEventListener('resize', cerrar)
    }
  }, [seleccion])

  return (
    // el encabezado del preview vive sobre el fondo del usuario: debe usar
    // también SU color de texto, si no pierde contraste (ej. tema Editorial:
    // aliceblue sobre beige). La tipografía del header no se toca.
    <section style={{ background: estilos.background, color: estilos.color }}>
      <div className='seccion'>
        <div className='visualizador-header'>
          <h2>{t('Vista previa')}</h2>
          <div className='visualizador-acciones'>
            <button
              type='button'
              onClick={descargarVista}
              disabled={estadoImagen === 'generando'}
            >
              {estadoImagen === 'generando'
                ? t('Generando…')
                : t('Descargar imagen')}
            </button>
            <button
              type='button'
              ref={botonVistaRef}
              onClick={() => setVistaLimpia(true)}
            >
              {t('Vista limpia')} <span aria-hidden='true'>⛶</span>
            </button>
            <button type='button' onClick={restablecerTexto}>
              {t('Restablecer texto')} ↺
            </button>
            <p className='estado-imagen' role='status'>
              {estadoImagen === 'generando' && t('Generando imagen…')}
              {estadoImagen === 'listo' && t('Imagen descargada.')}
              {estadoImagen === 'error' &&
                t('No se pudo generar la imagen. Intentá de nuevo.')}
            </p>
          </div>
        </div>

        <article
          ref={articuloRef}
          className={clasesVisualizador}
          spellCheck='false'
          style={estilosToPreviewStyle(estilos)}
          onKeyDown={manejarAtajo}
        >
          {CAMPOS.map(({ campo, etiqueta, nombre }) => {
            const editable = (
              <EditableText
                campo={campo}
                etiqueta={etiqueta}
                nombre={t(nombre)}
                tramos={contenido.tramos[campo]}
                onCambio={(tramos) => actualizarCampo(campo, tramos)}
                onSeleccion={setSeleccion}
              />
            )

            return contenido.citas[campo] && etiqueta === 'p' ? (
              <blockquote key={campo}>{editable}</blockquote>
            ) : (
              <Fragment key={campo}>{editable}</Fragment>
            )
          })}
        </article>

        {seleccion && (
          <BarraFormato
            rect={seleccion.rect}
            marcas={marcasActivas}
            esCita={esCita}
            puedeCita={admiteCita}
            colorResaltado={estilos.resaltadoFondo}
            onMarca={aplicarMarca}
            onCita={alternarCitaSeleccion}
            onQuitar={quitarFormatoSeleccion}
          />
        )}
      </div>

      {vistaLimpia && (
        <div
          className='vista-limpia'
          role='dialog'
          aria-modal='true'
          aria-label={t('Vista limpia')}
          style={{ background: estilos.background, color: estilos.color }}
          onKeyDown={manejarTeclaVistaLimpia}
        >
          <button
            type='button'
            ref={cerrarVistaRef}
            className='vista-limpia-cerrar'
            onClick={() => setVistaLimpia(false)}
          >
            {t('Cerrar vista limpia')} <span aria-hidden='true'>✕</span>
          </button>
          <article
            className={clasesVisualizador}
            spellCheck='false'
            style={estilosToPreviewStyle(estilos)}
          >
            <ContenidoTexto contenido={contenido} />
          </article>
        </div>
      )}
    </section>
  )
}
