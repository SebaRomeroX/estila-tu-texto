import { useContext, useState } from 'react'
import { EstilosContext } from '../context/estilosContext'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import { coloresDePaleta, totalColoresArmonia } from '../lib/coloresPaleta'
import { NOMBRES_ARMONIA } from '../lib/paletasGuardadas'
import {
  NOMBRES_ROLES,
  ROLES_SEMANTICOS,
  indicesRoles,
  resolverRoles,
} from '../lib/rolesPaleta'
import { SeccionPlegable } from './SeccionPlegable'

interface Props {
  /** avisa que los roles ya se aplicaron (la app cambia a la pantalla de texto) */
  alAplicar?: () => void
}

/**
 * Asignación de roles semánticos de la paleta activa. Cada rol elige un color
 * de la paleta y se exporta como variable estable en el CSS; el botón los
 * aplica de una vez al editor de texto (fondo, texto y borde).
 */
export const RolesPaleta = ({ alAplicar }: Props) => {
  const { paletaActual, cambiarRol } = useContext(PaletasContext)
  const { estilos, aplicarEstilos } = useContext(EstilosContext)
  const { t } = useContext(IdiomaContext)
  const [mensaje, setMensaje] = useState('')

  const colores = coloresDePaleta(paletaActual)
  const indices = indicesRoles(paletaActual)
  const roles = resolverRoles(paletaActual)
  const nombreArmonia = t(NOMBRES_ARMONIA[paletaActual.armonia])
  const totalArmonia = totalColoresArmonia(paletaActual)
  const generadosArmonia = totalArmonia - 1
  const etiquetas = colores.map((_, indice) => {
    if (indice === 0) return t('Base')
    if (indice >= totalArmonia) {
      return t('Color fijado {numero}', {
        numero: indice - totalArmonia + 1,
      })
    }
    return generadosArmonia > 1 ? `${nombreArmonia} ${indice}` : nombreArmonia
  })

  function aplicarAlTexto() {
    aplicarEstilos({
      ...estilos,
      background: roles.fondo,
      color: roles.texto,
      borde: 'si',
      bordeColor: roles.borde,
    })
    setMensaje(t('Roles aplicados al editor de texto'))
    alAplicar?.()
  }

  return (
    <SeccionPlegable
      id='roles-paleta'
      titulo={t('Roles semánticos')}
      className='roles-paleta'
    >
      <p className='roles-paleta-ayuda'>
        {t(
          'Asigná un color de la paleta a cada rol y exportalo como variable CSS.',
        )}
      </p>
      <div className='roles-lista'>
        {ROLES_SEMANTICOS.map((rol) => (
          <label className='rol-campo' key={rol}>
            <span>{t(NOMBRES_ROLES[rol])}</span>
            <span
              className='rol-muestra'
              aria-hidden='true'
              style={{ backgroundColor: roles[rol] }}
            />
            <select
              aria-label={t('Color para {rol}', {
                rol: t(NOMBRES_ROLES[rol]),
              })}
              value={indices[rol]}
              onChange={(e) => cambiarRol(rol, Number(e.target.value))}
            >
              {colores.map((color, indice) => (
                <option key={`${rol}-${indice}`} value={indice}>
                  {etiquetas[indice]} · {color.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className='roles-acciones'>
        <button type='button' onClick={aplicarAlTexto}>
          {t('Aplicar roles al editor de texto')}
        </button>
        <span className='sr-only' role='status' aria-live='polite'>
          {mensaje}
        </span>
      </div>
    </SeccionPlegable>
  )
}
