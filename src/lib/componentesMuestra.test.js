import { describe, expect, it } from 'vitest'
import { rolesMuestra } from './componentesMuestra'

describe('rolesMuestra', () => {
  it('resuelve los colores de los componentes desde los roles por defecto', () => {
    expect(
      rolesMuestra({ color: '#ff0000', armonia: 'complementario' }),
    ).toEqual({
      fondo: '#ff0000',
      texto: '#00ffff',
      superficie: '#00ffff',
      textoSuperficie: '#000000',
      acento: '#00ffff',
      textoAcento: '#000000',
      borde: '#00ffff',
      alerta: '#00ffff',
      textoAlerta: '#000000',
      bordeAlerta: '#00ffff',
      codigo: '#ff0000',
      textoCodigo: '#00ffff',
    })
  })

  it('respeta los roles asignados y elige texto legible', () => {
    expect(
      rolesMuestra({
        color: '#ff0000',
        armonia: 'triadico',
        roles: { fondo: 1, superficie: 2, texto: 0, acento: 1, borde: 0 },
      }),
    ).toEqual({
      fondo: '#00ff00',
      texto: '#ff0000',
      superficie: '#0000ff',
      textoSuperficie: '#ffffff',
      acento: '#00ff00',
      textoAcento: '#000000',
      borde: '#ff0000',
      alerta: '#0000ff',
      textoAlerta: '#ffffff',
      bordeAlerta: '#00ff00',
      codigo: '#00ff00',
      textoCodigo: '#ff0000',
    })
  })
})
