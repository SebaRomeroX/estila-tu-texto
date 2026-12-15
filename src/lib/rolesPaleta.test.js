import { describe, expect, it } from 'vitest'
import {
  ROLES_SEMANTICOS,
  firmaRoles,
  indicesRoles,
  resolverRoles,
  rolesPorDefecto,
} from './rolesPaleta'

describe('rolesPorDefecto', () => {
  it('asigna fondo, superficie, acento y texto con más contraste', () => {
    expect(rolesPorDefecto(['#ff0000', '#00ffff'])).toEqual({
      fondo: 0,
      superficie: 1,
      texto: 1,
      acento: 1,
      borde: 1,
    })
  })

  it('elige el texto más contrastado entre varios generados', () => {
    // rojo contra azul contrasta más que contra verde
    expect(rolesPorDefecto(['#ff0000', '#00ff00', '#0000ff'])).toEqual({
      fondo: 0,
      superficie: 1,
      texto: 1,
      acento: 2,
      borde: 1,
    })
  })

  it('toma un color libre para el borde y cae a superficie si no hay', () => {
    const cinco = ['#112233', '#445566', '#778899', '#aabbcc', '#ddeeff']
    const clases = rolesPorDefecto(cinco)

    expect(clases).toEqual({
      fondo: 0,
      superficie: 1,
      texto: 4,
      acento: 2,
      borde: 3,
    })
    expect(rolesPorDefecto(['#112233'])).toEqual({
      fondo: 0,
      superficie: 0,
      texto: 0,
      acento: 0,
      borde: 0,
    })
  })

  it('tolera una lista vacía', () => {
    expect(rolesPorDefecto([])).toEqual({
      fondo: 0,
      superficie: 0,
      texto: 0,
      acento: 0,
      borde: 0,
    })
  })

  it('cae a texto 0 si ningún color tiene contraste válido', () => {
    expect(rolesPorDefecto(['#ff0000', 'no-color'])).toEqual({
      fondo: 0,
      superficie: 1,
      texto: 0,
      acento: 1,
      borde: 1,
    })
  })
})

describe('indicesRoles', () => {
  const PALETA = { color: '#ff0000', armonia: 'triadico' }

  it('usa los defaults cuando no hay asignaciones', () => {
    expect(indicesRoles(PALETA)).toEqual({
      fondo: 0,
      superficie: 1,
      texto: 1,
      acento: 2,
      borde: 1,
    })
  })

  it('respeta las asignaciones manuales válidas', () => {
    expect(
      indicesRoles({
        ...PALETA,
        roles: { fondo: 2, texto: 0, borde: 2 },
      }),
    ).toEqual({
      fondo: 2,
      superficie: 1,
      texto: 0,
      acento: 2,
      borde: 2,
    })
  })

  it('ignora asignaciones fuera de rango o de otro tipo', () => {
    expect(
      indicesRoles({
        ...PALETA,
        roles: {
          fondo: 9,
          superficie: -1,
          texto: 1.5,
          acento: '2',
          borde: 0,
        },
      }),
    ).toEqual({
      fondo: 0,
      superficie: 1,
      texto: 1,
      acento: 2,
      borde: 0,
    })
  })
})

describe('resolverRoles', () => {
  it('devuelve el color de cada rol en el orden de la paleta', () => {
    const roles = resolverRoles({
      color: '#ff0000',
      armonia: 'triadico',
      roles: { fondo: 2, borde: 0 },
    })

    expect(roles).toEqual({
      fondo: '#0000ff',
      superficie: '#00ff00',
      texto: '#00ff00',
      acento: '#0000ff',
      borde: '#ff0000',
    })
  })
})

describe('firmaRoles', () => {
  it('compara los colores resueltos sin distinguir mayúsculas', () => {
    const base = { color: '#FF0000', armonia: 'complementario' }
    const explicita = {
      color: '#ff0000',
      armonia: 'complementario',
      roles: { fondo: 0, texto: 1 },
    }

    expect(firmaRoles(base)).toBe(firmaRoles(explicita))
    expect(firmaRoles(base)).toBe(
      ROLES_SEMANTICOS.map((rol) =>
        resolverRoles(base)[rol].toLowerCase(),
      ).join('|'),
    )
    expect(firmaRoles({ ...base, roles: { fondo: 1 } })).not.toBe(
      firmaRoles(base),
    )
  })
})
