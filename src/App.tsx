import { lazy, Suspense, useContext, useEffect, useRef, useState } from 'react'
import './App.css'
import { BarraLateral } from './components/BarraLateral'
import { ComparadorPaletas } from './components/ComparadorPaletas'
import { ConstructorPaletas } from './components/ConstructorPaletas'
import { StyleEditor } from './components/style_editor/StyleEditor'
import { VistaComponentes } from './components/VistaComponentes'
import { VistaPaleta } from './components/VistaPaleta'
import { Visualizador } from './components/Visualizador'
import { EstilosContext } from './context/estilosContext'
import { IdiomaContext } from './context/idiomaContext'
import { PaletasContext } from './context/paletasContext'
import { ESTILOS_POR_DEFECTO } from './lib/estilos'
import { decodificarEstado, limpiarHashCompartido } from './lib/compartir'
import {
  CLAVE_TEXTO,
  borrarDatos,
  cargarCrudo,
  guardarObjeto,
} from './lib/persistencia'
import {
  contenidoDesdeTexto,
  sanearContenido,
  textoPlano,
  tieneFormato,
} from './lib/formato'
import { esTextoPorDefecto, textoPorDefecto } from './lib/texto'
import type { CampoTexto, Contenido, Pantalla, Tramos } from './types'

// el snippet vive debajo del preview: cargarlo en un chunk aparte saca del
// bundle inicial el resaltado y la generación de código
const SalidaCodigo = lazy(() =>
  import('./components/Salida').then((modulo) => ({
    default: modulo.SalidaCodigo,
  })),
)

const SalidaPaleta = lazy(() =>
  import('./components/SalidaPaleta').then((modulo) => ({
    default: modulo.SalidaPaleta,
  })),
)

