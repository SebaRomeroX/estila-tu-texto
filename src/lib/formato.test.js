import { describe, expect, it } from 'vitest'
import {
  alternarMarca,
  contenidoDesdeTexto,
  esContenido,
  normalizarContenido,
  normalizarTramos,
  quitarMarcas,
  rangoTieneMarca,
  sanearContenido,
  textoPlano,
  tieneFormato,
  tramosAHtml,
  tramosDesdeDom,
} from './formato'
import { TEXTO_POR_DEFECTO } from './texto'

const TEXTO = { ...TEXTO_POR_DEFECTO, titulo: 'Hola', parrafo1: '' }

describe('esContenido / normalizarContenido', () => {
  it('distingue la forma nueva de la vieja', () => {
    const contenido = contenidoDesdeTexto(TEXTO)

    expect(esContenido(contenido)).toBe(true)
    expect(esContenido(TEXTO)).toBe(false)
    expect(normalizarContenido(contenido)).toBe(contenido)
    expect(normalizarContenido(TEXTO)).toEqual(contenido)
  })
})

describe('contenidoDesdeTexto / textoPlano', () => {
  it('crea un tramo por campo con texto y vacío para los demás', () => {
    const contenido = contenidoDesdeTexto(TEXTO)

    expect(contenido.tramos.titulo).toEqual([{ texto: 'Hola', marcas: [] }])
    expect(contenido.tramos.parrafo1).toEqual([])
    expect(contenido.citas.titulo).toBe(false)
  })

  it('proyecta de vuelta a texto plano', () => {
    const contenido = contenidoDesdeTexto(TEXTO)
    contenido.tramos.parrafo1 = [
      { texto: 'Uno ', marcas: [] },
      { texto: 'dos', marcas: ['negrita'] },
    ]

    expect(textoPlano(contenido)).toEqual({
      ...TEXTO,
      parrafo1: 'Uno dos',
    })
  })
})

describe('tieneFormato', () => {
  it('es false sin marcas ni citas', () => {
    expect(tieneFormato(contenidoDesdeTexto(TEXTO))).toBe(false)
  })

  it('es true con una marca', () => {
    const contenido = contenidoDesdeTexto(TEXTO)
    contenido.tramos.titulo = [{ texto: 'Hola', marcas: ['negrita'] }]

    expect(tieneFormato(contenido)).toBe(true)
  })

  it('es true con una cita', () => {
    const contenido = contenidoDesdeTexto(TEXTO)
    contenido.citas.parrafo2 = true

    expect(tieneFormato(contenido)).toBe(true)
  })
})

describe('normalizarTramos', () => {
  it('une tramos contiguos con las mismas marcas', () => {
    expect(
      normalizarTramos([
        { texto: 'a', marcas: [] },
        { texto: 'b', marcas: [] },
        { texto: 'c', marcas: ['negrita'] },
      ]),
    ).toEqual([
      { texto: 'ab', marcas: [] },
      { texto: 'c', marcas: ['negrita'] },
    ])
  })

  it('descarta tramos vacíos y normaliza marcas desconocidas o repetidas', () => {
    expect(
      normalizarTramos([
        { texto: '', marcas: [] },
        {
          texto: 'x',
          marcas: /** @type {any} */ (['resaltado', 'falsa', 'negrita']),
        },
        { texto: 'y', marcas: ['resaltado', 'negrita'] },
      ]),
    ).toEqual([{ texto: 'xy', marcas: ['negrita', 'resaltado'] }])
  })
})

describe('rangoTieneMarca', () => {
  const tramos = [
    { texto: 'abc', marcas: [] },
    { texto: 'def', marcas: /** @type {any} */ (['negrita']) },
  ]

  it('es false en un rango vacío o fuera del texto', () => {
    expect(rangoTieneMarca(tramos, 1, 1, 'negrita')).toBe(false)
    expect(rangoTieneMarca(tramos, 10, 20, 'negrita')).toBe(false)
  })

  it('es true solo si todo el rango tiene la marca', () => {
    expect(rangoTieneMarca(tramos, 3, 6, 'negrita')).toBe(true)
    expect(rangoTieneMarca(tramos, 2, 5, 'negrita')).toBe(false)
  })

  it('ordena el rango aunque venga invertido', () => {
    expect(rangoTieneMarca(tramos, 6, 3, 'negrita')).toBe(true)
  })
})

describe('alternarMarca', () => {
  const base = () => [{ texto: 'abc', marcas: [] }]

  it('agrega la marca en el rango', () => {
    expect(alternarMarca(base(), 1, 2, 'cursiva')).toEqual([
      { texto: 'a', marcas: [] },
      { texto: 'b', marcas: ['cursiva'] },
      { texto: 'c', marcas: [] },
    ])
  })

  it('la quita cuando todo el rango ya la tiene', () => {
    expect(
      alternarMarca([{ texto: 'abc', marcas: ['cursiva'] }], 0, 3, 'cursiva'),
    ).toEqual([{ texto: 'abc', marcas: [] }])
  })

  it('no hace nada si el rango está vacío', () => {
    const tramos = base()
    expect(alternarMarca(tramos, 5, 5, 'negrita')).toEqual(tramos)
  })

  it('respeta los offsets UTF-16 de un emoji', () => {
    // 🎨 ocupa dos unidades: "a🎨b"; un rango 1..3 cubre el emoji completo
    const resultado = alternarMarca(
      [{ texto: 'a🎨b', marcas: [] }],
      1,
      3,
      'resaltado',
    )

    expect(resultado).toEqual([
      { texto: 'a', marcas: [] },
      { texto: '🎨', marcas: ['resaltado'] },
      { texto: 'b', marcas: [] },
    ])
  })
})

