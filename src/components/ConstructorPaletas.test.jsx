import { beforeEach, describe, expect, it } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { ConstructorPaletas } from './ConstructorPaletas'
import { CLAVE_PALETAS, EVENTO_DATOS_BORRADOS } from '../lib/persistencia'

function colorDe(etiqueta) {
  const texto = screen
    .getAllByText(etiqueta)
    .find((elemento) => elemento.tagName === 'SPAN')
  const codigo = texto?.parentElement?.querySelector('code')
  return codigo?.textContent
}

function elegirArmonia(valor) {
  fireEvent.change(screen.getByLabelText('Armonía'), {
    target: { value: valor },
  })
}

function guardarConNombre(nombre) {
  fireEvent.change(screen.getByLabelText('Guardar paleta actual'), {
    target: { value: nombre },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
}

beforeEach(() => {
  localStorage.clear()
})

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

    elegirArmonia('triadico')

    expect(colorDe('Triádico 1')).toBe('#00FF00')
    expect(colorDe('Triádico 2')).toBe('#0000FF')

    elegirArmonia('analogico')

    expect(colorDe('Analógico 1')).toBe('#FF00FF')
    expect(colorDe('Analógico 2')).toBe('#FF0080')
    expect(colorDe('Analógico 3')).toBe('#FF8000')
    expect(colorDe('Analógico 4')).toBe('#FFFF00')
  })

  it('guarda, aplica y elimina una paleta', () => {
    render(<ConstructorPaletas />)
    elegirArmonia('triadico')

    guardarConNombre('Fuego')

    const guardada = screen.getByRole('button', { name: 'Fuego' })
    expect(guardada).toHaveAttribute('aria-pressed', 'true')
    expect(JSON.parse(localStorage.getItem(CLAVE_PALETAS))).toHaveLength(1)

    elegirArmonia('analogico')
    expect(guardada).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(guardada)

    expect(screen.getByLabelText('Armonía')).toHaveValue('triadico')
    expect(colorDe('Triádico 1')).toBe('#00FF00')

    fireEvent.click(
      screen.getByRole('button', { name: 'Eliminar paleta Fuego' }),
    )

    expect(
      screen.queryByRole('button', { name: 'Fuego' }),
    ).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(CLAVE_PALETAS))).toEqual([])
  })

  it('recuerda el borrador y las paletas al volver a montar', () => {
    const primera = render(<ConstructorPaletas />)
    elegirArmonia('analogico')
    guardarConNombre('Cielo')
    primera.unmount()

    render(<ConstructorPaletas />)

    expect(screen.getByLabelText('Armonía')).toHaveValue('analogico')
    expect(screen.getByRole('button', { name: 'Cielo' })).toBeInTheDocument()
  })

  it('limpia paletas y borrador cuando se borran los datos guardados', () => {
    render(<ConstructorPaletas />)
    elegirArmonia('triadico')
    guardarConNombre('Fuego')

    act(() => {
      localStorage.clear()
      window.dispatchEvent(new Event(EVENTO_DATOS_BORRADOS))
    })

    expect(
      screen.queryByRole('button', { name: 'Fuego' }),
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText('Armonía')).toHaveValue('complementario')
    expect(colorDe('Seleccionado')).toBe('#FF0000')
  })
})