const App = () => {
  const { aplicarEstilos, limpiarHistorial } = useContext(EstilosContext)
  const { deshacer: deshacerEstilos, rehacer: rehacerEstilos } =
    useContext(EstilosContext)
  const { deshacer: deshacerPaleta, rehacer: rehacerPaleta } =
    useContext(PaletasContext)
  const { idioma, t } = useContext(IdiomaContext)
  const [pantalla, setPantalla] = useState<Pantalla>('texto')
  const [mensajeBorrado, setMensajeBorrado] = useState('')

  // init lazy: un enlace compartido gana; si no hay, la sesión anterior (si
  // lo hay y es válido) gana sobre los defaults. El texto de presentación se
  // normaliza al idioma activo; una edición guardada se respeta.
  const [contenido, setContenido] = useState<Contenido>(() => {
    const inicial =
      decodificarEstado(window.location.hash)?.contenido ??
      sanearContenido(cargarCrudo(CLAVE_TEXTO), textoPorDefecto(idioma))
    const porDefecto =
      !tieneFormato(inicial) && esTextoPorDefecto(textoPlano(inicial))

    return porDefecto ? contenidoDesdeTexto(textoPorDefecto(idioma)) : inicial
  })
  const idiomaPrevio = useRef(idioma)

  // el enlace compartido se aplica UNA vez: se limpia el hash para que las
  // ediciones posteriores no se pisen al recargar
  useEffect(() => {
    limpiarHashCompartido()
  }, [])

  // atajos: Ctrl/Cmd+Z deshace; Ctrl/Cmd+Shift+Z o Ctrl+Y rehace. Cada
  // pantalla opera su propio historial y los campos editables conservan el
  // undo nativo del navegador.
  useEffect(() => {
    function alPresionar(e: KeyboardEvent) {
      const objetivo = e.target
      if (
        objetivo instanceof HTMLElement &&
        (objetivo.isContentEditable ||
          /^(input|textarea|select)$/i.test(objetivo.tagName))
      ) {
        return
      }

      if (!(e.ctrlKey || e.metaKey) || e.altKey) return

      const deshacer = pantalla === 'paleta' ? deshacerPaleta : deshacerEstilos
      const rehacer = pantalla === 'paleta' ? rehacerPaleta : rehacerEstilos
      const tecla = e.key.toLowerCase()
      if (tecla === 'z' && !e.shiftKey) {
        e.preventDefault()
        deshacer()
      } else if ((tecla === 'z' && e.shiftKey) || tecla === 'y') {
        e.preventDefault()
        rehacer()
      }
    }

    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [pantalla, deshacerEstilos, rehacerEstilos, deshacerPaleta, rehacerPaleta])

  // el texto se guarda en cada edición; el aviso de privacidad está en el
  // footer (se guarda solo en este navegador, no se envía a ningún lado)
  useEffect(() => {
    guardarObjeto(CLAVE_TEXTO, contenido)
  }, [contenido])

  // al cambiar de idioma solo se traduce el texto de presentación: si el
  // usuario ya escribió el suyo, se queda intacto
  useEffect(() => {
    if (idiomaPrevio.current === idioma) return

    idiomaPrevio.current = idioma
    setContenido((prev) =>
      !tieneFormato(prev) && esTextoPorDefecto(textoPlano(prev))
        ? contenidoDesdeTexto(textoPorDefecto(idioma))
        : prev,
    )
  }, [idioma])

  function actualizarCampo(campo: CampoTexto, tramos: Tramos) {
    setContenido((prev) => ({
      ...prev,
      tramos: { ...prev.tramos, [campo]: tramos },
    }))
  }

  function alternarCita(campo: CampoTexto) {
    setContenido((prev) => ({
      ...prev,
      citas: { ...prev.citas, [campo]: !prev.citas[campo] },
    }))
  }

  function restablecerTexto() {
    setContenido(contenidoDesdeTexto(textoPorDefecto(idioma)))
  }

  // acción destructiva: pide confirmación antes de borrar nada
  function borrarDatosGuardados() {
    const confirmado = window.confirm(
      t(
        'Se borrarán tu texto, estilos y paletas guardados en este navegador. ¿Continuar?',
      ),
    )
    if (!confirmado) return

    borrarDatos()
    restablecerTexto()
    aplicarEstilos(ESTILOS_POR_DEFECTO)
    // el historial es de la sesión: si se borran los datos, no queda rastro
    limpiarHistorial()
    setMensajeBorrado(t('Datos guardados borrados'))
  }

  return (
    <div className='app-layout'>
      <BarraLateral pantalla={pantalla} cambiarPantalla={setPantalla} />
      <div className='app-contenido'>
        <main>
          {pantalla === 'texto' ? (
            <>
              <StyleEditor />
              <Visualizador
                contenido={contenido}
                actualizarCampo={actualizarCampo}
                alternarCita={alternarCita}
                restablecerTexto={restablecerTexto}
              />
              <Suspense
                fallback={
                  <p className='salida-codigo cargando-codigo' role='status'>
                    {t('Cargando código…')}
                  </p>
                }
              >
                <SalidaCodigo contenido={contenido} />
              </Suspense>
            </>
          ) : (
            <>
              <ConstructorPaletas alAplicarRoles={() => setPantalla('texto')} />
              <VistaPaleta />
              <VistaComponentes />
              <ComparadorPaletas />
              <Suspense
                fallback={
                  <p className='salida-codigo cargando-codigo' role='status'>
                    {t('Cargando código…')}
                  </p>
                }
              >
                <SalidaPaleta />
              </Suspense>
            </>
          )}
        </main>
        <footer className='footer'>
          <p>
            {t('Hecho con ❤ por')}{' '}
            <a
              target='_blank'
              rel='noreferrer'
              href='https://sebaromerox.github.io/portafolios/'
            >
              Seba Romero
            </a>
          </p>
          <p className='nota-privacidad'>
            <span aria-hidden='true'>🔒 </span>
            {t(
              'Guardado local: tu texto, estilos y paletas se quedan en este navegador (localStorage); en un equipo compartido, quienes tengan acceso podrán verlos.',
            )}{' '}
            <button
              type='button'
              className='borrar-datos'
              onClick={borrarDatosGuardados}
            >
              {t('Borrar datos guardados')}
            </button>
            <span className='sr-only' role='status' aria-live='polite'>
              {mensajeBorrado}
            </span>
          </p>
          <p className='version-app'>v0.1.0</p>
        </footer>
      </div>
    </div>
  )
}

export default App
