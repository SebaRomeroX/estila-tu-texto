import { describe, expect, it } from 'vitest'
import { elegirTextoLegible, rolesVistaPaleta } from './vistaPaleta'

describe('elegirTextoLegible', () => {
  it('elige blanco sobre fondos oscuros y negro sobre claros', () => {
    expect(elegirTextoLegible('#000000')).toBe('#ffffff')
    expect(elegirTextoLegible('#ffffff')).toBe('#000000')
    expect(elegirTextoLegible('#777777')).toBe('#000000')
  })

  it('cae a negro si el fondo no es hexadecimal', () => {
    expect(elegirTextoLegible('azul')).toBe('#000000')
  })
})

describe('rolesVistaPaleta', () => {
  it('reparte fondo, superficie y acento con texto legible', () => {
    const roles = rolesVistaPaleta(['#000000', '#ffffff', '#ff0000'])

    expect(roles).toEqual({
      fondo: '#000000',
      texto: '#ffffff',
      superficie: '#ffffff',
      textoSuperficie: '#000000',
      acento: '#ff0000',
      textoAcento: '#000000',
    })
  })

  it('hereda los roles que faltan de la paleta de un solo color', () => {
    expect(rolesVistaPaleta(['#000000'])).toEqual({
      fondo: '#000000',
      texto: '#ffffff',
      superficie: '#000000',
      textoSuperficie: '#ffffff',
      acento: '#000000',
      textoAcento: '#ffffff',
    })
  })

  it('usa un fondo oscuro cuando la lista está vacía', () => {
    expect(rolesVistaPaleta([])).toEqual({
      fondo: '#000000',
      texto: '#ffffff',
      superficie: '#000000',
      textoSuperficie: '#ffffff',
      acento: '#000000',
      textoAcento: '#ffffff',
    })
  })
})
