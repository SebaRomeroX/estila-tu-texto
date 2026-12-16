import { describe, expect, it } from 'vitest'
import {
  extraerColores,
  generarCssOscuro,
  generarScss,
  generarTokensJson,
  importarPaleta,
  paletaDesdeColores,
  rolesOscuros,
} from './intercambio'

describe('extraerColores', () => {
  it('extrae hex de listas y variables CSS, normalizados y sin repetir', () => {
    const texto = `
      --color-base: #FF0000;
      --color-fondo: #0af;
      /* #ff0000 repetido y #12345 inválido */
      --color-texto: #00FF00;
      #0000ff
    `

    expect(extraerColores(texto)).toEqual([
      '#ff0000',
      '#00aaff',
      '#00ff00',
      '#0000ff',
    ])
  })

  it('devuelve una lista vacía si no hay colores válidos', () => {
    expect(extraerColores('')).toEqual([])
    expect(extraerColores('sin colores #12345 #gg0000')).toEqual([])
  })
})

describe('paletaDesdeColores', () => {
  it('devuelve null sin colores válidos', () => {
    expect(paletaDesdeColores([])).toBeNull()
    expect(paletaDesdeColores(['azul', 'verde'])).toBeNull()
  })

  it('arma paletas de una a cinco posiciones con la armonía que corresponde', () => {
    expect(paletaDesdeColores(['#f00'])).toEqual({
      color: '#ff0000',
      armonia: 'complementario',
    })

    expect(paletaDesdeColores(['#f00', '#0f0'])).toEqual({
      color: '#ff0000',
      armonia: 'complementario',
      fijados: [null, '#00ff00'],
    })

    expect(paletaDesdeColores(['#f00', '#0f0', '#00f'])).toEqual({
      color: '#ff0000',
      armonia: 'triadico',
      fijados: [null, '#00ff00', '#0000ff'],
    })

    expect(paletaDesdeColores(['#f00', '#0f0', '#00f', '#fff'])).toEqual({
      color: '#ff0000',
      armonia: 'tetrada',
      fijados: [null, '#00ff00', '#0000ff', '#ffffff'],
    })

    expect(
      paletaDesdeColores(['#f00', '#0f0', '#00f', '#fff', '#000']),
    ).toEqual({
      color: '#ff0000',
      armonia: 'analogico',
      fijados: [null, '#00ff00', '#0000ff', '#ffffff', '#000000'],
    })
  })

  it('ignora inválidos y duplicados y recorta a cinco colores', () => {
    expect(
      paletaDesdeColores([
        'azul',
        '#f00',
        '#FF0000',
        '#0f0',
        '#00f',
        '#fff',
        '#000',
        '#123456',
      ]),
    ).toEqual({
      color: '#ff0000',
      armonia: 'analogico',
      fijados: [null, '#00ff00', '#0000ff', '#ffffff', '#000000'],
    })
  })
})

describe('importarPaleta', () => {
  it('devuelve null si el texto no tiene colores', () => {
    expect(importarPaleta('no hay colores')).toBeNull()
  })

  it('importa una lista de hex como paleta', () => {
    expect(importarPaleta('#FF0000, #00FF00')).toEqual({
      color: '#ff0000',
      armonia: 'complementario',
      fijados: [null, '#00ff00'],
    })
  })

  it('importa variables CSS y conserva los roles por índice', () => {
    const texto = `
      --color-base: #FF0000;
      --color-acento: #00FF00;
      --color-fondo: #0000FF;
      --color-texto: #123456;
      --color-borde: #999999;
      --color-otro: #121212;
    `

    expect(importarPaleta(texto)).toEqual({
      color: '#ff0000',
      armonia: 'analogico',
      fijados: [null, '#00ff00', '#0000ff', '#123456', '#999999'],
      roles: { fondo: 2, acento: 1, texto: 3, borde: 4 },
    })
  })

  it('ignora roles cuyo color quedó fuera de los cinco importados', () => {
    const texto = `
      --color-base: #111111;
      --color-fondo: #222222;
      --color-superficie: #333333;
      --color-texto: #444444;
      --color-acento: #555555;
      --color-borde: #666666;
    `

    expect(importarPaleta(texto)?.roles).toEqual({
      fondo: 1,
      superficie: 2,
      texto: 3,
      acento: 4,
    })
  })
})

describe('generarTokensJson', () => {
  it('exporta color, armonía, colores, roles y escalas', () => {
    const tokens = JSON.parse(
      generarTokensJson({ color: '#ff0000', armonia: 'complementario' }),
    )

    expect(tokens.paleta).toEqual({
      color: '#FF0000',
      armonia: 'complementario',
    })
    expect(tokens.colores).toEqual({
      base: '#FF0000',
      complementario: '#00FFFF',
    })
    expect(tokens.roles.fondo).toBe('#FF0000')
    expect(tokens.roles.superficie).toBe('#00FFFF')
    expect(tokens.escalas.base['50']).toBe('#F5C4C4')
    expect(tokens.escalas.complementario['900']).toBe('#002424')
  })

  it('incluye el paso cuando la armonía lo tiene', () => {
    const tokens = JSON.parse(
      generarTokensJson({
        color: '#ff0000',
        armonia: 'split',
        paso: 20,
      }),
    )

    expect(tokens.paleta).toEqual({
      color: '#FF0000',
      armonia: 'split',
      paso: 20,
    })
    expect(tokens.colores['split-1']).toBe('#00FFAA')
  })
})

describe('generarScss', () => {
  it('exporta las variables como SCSS con el comentario en el idioma', () => {
    const scss = generarScss(
      { color: '#ff0000', armonia: 'complementario' },
      'en',
    )

    expect(scss).toContain('// Harmony: Complementary')
    expect(scss).toContain('$color-base: #FF0000;')
    expect(scss).toContain('$color-complementario: #00FFFF;')
    expect(scss).toContain('$color-fondo: #FF0000;')
    expect(scss).toContain('$color-base-50: #F5C4C4;')
    expect(scss).not.toContain('--color-base')
  })
})

describe('rolesOscuros', () => {
  it('deriva los roles oscuros desde las escalas tonales', () => {
    expect(
      rolesOscuros({ color: '#ff0000', armonia: 'complementario' }),
    ).toEqual({
      fondo: '#240000',
      superficie: '#003838',
      texto: '#C4F5F5',
      acento: '#159494',
      borde: '#004F4F',
    })
  })

  it('cae al color original en mayúsculas si no es hexadecimal', () => {
    expect(rolesOscuros({ color: 'azul', armonia: 'complementario' })).toEqual({
      fondo: 'AZUL',
      superficie: 'AZUL',
      texto: 'AZUL',
      acento: 'AZUL',
      borde: 'AZUL',
    })
  })
})

describe('generarCssOscuro', () => {
  it('genera el bloque de preferencia oscura con los roles', () => {
    expect(
      generarCssOscuro({ color: '#ff0000', armonia: 'complementario' }),
    ).toBe(
      [
        '@media (prefers-color-scheme: dark) {',
        '  :root {',
        '    --color-fondo: #240000;',
        '    --color-superficie: #003838;',
        '    --color-texto: #C4F5F5;',
        '    --color-acento: #159494;',
        '    --color-borde: #004F4F;',
        '  }',
        '}',
      ].join('\n'),
    )
  })
})
