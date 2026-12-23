import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { SalidaPaleta } from './SalidaPaleta'
import { decodificarPaleta } from '../lib/compartir'
import { descargarCss } from '../lib/descargar'
import { generatePaleta } from '../lib/generatePaleta'
import { PALETA_POR_DEFECTO } from '../lib/paletasGuardadas'

vi.mock('../lib/descargar', () => ({ descargarCss: vi.fn() }))

const CODIGO = generatePaleta({ color: '#ff0000', armonia: 'complementario' })

beforeEach(() => {
  vi.clearAllMocks()
  // el mock global de clipboard no devuelve promesa: useCopiar la espera
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    configurable: true,
  })
})

describe('SalidaPaleta', () => {
  it('muestra el código CSS de la paleta activa', () => {
    render(<SalidaPaleta />)

    expect(
      screen.getByRole('heading', { name: 'Código de la paleta' }),
    ).toBeInTheDocument()
    expect(screen.getByText('CSS')).toBeInTheDocument()
    expect(document.querySelector('pre')?.textContent).toBe(CODIGO)
    expect(document.querySelector('pre')).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'Código de la paleta' }),
    ).not.toBeInTheDocument()
  })

  it('copia exactamente el código que muestra', async () => {
    render(<SalidaPaleta />)

    fireEvent.click(screen.getByRole('button', { name: 'Copiar CSS' }))

    await screen.findByText('CSS copiado al portapapeles')
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(CODIGO)
  })

  it('descarga el CSS de la paleta', () => {
    render(<SalidaPaleta />)

    fireEvent.click(screen.getByRole('button', { name: 'Descargar .css' }))

    expect(descargarCss).toHaveBeenCalledWith(CODIGO)
  })

  it('comparte la paleta con un enlace que la reproduce', async () => {
    render(<SalidaPaleta />)

    fireEvent.click(screen.getByRole('button', { name: 'Compartir paleta' }))

    await screen.findByText('Enlace de la paleta copiado al portapapeles')
    const enlace = navigator.clipboard.writeText.mock.calls[0][0]

    expect(decodificarPaleta(new URL(enlace).hash)).toEqual(PALETA_POR_DEFECTO)
  })
})
