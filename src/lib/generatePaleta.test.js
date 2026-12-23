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
        '  --color-base-50: #F5C4C4;',
        '  --color-base-100: #E59595;',
        '  --color-base-200: #CC5C5C;',
        '  --color-base-300: #AD3131;',
        '  --color-base-400: #941515;',
        '  --color-base-500: #7A0000;',
        '  --color-base-600: #660000;',
        '  --color-base-700: #4F0000;',
        '  --color-base-800: #380000;',
        '  --color-base-900: #240000;',
        '  --color-complementario-50: #C4F5F5;',
        '  --color-complementario-100: #95E5E5;',
        '  --color-complementario-200: #5CCCCC;',
        '  --color-complementario-300: #31ADAD;',
        '  --color-complementario-400: #159494;',
        '  --color-complementario-500: #007A7A;',
        '  --color-complementario-600: #006666;',
        '  --color-complementario-700: #004F4F;',
        '  --color-complementario-800: #003838;',
        '  --color-complementario-900: #002424;',
        '}',
      ].join('\n'),
    )
  })

  it('exporta escalas tonales por cada color y armonía', () => {
    const codigo = generatePaleta({
      color: '#336699',
      armonia: 'triadico',
    })

    expect(codigo).toContain('  --color-base-50: ')
    expect(codigo).toContain('  --color-triada-1-900: ')
    expect(codigo).toContain('  --color-triada-2-500: ')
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

  it('exporta variables para las armonías nuevas y el paso', () => {
    const split = generatePaleta({
      color: '#ff0000',
      armonia: 'split',
      paso: 20,
    })
    expect(split).toContain('  --color-split-1: #00FFAA;')
    expect(split).toContain('  --color-split-2: #00AAFF;')

    const tetrada = generatePaleta({
      color: '#ff0000',
      armonia: 'tetrada',
    })
    expect(tetrada).toContain('  --color-tetrada-1: #80FF00;')
    expect(tetrada).toContain('  --color-tetrada-2: #00FFFF;')
    expect(tetrada).toContain('  --color-tetrada-3: #8000FF;')

    const mono = generatePaleta({
      color: '#ff0000',
      armonia: 'monocromatica',
    })
    expect(mono).toContain('  --color-monocromo-1: #E6ACAC;')
    expect(mono).toContain('  --color-monocromo-4: #730000;')
    expect(mono).toContain('  --color-monocromo-4-900: ')

    const complementarioMono = generatePaleta({
      color: '#ff0000',
      armonia: 'complementario-monocromatico',
    })
    expect(complementarioMono).toContain(
      '  --color-complementario-monocromatico-1: #00FFFF;',
    )
    expect(complementarioMono).toContain(
      '  --color-complementario-monocromatico-2: #FF8080;',
    )
    expect(complementarioMono).toContain(
      '  --color-complementario-monocromatico-3: #80FFFF;',
    )
    expect(complementarioMono).toContain(
      '  --color-complementario-monocromatico-3-900: ',
    )
  })

  it('usa el hex fijado de un generado en las variables y su escala', () => {
    const codigo = generatePaleta({
      color: '#ff0000',
      armonia: 'triadico',
      fijados: [null, '#123456'],
    })

    expect(codigo).toContain('  --color-triada-1: #123456;')
    expect(codigo).toContain('  --color-triada-2: #0000FF;')
    expect(codigo).toContain('  --color-triada-1-900: ')
  })

  it('exporta variables extra para fijados fuera de la armonía', () => {
    const codigo = generatePaleta({
      color: '#ff0000',
      armonia: 'complementario',
      fijados: ['#ff0000', null, '#00ff00'],
    })

    expect(codigo).toContain('  --color-complementario: #00FFFF;')
    expect(codigo).toContain('  --color-fijado-1: #00FF00;')
    expect(codigo).toContain('  --color-fijado-1-900: ')
  })

  it('genera las cuatro variables analógicas', () => {
    const codigo = generatePaleta({
      color: '#ff0000',
      armonia: 'analogico',
    })

    expect(codigo.match(/--color-analogico-\d+:/g)).toHaveLength(4)
  })

  it('traduce el comentario de la armonía', () => {
    expect(
      generatePaleta({ color: '#ff0000', armonia: 'triadico' }, 'en'),
    ).toContain('/* Harmony: Triadic */')
  })
})
