import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ConstructorPaletas } from './ConstructorPaletas'

function colorDe(etiqueta) {
  const codigo = screen.getByText(etiqueta).parentElement?.querySelector('code')
  return codigo?.textContent
}

describe('ConstructorPaletas', () => {
  it('muestra el color seleccionado y su complementario', () => {
    render(<ConstructorPaletas />)

    expect(colorDe('Seleccionado')).toBe('#FF0000')
    expect(colorDe('Complementario')).toBe('#00FFFF')
  })

  it('actualiza ambos colores al elegir otro matiz', () => {
    render(<ConstructorPaletas />)
    const rueda = screen.getByRole('slider', { name: 'Color base' })

    fireEvent.keyDown(rueda, { key: 'ArrowRight' })

    expect(colorDe('Seleccionado')).toBe('#FF0800')
    expect(colorDe('Complementario')).toBe('#00F7FF')
  })
})
