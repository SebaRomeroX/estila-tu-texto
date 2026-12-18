import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { RuedaColor } from './RuedaColor'

/** Envuelve la rueda para probar el estado controlado (color + aria). */
function RuedaDePrueba({ inicial = '#ff0000' }) {
  const [color, setColor] = useState(inicial)
  return (
    <>
      <RuedaColor color={color} onCambiarColor={setColor} />
      <span data-testid='color-actual'>{color}</span>
    </>
  )
}

function montarRueda(inicial = '#ff0000') {
  render(<RuedaDePrueba inicial={inicial} />)
  const rueda = screen.getByRole('slider', { name: 'Color base' })

  vi.spyOn(rueda, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width: 100,
    height: 100,
    right: 100,
    bottom: 100,
    x: 0,
    y: 0,
    toJSON: () => {},
  })

  return rueda
}

describe('RuedaColor', () => {
  it('expone el matiz y la saturación actuales', () => {
    const rueda = montarRueda()

    expect(rueda).toHaveAttribute('aria-valuenow', '0')
    expect(rueda).toHaveAttribute('aria-valuetext', 'Matiz 0°, saturación 100%')
  })

  it('elige el color al hacer click dentro del disco', () => {
    const rueda = montarRueda()

    // borde derecho: 90° de matiz y saturación máxima
    fireEvent.pointerDown(rueda, { clientX: 100, clientY: 50 })

    expect(rueda).toHaveAttribute('aria-valuenow', '90')
    expect(rueda).toHaveAttribute(
      'aria-valuetext',
      'Matiz 90°, saturación 100%',
    )
  })

  it('arrastra el marcador y deja de seguirlo al soltar', () => {
    const rueda = montarRueda()

    fireEvent.pointerDown(rueda, { clientX: 100, clientY: 50 })
    expect(rueda).toHaveAttribute('aria-valuenow', '90')

    // arriba: rojo otra vez
    fireEvent.pointerMove(rueda, { clientX: 50, clientY: 0 })
    expect(rueda).toHaveAttribute('aria-valuenow', '0')

    fireEvent.pointerUp(rueda, { clientX: 50, clientY: 0 })

    // sin el botón apretado, mover no cambia nada
    fireEvent.pointerMove(rueda, { clientX: 50, clientY: 100 })
    expect(rueda).toHaveAttribute('aria-valuenow', '0')
  })

  it('ignora el movimiento si nunca se presionó el disco', () => {
    const rueda = montarRueda()

    fireEvent.pointerMove(rueda, { clientX: 50, clientY: 100 })

    expect(rueda).toHaveAttribute('aria-valuenow', '0')
  })

  it('mueve matiz con izquierda/derecha y saturación con arriba/abajo', () => {
    const rueda = montarRueda()

    fireEvent.keyDown(rueda, { key: 'ArrowRight' })
    expect(rueda).toHaveAttribute('aria-valuenow', '2')

    fireEvent.keyDown(rueda, { key: 'ArrowLeft' })
    expect(rueda).toHaveAttribute('aria-valuenow', '0')

    fireEvent.keyDown(rueda, { key: 'ArrowDown' })
    expect(rueda).toHaveAttribute('aria-valuetext', 'Matiz 0°, saturación 98%')

    fireEvent.keyDown(rueda, { key: 'ArrowUp' })
    expect(rueda).toHaveAttribute('aria-valuetext', 'Matiz 0°, saturación 100%')
  })

  it('usa pasos grandes con Shift y va a los extremos con Home/End', () => {
    const rueda = montarRueda()

    fireEvent.keyDown(rueda, { key: 'ArrowRight', shiftKey: true })
    expect(rueda).toHaveAttribute('aria-valuenow', '10')

    fireEvent.keyDown(rueda, { key: 'End' })
    expect(rueda).toHaveAttribute('aria-valuenow', '359')

    fireEvent.keyDown(rueda, { key: 'Home' })
    expect(rueda).toHaveAttribute('aria-valuenow', '0')
  })

  it('no reacciona a otras teclas', () => {
    const rueda = montarRueda()

    fireEvent.keyDown(rueda, { key: 'a' })

    expect(rueda).toHaveAttribute('aria-valuenow', '0')
  })

  it('parte de un gris sin matiz y coloca el marcador en el centro', () => {
    const rueda = montarRueda('#808080')

    expect(rueda).toHaveAttribute('aria-valuetext', 'Matiz 0°, saturación 0%')
  })

  it('oscurece el color con el control de brillo', () => {
    montarRueda()
    const brillo = screen.getByLabelText('Brillo')

    expect(brillo).toHaveValue('100')
    expect(brillo).toHaveAttribute('aria-valuetext', 'Brillo 100%')

    fireEvent.change(brillo, { target: { value: '50' } })

    expect(screen.getByTestId('color-actual')).toHaveTextContent('#800000')
    expect(brillo).toHaveValue('50')
    expect(brillo).toHaveAttribute('aria-valuetext', 'Brillo 50%')
  })

  it('conserva el brillo al elegir un matiz en el disco', () => {
    const rueda = montarRueda()

    fireEvent.change(screen.getByLabelText('Brillo'), {
      target: { value: '50' },
    })
    // borde derecho: matiz 90° a mitad de brillo
    fireEvent.pointerDown(rueda, { clientX: 100, clientY: 50 })

    expect(screen.getByTestId('color-actual')).toHaveTextContent('#408000')
  })

  it('recupera el matiz al volver a subir el brillo desde negro', () => {
    montarRueda()
    const brillo = screen.getByLabelText('Brillo')

    fireEvent.change(brillo, { target: { value: '0' } })
    expect(screen.getByTestId('color-actual')).toHaveTextContent('#000000')

    fireEvent.change(brillo, { target: { value: '50' } })

    expect(screen.getByTestId('color-actual')).toHaveTextContent('#800000')
  })

  it('enciende el matiz al tocar el disco si el color es negro', () => {
    const rueda = montarRueda()

    fireEvent.change(screen.getByLabelText('Brillo'), {
      target: { value: '0' },
    })
    fireEvent.pointerDown(rueda, { clientX: 100, clientY: 50 })

    expect(screen.getByTestId('color-actual')).toHaveTextContent('#80ff00')
  })

  it('escribe el hex a mano y lo aplica al salir del campo', () => {
    montarRueda()
    const hex = screen.getByLabelText('Color base hexadecimal')

    expect(hex).toHaveValue('#FF0000')

    fireEvent.change(hex, { target: { value: '#0f0' } })
    expect(screen.getByTestId('color-actual')).toHaveTextContent('#ff0000')

    fireEvent.blur(hex)

    expect(screen.getByTestId('color-actual')).toHaveTextContent('#00ff00')
    expect(hex).toHaveValue('#00FF00')
  })

  it('aplica el hex con Enter y descarta el inválido al salir', () => {
    montarRueda()
    const hex = screen.getByLabelText('Color base hexadecimal')

    fireEvent.change(hex, { target: { value: '0000FF' } })
    fireEvent.keyDown(hex, { key: 'Enter' })

    expect(screen.getByTestId('color-actual')).toHaveTextContent('#0000ff')

    fireEvent.change(hex, { target: { value: 'azul' } })
    fireEvent.blur(hex)

    expect(screen.getByTestId('color-actual')).toHaveTextContent('#0000ff')
    expect(hex).toHaveValue('#0000FF')
  })

  it('restaura el hex vigente con Escape', () => {
    montarRueda()
    const hex = screen.getByLabelText('Color base hexadecimal')

    fireEvent.change(hex, { target: { value: '#123456' } })
    fireEvent.keyDown(hex, { key: 'Escape' })

    expect(hex).toHaveValue('#FF0000')
    expect(screen.getByTestId('color-actual')).toHaveTextContent('#ff0000')
  })

  it('sincroniza el hex con el disco y con el input nativo', () => {
    const rueda = montarRueda()
    const hex = screen.getByLabelText('Color base hexadecimal')

    fireEvent.keyDown(rueda, { key: 'ArrowRight' })
    expect(hex).toHaveValue('#FF0800')

    fireEvent.change(screen.getByLabelText('Elegir color base'), {
      target: { value: '#00ff00' },
    })

    expect(screen.getByTestId('color-actual')).toHaveTextContent('#00ff00')
    expect(hex).toHaveValue('#00FF00')
  })

  it('marca con guías sutiles la posición de los colores generados', () => {
    const { container } = render(
      <RuedaColor
        color='#ff0000'
        coloresGenerados={['#00ffff', '#00ff00', 'invalido']}
        onCambiarColor={() => undefined}
      />,
    )

    const guias = [...container.querySelectorAll('.rueda-color-guia')]
    expect(guias).toHaveLength(2)
    expect(guias[0]).toHaveAttribute('aria-hidden', 'true')

    // cian (#00ffff): matiz 180° y saturación 100% → abajo del disco
    expect(Number.parseFloat(guias[0].style.left)).toBeCloseTo(50)
    expect(Number.parseFloat(guias[0].style.top)).toBeCloseTo(100)
    // verde (#00ff00): matiz 120° y saturación 100% → derecha y abajo
    expect(Number.parseFloat(guias[1].style.left)).toBeCloseTo(93.30127)
    expect(Number.parseFloat(guias[1].style.top)).toBeCloseTo(75)
  })
})