describe('quitarMarcas', () => {
  it('limpia todas las marcas del rango', () => {
    expect(
      quitarMarcas(
        [
          { texto: 'ab', marcas: ['negrita'] },
          { texto: 'cd', marcas: ['cursiva', 'resaltado'] },
        ],
        1,
        3,
      ),
    ).toEqual([
      { texto: 'a', marcas: ['negrita'] },
      { texto: 'bc', marcas: [] },
      { texto: 'd', marcas: ['cursiva', 'resaltado'] },
    ])
  })

  it('no hace nada si el rango está vacío', () => {
    const tramos = [{ texto: 'ab', marcas: /** @type {any} */ (['negrita']) }]
    expect(quitarMarcas(tramos, 0, 0)).toEqual(tramos)
  })
})

describe('tramosAHtml', () => {
  it('escapa los caracteres peligrosos', () => {
    expect(tramosAHtml([{ texto: 'a < b & c > d', marcas: [] }])).toBe(
      'a &lt; b &amp; c &gt; d',
    )
  })

  it('anida las marcas en orden canónico', () => {
    expect(
      tramosAHtml([
        {
          texto: 'x',
          marcas: /** @type {any} */ ([
            'negrita',
            'cursiva',
            'subrayado',
            'resaltado',
          ]),
        },
      ]),
    ).toBe('<strong><em><u><mark>x</mark></u></em></strong>')
  })

  it('devuelve vacío sin tramos', () => {
    expect(tramosAHtml([])).toBe('')
  })
})

describe('tramosDesdeDom', () => {
  const crear = (html) => {
    const raiz = document.createElement('p')
    raiz.innerHTML = html
    return raiz
  }

  it('serializa texto con los tags que entiende', () => {
    expect(
      tramosDesdeDom(
        crear(
          'normal <strong>fuerte</strong> <em>suave</em> <u>sub</u> <mark>marca</mark>',
        ),
      ),
    ).toEqual([
      { texto: 'normal ', marcas: [] },
      { texto: 'fuerte', marcas: ['negrita'] },
      { texto: ' ', marcas: [] },
      { texto: 'suave', marcas: ['cursiva'] },
      { texto: ' ', marcas: [] },
      { texto: 'sub', marcas: ['subrayado'] },
      { texto: ' ', marcas: [] },
      { texto: 'marca', marcas: ['resaltado'] },
    ])
  })

  it('hereda marcas anidadas y evita duplicarlas', () => {
    expect(tramosDesdeDom(crear('<strong><b>x</b></strong>'))).toEqual([
      { texto: 'x', marcas: ['negrita'] },
    ])
  })

  it('ignora script y style, y aporta texto de tags desconocidos', () => {
    expect(
      tramosDesdeDom(
        crear('a<script>malo()</script><style>p{}</style><span>b</span>'),
      ),
    ).toEqual([{ texto: 'ab', marcas: [] }])
  })

  it('ignora nodos que no son texto ni elementos (comentarios)', () => {
    const raiz = crear('a')
    raiz.appendChild(document.createComment('nota'))
    raiz.appendChild(document.createTextNode(''))

    expect(tramosDesdeDom(raiz)).toEqual([{ texto: 'a', marcas: [] }])
  })
})

describe('sanearContenido', () => {
  it('devuelve los defaults ante valores que no son objeto', () => {
    expect(sanearContenido(null, TEXTO)).toEqual(contenidoDesdeTexto(TEXTO))
    expect(sanearContenido('texto', TEXTO)).toEqual(contenidoDesdeTexto(TEXTO))
  })

  it('migra la forma vieja de strings y cae al default por campo', () => {
    const contenido = sanearContenido(
      { titulo: 'Hola', parrafo1: 42, intruso: 'x' },
      TEXTO,
    )

    expect(textoPlano(contenido).titulo).toBe('Hola')
    expect(textoPlano(contenido).parrafo1).toBe(TEXTO.parrafo1)
    expect(textoPlano(contenido)).not.toHaveProperty('intruso')
  })

  it('sanea tramos y citas de la forma nueva', () => {
    const contenido = sanearContenido(
      {
        tramos: {
          titulo: [
            { texto: 'Uno ', marcas: ['negrita', 'desconocida'] },
            { texto: 'dos', marcas: 'no-es-array' },
            { texto: '', marcas: [] },
            'basura',
            { texto: 7, marcas: [] },
          ],
          parrafo1: 'no-es-array',
        },
        citas: { titulo: true, parrafo1: 'sí' },
      },
      TEXTO,
    )

    expect(contenido.tramos.titulo).toEqual([
      { texto: 'Uno ', marcas: ['negrita'] },
      { texto: 'dos', marcas: [] },
    ])
    expect(textoPlano(contenido).parrafo1).toBe(TEXTO.parrafo1)
    expect(contenido.citas.titulo).toBe(true)
    expect(contenido.citas.parrafo1).toBe(false)
  })

  it('cae a defaults si tramos y citas no son objetos', () => {
    const contenido = sanearContenido({ tramos: 'roto', citas: 5 }, TEXTO)

    expect(textoPlano(contenido)).toEqual(TEXTO)
    expect(contenido.citas.titulo).toBe(false)
  })
})
