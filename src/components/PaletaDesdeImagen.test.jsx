import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { PaletaDesdeImagen } from './PaletaDesdeImagen'
import { IdiomaProvider } from '../context/IdiomaProvider'
import { PaletasProvider } from '../context/PaletasProvider'
import { CLAVE_PALETA_ACTUAL } from '../lib/persistencia'

const PIXELES = new Uint8ClampedArray([
  0, 255, 0, 255, 0, 255, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 0, 0, 255,
  255,
])

let contexto
let imagenFalla
let getContext

beforeEach(() => {
  localStorage.clear()
  imagenFalla = false
  contexto = {
    drawImage: vi.fn(),
    getImageData: vi.fn(() => ({ data: PIXELES })),
  }
  getContext = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(() => contexto)
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    writable: true,
    value: vi.fn(() => 'blob:imagen'),
  })
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    writable: true,
    value: vi.fn(),
  })
  vi.stubGlobal(
    'Image',
    class {
      constructor() {
        this.naturalWidth = 40
        this.naturalHeight = 20
      }

      set src(valor) {
        this._src = valor
        if (imagenFalla) this.onerror?.()
        else this.onload?.()
      }
    },
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(URL, 'createObjectURL')
  Reflect.deleteProperty(URL, 'revokeObjectURL')
})

function renderPaletaImagen() {
  const resultado = render(
    <IdiomaProvider>
      <PaletasProvider>
        <PaletaDesdeImagen />
      </PaletasProvider>
    </IdiomaProvider>,
  )
  fireEvent.click(
    screen.getByRole('button', { name: 'Paleta desde una imagen' }),
  )
  return resultado
}

async function elegirArchivo(archivo) {
  const input = screen.getByLabelText('Elegir imagen')
  Object.defineProperty(input, 'files', {
    value: archivo === null ? [] : [archivo],
    configurable: true,
  })
  await act(async () => {
    fireEvent.change(input)
  })
}

describe('PaletaDesdeImagen', () => {
  it('muestra la sección y no procesa si no se elige archivo', () => {
    renderPaletaImagen()

    expect(
      screen.getByRole('heading', { name: 'Paleta desde una imagen' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Elegir imagen')).toHaveAttribute(
      'type',
      'file',
    )
    expect(screen.getByRole('status')).toHaveTextContent('')

    return elegirArchivo(null).then(() => {
      expect(getContext).not.toHaveBeenCalled()
    })
  })

  it('extrae los colores dominantes y aplica la paleta', async () => {
    renderPaletaImagen()
    const archivo = new File([new Uint8Array([1])], 'foto.png', {
      type: 'image/png',
    })

    await elegirArchivo(archivo)

    expect(
      screen.getByText('Paleta extraída con 2 colores'),
    ).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL))).toEqual({
      color: '#00ff00',
      armonia: 'complementario',
      fijados: [null, '#0000ff'],
    })
    expect(contexto.drawImage).toHaveBeenCalledWith(
      expect.any(Object),
      0,
      0,
      40,
      20,
    )
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:imagen')
  })

  it('avisa si la imagen no tiene colores visibles', async () => {
    contexto.getImageData.mockReturnValue({
      data: new Uint8ClampedArray([0, 0, 0, 0]),
    })
    renderPaletaImagen()
    const inicial = localStorage.getItem(CLAVE_PALETA_ACTUAL)

    await elegirArchivo(new File([new Uint8Array([1])], 'vacia.png'))

    expect(
      screen.getByText('No se encontraron colores en la imagen'),
    ).toBeInTheDocument()
    expect(localStorage.getItem(CLAVE_PALETA_ACTUAL)).toBe(inicial)
  })

  it('avisa si la imagen no se puede leer', async () => {
    imagenFalla = true
    renderPaletaImagen()

    await elegirArchivo(new File([new Uint8Array([1])], 'rota.png'))

    expect(screen.getByText('No se pudo leer la imagen')).toBeInTheDocument()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:imagen')
  })

  it('avisa si el canvas no está disponible', async () => {
    getContext.mockReturnValue(null)
    renderPaletaImagen()
    const inicial = localStorage.getItem(CLAVE_PALETA_ACTUAL)

    await elegirArchivo(new File([new Uint8Array([1])], 'foto.png'))

    expect(screen.getByText('No se pudo leer la imagen')).toBeInTheDocument()
    expect(localStorage.getItem(CLAVE_PALETA_ACTUAL)).toBe(inicial)
  })
})
