import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { EditableText } from './EditableText'

const tramos = (texto) => (texto ? [{ texto, marcas: [] }] : [])

const base = {
  campo: 'titulo',
  onSeleccion: () => {},
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('EditableText', () => {
  it('muestra el contenido al montar', () => {
    const { container } = render(
      <EditableText {...base} etiqueta='h2' tramos={tramos('Hola mundo')} />,
    )
    expect(container.querySelector('h2')).toHaveTextContent('Hola mundo')
  })

  it('declara contentEditable en el elemento', () => {
    const { container } = render(
      <EditableText {...base} etiqueta='p' tramos={tramos('base')} />,
    )
    expect(container.querySelector('p')).toHaveAttribute('contenteditable')
  })

  it('renderiza las marcas como tags semánticos', () => {
    const { container } = render(
      <EditableText
        {...base}
        etiqueta='p'
        tramos={[
          { texto: 'muy ', marcas: [] },
          { texto: 'importante', marcas: ['negrita', 'cursiva'] },
          { texto: ' y ', marcas: [] },
          { texto: 'marcado', marcas: ['resaltado'] },
        ]}
      />,
    )
    const parrafo = container.querySelector('p')

    expect(parrafo.querySelector('strong em')).toHaveTextContent('importante')
    expect(parrafo.querySelector('mark')).toHaveTextContent('marcado')
  })

  it('notifica los tramos al tipear', () => {
    const onCambio = vi.fn()
    const { container } = render(
      <EditableText
        {...base}
        etiqueta='p'
        tramos={tramos('base')}
        onCambio={onCambio}
      />,
    )
    const elemento = /** @type {HTMLParagraphElement} */ (
      container.querySelector('p')
    )

    elemento.textContent = 'base editada'
    fireEvent.input(elemento)

    expect(onCambio).toHaveBeenCalledWith([
      { texto: 'base editada', marcas: [] },
    ])
  })

  it('serializa las marcas que dejó el DOM', () => {
    const onCambio = vi.fn()
    const { container } = render(
      <EditableText
        {...base}
        etiqueta='p'
        tramos={tramos('base')}
        onCambio={onCambio}
      />,
    )
    const elemento = /** @type {HTMLParagraphElement} */ (
      container.querySelector('p')
    )

    elemento.innerHTML = 'normal <strong>fuerte</strong> <mark>marca</mark>'
    fireEvent.input(elemento)

    expect(onCambio).toHaveBeenCalledWith([
      { texto: 'normal ', marcas: [] },
      { texto: 'fuerte', marcas: ['negrita'] },
      { texto: ' ', marcas: [] },
      { texto: 'marca', marcas: ['resaltado'] },
    ])
  })

  it('no reescribe el DOM tras un re-render si el usuario editó', () => {
    function Vista() {
      const [valor, setValor] = useState('inicial')
      const [, setTick] = useState(0)

      return (
        <div>
          <button type='button' onClick={() => setTick((t) => t + 1)}>
            redibujar
          </button>
          <EditableText
            {...base}
            etiqueta='h3'
            tramos={tramos(valor)}
            onCambio={(nuevos) => setValor(nuevos[0].texto)}
          />
        </div>
      )
    }

    const { container } = render(<Vista />)
    const h3 = /** @type {HTMLHeadingElement} */ (container.querySelector('h3'))

    // el usuario edita en el DOM y el estado se sincroniza con él
    h3.textContent = 'editado a mano'
    fireEvent.input(h3)

    // re-render por una causa no relacionada
    fireEvent.click(screen.getByRole('button', { name: 'redibujar' }))

    expect(h3).toHaveTextContent('editado a mano')
    expect(h3).not.toHaveTextContent('inicial')
  })

  it('sincroniza cambios externos de los tramos hacia el DOM', () => {
    function Externo() {
      const [valor, setValor] = useState('uno')

      return (
        <div>
          <button type='button' onClick={() => setValor('dos')}>
            cambiar desde fuera
          </button>
          <EditableText
            {...base}
            etiqueta='p'
            tramos={tramos(valor)}
            onCambio={() => {}}
          />
        </div>
      )
    }

    const { container } = render(<Externo />)
    const parrafo = container.querySelector('p')
    expect(parrafo).toHaveTextContent('uno')

    fireEvent.click(screen.getByRole('button', { name: 'cambiar desde fuera' }))

    expect(parrafo).toHaveTextContent('dos')
  })

  it('informa la selección del campo con sus offsets', () => {
    const onSeleccion = vi.fn()
    const { container } = render(
      <EditableText
        {...base}
        campo='parrafo1'
        etiqueta='p'
        tramos={tramos('Hola mundo')}
        onSeleccion={onSeleccion}
      />,
    )
    const parrafo = container.querySelector('p')
    const texto = parrafo.firstChild
    const rango = document.createRange()
    rango.setStart(texto, 5)
    rango.setEnd(texto, 10)
    const seleccion = window.getSelection()
    seleccion.removeAllRanges()
    seleccion.addRange(rango)

    fireEvent.mouseUp(parrafo)

    expect(onSeleccion).toHaveBeenCalledWith(
      expect.objectContaining({
        campo: 'parrafo1',
        inicio: 5,
        fin: 10,
      }),
    )
  })

  it('avisa null cuando la selección está fuera del campo', () => {
    const onSeleccion = vi.fn()
    render(
      <>
        <p id='fuera'>otro texto</p>
        <EditableText
          {...base}
          etiqueta='p'
          tramos={tramos('Hola')}
          onSeleccion={onSeleccion}
        />
      </>,
    )
    const fuera = /** @type {HTMLElement} */ (document.getElementById('fuera'))
    const rango = document.createRange()
    rango.selectNodeContents(fuera)
    const seleccion = window.getSelection()
    seleccion.removeAllRanges()
    seleccion.addRange(rango)

    const campo = document.querySelectorAll('p')[1]
    fireEvent.mouseUp(campo)

    expect(onSeleccion).toHaveBeenCalledWith(null)
  })

  it('evita el formato nativo al usar Ctrl+B/I/U', () => {
    const { container } = render(
      <EditableText {...base} etiqueta='p' tramos={tramos('x')} />,
    )
    const parrafo = container.querySelector('p')

    const noCancelado = fireEvent.keyDown(parrafo, {
      key: 'b',
      ctrlKey: true,
    })

    expect(noCancelado).toBe(false)
  })

  it('fuerza texto plano al pegar', () => {
    const { container } = render(
      <EditableText {...base} etiqueta='p' tramos={tramos('x')} />,
    )
    const elemento = /** @type {HTMLParagraphElement} */ (
      container.querySelector('p')
    )

    const noCancelado = fireEvent.paste(elemento, {
      clipboardData: { getData: vi.fn(() => '<b>rico</b>') },
    })

    expect(noCancelado).toBe(false)
    expect(document.execCommand).toHaveBeenCalledWith(
      'insertText',
      false,
      '<b>rico</b>',
    )
  })

  it('bloquea el drop de HTML', () => {
    const { container } = render(
      <EditableText {...base} etiqueta='p' tramos={tramos('x')} />,
    )

    const noCancelado = fireEvent.drop(container.querySelector('p'))

    expect(noCancelado).toBe(false)
  })
})
