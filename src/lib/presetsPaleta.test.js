import { describe, expect, it } from 'vitest'
import { PALETA_POR_DEFECTO } from './paletasGuardadas'
import {
  PRESETS_PALETA,
  esMismaPaleta,
  presetPaletaActivo,
} from './presetsPaleta'

describe('PRESETS_PALETA', () => {
  it('incluye Escarlata como preset por defecto', () => {
    const escarlata = PRESETS_PALETA.find(({ id }) => id === 'escarlata')

    expect(escarlata?.paleta).toEqual(PALETA_POR_DEFECTO)
  })

  it('define siete presets con ids únicos y nombres propios', () => {
    const ids = PRESETS_PALETA.map(({ id }) => id)
    const nombres = PRESETS_PALETA.map(({ nombre }) => nombre)

    expect(PRESETS_PALETA).toHaveLength(7)
    expect(new Set(ids).size).toBe(ids.length)
    expect(nombres).toEqual([
      'Escarlata',
      'Cobalto',
      'Menta',
      'Fucsia',
      'Esmeralda',
      'Ámbar',
      'Amatista',
    ])
  })
})

describe('esMismaPaleta', () => {
  it('compara color y armonía sin distinguir mayúsculas', () => {
    expect(
      esMismaPaleta(
        { color: '#FF0000', armonia: 'complementario' },
        { color: '#ff0000', armonia: 'complementario' },
      ),
    ).toBe(true)
  })

  it('distingue color y armonía', () => {
    expect(
      esMismaPaleta(
        { color: '#ff0000', armonia: 'complementario' },
        { color: '#00ff00', armonia: 'complementario' },
      ),
    ).toBe(false)
    expect(
      esMismaPaleta(
        { color: '#ff0000', armonia: 'complementario' },
        { color: '#ff0000', armonia: 'triadico' },
      ),
    ).toBe(false)
  })

  it('considera iguales los huecos, los nulos y las listas ausentes', () => {
    const base = { color: '#ff0000', armonia: 'triadico' }

    expect(
      esMismaPaleta(base, {
        ...base,
        brillos: [null, null],
        saturaciones: [null, null],
      }),
    ).toBe(true)
    expect(
      esMismaPaleta(
        { ...base, brillos: [null, 0.5] },
        { ...base, brillos: [null, 0.5] },
      ),
    ).toBe(true)
  })

  it('distingue ajustes propios y valores no numéricos', () => {
    const base = { color: '#ff0000', armonia: 'triadico' }

    expect(
      esMismaPaleta({ ...base, brillos: [0.5] }, { ...base, brillos: [0.6] }),
    ).toBe(false)
    // una entrada corrupta en memoria cuenta como "hereda", igual que null
    expect(
      esMismaPaleta(
        { ...base, saturaciones: [0.5] },
        { ...base, saturaciones: [Number.NaN] },
      ),
    ).toBe(false)
  })

  it('compara el paso de armonía usando 30° cuando falta', () => {
    const base = { color: '#ff0000', armonia: 'analogico' }

    expect(esMismaPaleta(base, { ...base, paso: 30 })).toBe(true)
    expect(esMismaPaleta({ ...base, paso: 45 }, { ...base, paso: 45 })).toBe(
      true,
    )
    expect(esMismaPaleta(base, { ...base, paso: 45 })).toBe(false)
    expect(esMismaPaleta({ ...base, paso: 45 }, { ...base, paso: 60 })).toBe(
      false,
    )
  })

  it('compara los colores fijados sin distinguir mayúsculas', () => {
    const base = { color: '#ff0000', armonia: 'triadico' }

    expect(esMismaPaleta(base, { ...base, fijados: [null, null] })).toBe(true)
    expect(
      esMismaPaleta(
        { ...base, fijados: ['#FF0000', '#00ff00'] },
        { ...base, fijados: ['#ff0000', '#00FF00'] },
      ),
    ).toBe(true)
    expect(
      esMismaPaleta(
        { ...base, fijados: [null, '#00ff00'] },
        { ...base, fijados: [null, '#00ff00'] },
      ),
    ).toBe(true)
    expect(esMismaPaleta(base, { ...base, fijados: [null, '#00ff00'] })).toBe(
      false,
    )
  })

  it('compara los roles semánticos resueltos', () => {
    const base = { color: '#ff0000', armonia: 'triadico' }

    expect(
      esMismaPaleta(base, {
        ...base,
        roles: { fondo: 0, superficie: 1, texto: 1 },
      }),
    ).toBe(true)
    expect(esMismaPaleta(base, { ...base, roles: { fondo: 2 } })).toBe(false)
  })
})

describe('presetPaletaActivo', () => {
  it('devuelve el preset que coincide con la paleta', () => {
    expect(presetPaletaActivo({ ...PALETA_POR_DEFECTO })).toBe('escarlata')
    expect(
      presetPaletaActivo({ color: '#1877F2', armonia: 'complementario' }),
    ).toBe('cobalto')
  })

  it('devuelve null cuando la paleta es personalizada', () => {
    expect(
      presetPaletaActivo({
        color: '#ff0000',
        armonia: 'complementario',
        brillos: [0.5],
      }),
    ).toBeNull()
  })
})
