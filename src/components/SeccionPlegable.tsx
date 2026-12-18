import { useState } from 'react'
import type { ReactNode } from 'react'

interface BotonPlegableProps {
  titulo: ReactNode
  abierta: boolean
  id: string
  alAlternar: () => void
}

/**
 * Botón de una sección plegable. Se usa solo dentro del encabezado, así que
 * el título conserva la jerarquía de heading y el control sigue siendo un
 * botón accesible con `aria-expanded` y `aria-controls`.
 */
export const BotonPlegable = ({
  titulo,
  abierta,
  id,
  alAlternar,
}: BotonPlegableProps) => (
  <button
    type='button'
    className='seccion-plegable-toggle'
    aria-expanded={abierta}
    aria-controls={id}
    onClick={alAlternar}
  >
    <span className='seccion-plegable-texto'>{titulo}</span>
    <span className='seccion-plegable-flecha' aria-hidden='true'>
      ▾
    </span>
  </button>
)

interface SeccionPlegableProps {
  id: string
  titulo: ReactNode
  children: ReactNode
  className?: string
  /** nivel del heading: 2 para secciones de pantalla, 3 para subsecciones */
  nivel?: 2 | 3
  abiertaInicial?: boolean
  /** acciones alineadas a la derecha, fuera del botón del título */
  acciones?: ReactNode
}

/**
 * Sección plegable de la pantalla de paletas. El contenido se monta una sola
 * vez y se oculta con `hidden`, igual que las secciones del editor de texto,
 * para no perder foco ni estado al cerrar y volver a abrir.
 */
export const SeccionPlegable = ({
  id,
  titulo,
  children,
  className,
  nivel = 3,
  abiertaInicial = false,
  acciones,
}: SeccionPlegableProps) => {
  const [abierta, setAbierta] = useState(abiertaInicial)
  const Titulo = nivel === 2 ? 'h2' : 'h3'
  const clases = ['seccion-plegable', className].filter(Boolean).join(' ')

  return (
    <section className={clases}>
      <div className='seccion-plegable-encabezado'>
        <Titulo className='seccion-plegable-titulo'>
          <BotonPlegable
            titulo={titulo}
            abierta={abierta}
            id={id}
            alAlternar={() => setAbierta((valor) => !valor)}
          />
        </Titulo>
        {acciones && (
          <div className='seccion-plegable-acciones'>{acciones}</div>
        )}
      </div>
      <div id={id} className='seccion-plegable-contenido' hidden={!abierta}>
        {children}
      </div>
    </section>
  )
}
