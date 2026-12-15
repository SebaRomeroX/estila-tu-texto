import { describe, expect, it } from 'vitest'
import { generatePaleta } from './generatePaleta'

describe('generatePaleta', () => {
  it('genera variables CSS para el color base y el complementario', () => {
    expect(
      generatePaleta({ color: '#ff0000', armonia: 'complementario' }),
    ).toBe(
      [
        '/* Armonía: Complementario */',
        ':root {',
        '  --color-base: #FF0000;',
        '  --color-complementario: #00FFFF;',
        '  --color-fondo: #FF0000;',
        '  --color-superficie: #00FFFF;',
        '  --color-texto: #00FFFF;',
        '  --color-acento: #00FFFF;',
        '  --color-borde: #00FFFF;',
        '}',
      ].join('\n'),
    )
  })

  it('exporta las variables semánticas con los roles asignados', () => {
    const codigo = generatePaleta({
      color: '#ff0000',
      armonia: 'triadico',
      roles: { fondo: 2, superficie: 0, texto: 1, acento: 0, borde: 1 },
    })

    expect(codigo).toContain('  --color-fondo: #0000FF;')
    expect(codigo).toContain('  --color-superficie: #FF0000;')
    expect(codigo).toContain('  --color-texto: #00FF00;')
    expect(codigo).toContain('  --color-acento: #FF0000;')
    expect(codigo).toContain('  --color-borde: #00FF00;')
  })

  it('genera una variable por cada color triádico', () => {
    const codigo = generatePaleta({ color: '#ff0000', armonia: 'triadico' })

    expect(codigo).toContain('--color-triada-1: #00FF00;')
    expect(codigo).toContain('--color-triada-2: #0000FF;')
  })

  it('usa los brillos propios de cada color generado', () => {
    const codigo = generatePaleta({
      color: '#ff0000',
      armonia: 'triadico',
      brillos: [0.5],
    })

    expect(codigo).toContain('--color-triada-1: #008000;')
    expect(codigo).toContain('--color-triada-2: #0000FF;')
  })

  it('usa las saturaciones propias de cada color generado', () => {
    const codigo = generatePaleta({
      color: '#ff0000',
      armonia: 'triadico',
      saturaciones: [0],
    })

    expect(codigo).toContain('--color-triada-1: #FFFFFF;')
    expect(codigo).toContain('--color-triada-2: #0000FF;')
  })

  it('genera las cuatro variables analógicas', () => {
    const codigo = generatePaleta({
      color: '#ff0000',
      armonia: 'analogico',
    })

    expect(codigo.match(/--color-analogico-\d/g)).toHaveLength(4)
  })

  it('traduce el comentario de la armonía', () => {
    expect(
      generatePaleta({ color: '#ff0000', armonia: 'triadico' }, 'en'),
    ).toContain('/* Harmony: Triadic */')
  })
})
