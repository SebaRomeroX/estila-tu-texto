import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ConstructorPaletas } from './ConstructorPaletas'

function colorDe(etiqueta) {
  const texto = screen
    .getAllByText(etiqueta)
    .find((elemento) => elemento.tagName === 'SPAN')
  const codigo = texto?.parentElement?.querySelector('code')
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

  it('genera colores triádicos y analógicos', () => {
    render(<ConstructorPaletas />)
    const selector = screen.getByLabelText('Armonía')

    fireEvent.change(selector, { target: { value: 'triadico' } })

    expect(colorDe('Triádico 1')).toBe('#00FF00')
    expect(colorDe('Triádico 2')).toBe('#0000FF')

    fireEvent.change(selector, { target: { value: 'analogico' } })

    expect(colorDe('Analógico 1')).toBe('#FF00FF')
    expect(colorDe('Analógico 2')).toBe('#FF0080')
    expect(colorDe('Analógico 3')).toBe('#FF8000')
    expect(colorDe('Analógico 4')).toBe('#FFFF00')
  })
})
