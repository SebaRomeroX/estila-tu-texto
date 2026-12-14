import { useContext, useRef, useState } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import { coloresDePaleta } from '../lib/coloresPaleta'
import { descargarImagen } from '../lib/descargarImagen'
import { rolesVistaPaleta } from '../lib/vistaPaleta'

/**
 * Muestra la paleta activa aplicada a una interfaz de ejemplo y permite
 * descargarla como PNG. El fondo del lienzo se pasa aparte a la exportación:
 * html-to-image no hereda el background del contenedor.
 */
export const VistaPaleta = () => {
  const { paletaActual } = useContext(PaletasContext)
  const { t } = useContext(IdiomaContext)
  const lienzoRef = useRef<HTMLDivElement | null>(null)
  const [estadoImagen, setEstadoImagen] = useState('idle')
  const colores = coloresDePaleta(paletaActual)
  const roles = rolesVistaPaleta(colores)

  async function descargarVista() {
    if (!lienzoRef.current) return

    setEstadoImagen('generando')
    try {
      await descargarImagen(
        lienzoRef.current,
        roles.fondo,
        'estila-tu-paleta.png',
      )
      setEstadoImagen('listo')
    } catch {
      setEstadoImagen('error')
    }
  }

  return (
    <section className='seccion vista-paleta-seccion'>
      <div className='visualizador-header'>
        <h2>{t('Vista previa de la paleta')}</h2>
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
          <p className='estado-imagen' role='status'>
            {estadoImagen === 'generando' && t('Generando imagen…')}
            {estadoImagen === 'listo' && t('Imagen descargada.')}
            {estadoImagen === 'error' &&
              t('No se pudo generar la imagen. Intentá de nuevo.')}
          </p>
        </div>
      </div>

      <div
        ref={lienzoRef}
        className='vista-paleta-lienzo'
        role='img'
        aria-label={t('Vista previa de la paleta aplicada')}
        style={{ backgroundColor: roles.fondo, color: roles.texto }}
      >
        <div className='vista-paleta-nav'>
          <strong>{t('Marca')}</strong>
          <span
            className='vista-paleta-punto'
            style={{ backgroundColor: roles.acento }}
          />
          <span>{t('Ejemplo')}</span>
        </div>

        <div className='vista-paleta-cuerpo'>
          <p className='vista-paleta-eyebrow'>{t('Vista previa')}</p>
          <h3>{t('Tu paleta en contexto')}</h3>
          <p className='vista-paleta-texto'>
            {t('Así se ven los colores de tu paleta en una interfaz real.')}
          </p>

          <div className='vista-paleta-tarjetas'>
            <article
              className='vista-paleta-tarjeta'
              style={{
                backgroundColor: roles.superficie,
                color: roles.textoSuperficie,
              }}
            >
              <h4>{t('Tarjeta')}</h4>
              <p>{t('Superficie con el segundo color de la paleta.')}</p>
              <span
                className='vista-paleta-boton'
                style={{
                  backgroundColor: roles.acento,
                  color: roles.textoAcento,
                }}
              >
                {t('Botón de ejemplo')}
              </span>
            </article>

            <div className='vista-paleta-muestras'>
              {colores.map((color, indice) => (
                <span
                  key={`${color}-${indice}`}
                  style={{ backgroundColor: color }}
                  title={color.toUpperCase()}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
