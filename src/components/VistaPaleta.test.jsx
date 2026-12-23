import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { VistaPaleta } from './VistaPaleta'
import { IdiomaProvider } from '../context/IdiomaProvider'
import { PaletasProvider } from '../context/PaletasProvider'
import { descargarImagen } from '../lib/descargarImagen'

vi.mock('../lib/descargarImagen', () => ({ descargarImagen: vi.fn() }))

function renderVista() {
  return render(
    <IdiomaProvider>
      <PaletasProvider>
        <VistaPaleta />
      </PaletasProvider>
    </IdiomaProvider>,
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

describe('VistaPaleta', () => {
  it('muestra la paleta aplicada a una interfaz de ejemplo', () => {
    renderVista()

    expect(
      screen.getByRole('heading', { name: 'Vista previa de la paleta' }),
    ).toBeInTheDocument()
    const lienzo = screen.getByRole('img', {
      name: 'Vista previa de la paleta aplicada',
    })
    // el fondo de la muestra es el color base de la paleta
    expect(lienzo).toHaveStyle({ backgroundColor: '#ff0000' })
    expect(lienzo).toBeVisible()
    expect(screen.getByText('Tu paleta en contexto')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Vista previa de la paleta' }),
    ).not.toBeInTheDocument()
  })

  it('descarga la muestra como PNG con el nombre de la paleta', async () => {
    vi.mocked(descargarImagen).mockResolvedValue(undefined)
    renderVista()

    fireEvent.click(screen.getByRole('button', { name: 'Descargar imagen' }))

    await screen.findByText('Imagen descargada.')
    const [nodo, fondo, nombre] = vi.mocked(descargarImagen).mock.calls[0]

    expect(nodo).toBe(
      screen.getByRole('img', { name: 'Vista previa de la paleta aplicada' }),
    )
    expect(fondo).toBe('#ff0000')
    expect(nombre).toBe('estila-tu-paleta.png')
  })

  it('avisa si la imagen no se puede generar', async () => {
    vi.mocked(descargarImagen).mockRejectedValue(new Error('sin canvas'))
    renderVista()

    fireEvent.click(screen.getByRole('button', { name: 'Descargar imagen' }))

    await screen.findByText('No se pudo generar la imagen. Intentá de nuevo.')
  })
})
