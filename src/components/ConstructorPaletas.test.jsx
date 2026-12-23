import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { ConstructorPaletas } from './ConstructorPaletas'
import { IdiomaProvider } from '../context/IdiomaProvider'
import { PaletasProvider } from '../context/PaletasProvider'
import {
  CLAVE_PALETA_ACTUAL,
  CLAVE_PALETAS,
  EVENTO_DATOS_BORRADOS,
} from '../lib/persistencia'

function abrirSeccion(nombre) {
  const boton = screen.getByRole('button', { name: nombre })
  if (boton.getAttribute('aria-expanded') === 'false') fireEvent.click(boton)
}

function abrirMisPaletas() {
  fireEvent.click(screen.getByRole('button', { name: /^Mis paletas/ }))
}

// la pantalla lee y escribe el estado compartido de paletas
function renderConstructor() {
  const resultado = render(
    <IdiomaProvider>
      <PaletasProvider>
        <ConstructorPaletas />
      </PaletasProvider>
    </IdiomaProvider>,
  )
  abrirSeccion('Paleta aleatoria')
  abrirSeccion('Contraste de la paleta')
  return resultado
}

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
  fireEvent.click(screen.getByRole('button', { name: 'Guardar paleta' }))
}

beforeEach(() => {
  localStorage.clear()
})

describe('ConstructorPaletas', () => {
  it('muestra el color seleccionado y su complementario', () => {
    renderConstructor()

    expect(
      screen.getByRole('heading', { name: 'Constructor de paletas' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Constructor de paletas' }),
    ).not.toBeInTheDocument()
    expect(colorDe('Seleccionado')).toBe('#FF0000')
    expect(colorDe('Complementario')).toBe('#00FFFF')
  })

  it('marca en el disco la posición de los colores generados', () => {
    const { container } = renderConstructor()

    expect(container.querySelectorAll('.rueda-color-guia')).toHaveLength(1)

    elegirArmonia('triadico')

    expect(container.querySelectorAll('.rueda-color-guia')).toHaveLength(2)
  })

  it('actualiza ambos colores al elegir otro matiz', () => {
    renderConstructor()
    const rueda = screen.getByRole('slider', { name: 'Color base' })

    fireEvent.keyDown(rueda, { key: 'ArrowRight' })

    expect(colorDe('Seleccionado')).toBe('#FF0800')
    expect(colorDe('Complementario')).toBe('#00F7FF')
  })

  it('genera colores triádicos y analógicos', () => {
    renderConstructor()

    elegirArmonia('triadico')

    expect(colorDe('Triádico 1')).toBe('#00FF00')
    expect(colorDe('Triádico 2')).toBe('#0000FF')

    elegirArmonia('analogico')

    expect(colorDe('Analógico 1')).toBe('#FF00FF')
    expect(colorDe('Analógico 2')).toBe('#FF0080')
    expect(colorDe('Analógico 3')).toBe('#FF8000')
    expect(colorDe('Analógico 4')).toBe('#FFFF00')
  })

  it('genera split-complementaria, tétrada, monocromática y complementario monocromático', () => {
    renderConstructor()

    elegirArmonia('split')
    expect(colorDe('Split complementaria 1')).toBe('#00FF80')
    expect(colorDe('Split complementaria 2')).toBe('#0080FF')

    elegirArmonia('tetrada')
    expect(colorDe('Tétrada 1')).toBe('#80FF00')
    expect(colorDe('Tétrada 2')).toBe('#00FFFF')
    expect(colorDe('Tétrada 3')).toBe('#8000FF')

    elegirArmonia('monocromatica')
    expect(colorDe('Monocromática 1')).toBe('#E6ACAC')
    expect(colorDe('Monocromática 4')).toBe('#730000')

    elegirArmonia('complementario-monocromatico')
    expect(colorDe('Complementario monocromático 1')).toBe('#00FFFF')
    expect(colorDe('Complementario monocromático 2')).toBe('#FF8080')
    expect(colorDe('Complementario monocromático 3')).toBe('#80FFFF')
  })

  it('permite configurar el paso y conserva el pin del base', () => {
    renderConstructor()
    fireEvent.click(screen.getByRole('button', { name: 'Fijar Seleccionado' }))
    elegirArmonia('analogico')

    const paso = screen.getByLabelText('Paso de armonía')
    expect(paso).toHaveAttribute('min', '10')
    expect(paso).toHaveAttribute('max', '60')
    fireEvent.change(paso, { target: { value: '45' } })

    expect(colorDe('Analógico 1')).toBe('#8000FF')
    expect(colorDe('Analógico 4')).toBe('#80FF00')
    expect(JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL))).toMatchObject(
      { armonia: 'analogico', paso: 45, fijados: ['#ff0000'] },
    )

    // el paso no se muestra en armonías de matiz fijo
    elegirArmonia('triadico')
    expect(screen.queryByLabelText('Paso de armonía')).toBeNull()
  })

  it('usa el rango de paso de split y lo ajusta al cambiar de armonía', () => {
    renderConstructor()
    elegirArmonia('split')

    let paso = screen.getByLabelText('Paso de armonía')
    expect(paso).toHaveAttribute('min', '5')
    expect(paso).toHaveAttribute('max', '50')

    fireEvent.change(paso, { target: { value: '5' } })
    expect(paso).toHaveValue('5')

    elegirArmonia('analogico')
    paso = screen.getByLabelText('Paso de armonía')
    expect(paso).toHaveAttribute('min', '10')
    expect(paso).toHaveAttribute('max', '60')
    expect(paso).toHaveValue('10')
  })

  it('ajusta el brillo de cada color generado por separado', () => {
    renderConstructor()
    elegirArmonia('triadico')

    fireEvent.change(screen.getByLabelText('Brillo de Triádico 1'), {
      target: { value: '50' },
    })

    expect(screen.getByLabelText('Brillo de Triádico 1').value).toBe('50')
    expect(colorDe('Triádico 1')).toBe('#008000')
    expect(colorDe('Triádico 2')).toBe('#0000FF')
    expect(colorDe('Seleccionado')).toBe('#FF0000')
    expect(screen.getByLabelText('Brillo de Triádico 2').value).toBe('100')
  })

  it('mantiene el input montado mientras se arrastra el brillo', () => {
    renderConstructor()
    elegirArmonia('triadico')
    const brillo = screen.getByLabelText('Brillo de Triádico 1')

    // un arrastre real envía varios cambios sobre el mismo nodo
    fireEvent.change(brillo, { target: { value: '70' } })
    fireEvent.change(brillo, { target: { value: '40' } })
    fireEvent.change(brillo, { target: { value: '20' } })

    expect(screen.getByLabelText('Brillo de Triádico 1')).toBe(brillo)
    expect(brillo.value).toBe('20')
    expect(colorDe('Triádico 1')).toBe('#003300')
  })

  it('ajusta la saturación de cada color generado por separado', () => {
    renderConstructor()
    elegirArmonia('triadico')

    fireEvent.change(screen.getByLabelText('Saturación de Triádico 1'), {
      target: { value: '0' },
    })

    expect(screen.getByLabelText('Saturación de Triádico 1').value).toBe('0')
    expect(colorDe('Triádico 1')).toBe('#FFFFFF')
    expect(colorDe('Triádico 2')).toBe('#0000FF')
    expect(colorDe('Seleccionado')).toBe('#FF0000')
    expect(screen.getByLabelText('Saturación de Triádico 2').value).toBe('100')
  })

  it('combina los ajustes propios de un color generado', () => {
    renderConstructor()
    elegirArmonia('triadico')

    fireEvent.change(screen.getByLabelText('Saturación de Triádico 1'), {
      target: { value: '0' },
    })
    fireEvent.change(screen.getByLabelText('Brillo de Triádico 1'), {
      target: { value: '50' },
    })

    expect(colorDe('Triádico 1')).toBe('#808080')
    expect(screen.getByLabelText('Saturación de Triádico 1').value).toBe('0')
    expect(screen.getByLabelText('Brillo de Triádico 1').value).toBe('50')
  })

  it('olvida los ajustes propios al cambiar de armonía', () => {
    renderConstructor()
    elegirArmonia('triadico')

    fireEvent.change(screen.getByLabelText('Brillo de Triádico 1'), {
      target: { value: '50' },
    })
    fireEvent.change(screen.getByLabelText('Saturación de Triádico 1'), {
      target: { value: '20' },
    })
    elegirArmonia('analogico')
    elegirArmonia('triadico')

    expect(colorDe('Triádico 1')).toBe('#00FF00')
    expect(screen.getByLabelText('Brillo de Triádico 1').value).toBe('100')
    expect(screen.getByLabelText('Saturación de Triádico 1').value).toBe('100')
  })

  it('guarda y recupera los ajustes propios con la paleta', () => {
    const primera = renderConstructor()
    elegirArmonia('triadico')

    fireEvent.change(screen.getByLabelText('Brillo de Triádico 2'), {
      target: { value: '25' },
    })
    fireEvent.change(screen.getByLabelText('Saturación de Triádico 2'), {
      target: { value: '50' },
    })
    guardarConNombre('Fuego')
    primera.unmount()

    renderConstructor()

    expect(colorDe('Triádico 2')).toBe('#202040')
    expect(screen.getByLabelText('Brillo de Triádico 2').value).toBe('25')
    expect(screen.getByLabelText('Saturación de Triádico 2').value).toBe('50')

    elegirArmonia('analogico')
    abrirMisPaletas()
    fireEvent.click(screen.getByRole('button', { name: 'Fuego' }))

    expect(colorDe('Triádico 2')).toBe('#202040')
    expect(screen.getByLabelText('Brillo de Triádico 2').value).toBe('25')
    expect(screen.getByLabelText('Saturación de Triádico 2').value).toBe('50')
  })

  it('aplica presets curados y restablece la paleta por defecto', () => {
    renderConstructor()
    const selector = screen.getByLabelText('Paleta:')
    expect(selector).toHaveValue('escarlata')

    fireEvent.change(selector, { target: { value: 'esmeralda' } })

    expect(selector).toHaveValue('esmeralda')
    expect(colorDe('Seleccionado')).toBe('#1DB954')
    expect(screen.getByLabelText('Armonía')).toHaveValue('triadico')

    fireEvent.click(screen.getByRole('button', { name: 'Restablecer paleta' }))

    expect(selector).toHaveValue('escarlata')
    expect(colorDe('Seleccionado')).toBe('#FF0000')
    expect(screen.getByLabelText('Armonía')).toHaveValue('complementario')
  })

  it('deshabilita guardar mientras no haya cambios', () => {
    renderConstructor()
    const boton = screen.getByRole('button', { name: 'Guardar paleta' })

    expect(boton).toBeDisabled()

    elegirArmonia('triadico')
    expect(boton).toBeEnabled()

    guardarConNombre('Fuego')
    expect(boton).toBeDisabled()
  })

  it('avisa cuando el nombre reemplaza una paleta existente', () => {
    renderConstructor()
    elegirArmonia('triadico')
    guardarConNombre('Fuego')

    fireEvent.change(screen.getByLabelText('Color base hexadecimal'), {
      target: { value: '#00ff00' },
    })
    fireEvent.blur(screen.getByLabelText('Color base hexadecimal'))
    fireEvent.change(screen.getByLabelText('Guardar paleta actual'), {
      target: { value: 'fuego' },
    })

    expect(
      screen.getByText('Ya existe una paleta «fuego»; guardar la reemplaza.'),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Guardar paleta' }))

    const guardadas = JSON.parse(localStorage.getItem(CLAVE_PALETAS))
    expect(guardadas).toHaveLength(1)
    expect(guardadas[0]).toMatchObject({ nombre: 'fuego', color: '#00ff00' })
    expect(
      screen.queryByText('Ya existe una paleta «fuego»; guardar la reemplaza.'),
    ).not.toBeInTheDocument()
  })

  it('deshace y rehace los cambios del borrador', () => {
    renderConstructor()
    const deshacer = screen.getByRole('button', { name: 'Deshacer' })
    const rehacer = screen.getByRole('button', { name: 'Rehacer' })

    expect(deshacer).toBeDisabled()
    expect(rehacer).toBeDisabled()

    elegirArmonia('triadico')
    expect(deshacer).toBeEnabled()

    fireEvent.click(deshacer)
    expect(screen.getByLabelText('Armonía')).toHaveValue('complementario')
    expect(rehacer).toBeEnabled()

    fireEvent.click(rehacer)
    expect(screen.getByLabelText('Armonía')).toHaveValue('triadico')
  })

  it('funde un arrastre de brillo en una sola entrada del historial', () => {
    renderConstructor()
    elegirArmonia('triadico')

    const brillo = screen.getByLabelText('Brillo de Triádico 1')
    fireEvent.change(brillo, { target: { value: '70' } })
    fireEvent.change(brillo, { target: { value: '40' } })
    fireEvent.change(brillo, { target: { value: '20' } })

    // el undo vuelve al valor anterior a la ráfaga, no a un paso intermedio
    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }))
    expect(screen.getByLabelText('Brillo de Triádico 1')).toHaveValue('100')

    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }))
    expect(screen.getByLabelText('Armonía')).toHaveValue('complementario')
  })

  it('descarta el futuro al cambiar después de deshacer', () => {
    renderConstructor()
    elegirArmonia('triadico')
    elegirArmonia('analogico')

    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }))
    expect(screen.getByLabelText('Armonía')).toHaveValue('triadico')

    elegirArmonia('complementario')

    expect(screen.getByRole('button', { name: 'Rehacer' })).toBeDisabled()
  })

  it('guarda, aplica y elimina una paleta', () => {
    renderConstructor()
    elegirArmonia('triadico')

    guardarConNombre('Fuego')
    abrirMisPaletas()

    const dialogo = screen.getByRole('dialog', { name: 'Mis paletas' })
    const guardada = screen.getByRole('button', { name: 'Fuego' })
    expect(guardada).toHaveAttribute('aria-pressed', 'true')
    expect(JSON.parse(localStorage.getItem(CLAVE_PALETAS))).toHaveLength(1)

    elegirArmonia('analogico')
    expect(guardada).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(guardada)

    expect(dialogo).not.toBeInTheDocument()
    expect(screen.getByLabelText('Armonía')).toHaveValue('triadico')
    expect(colorDe('Triádico 1')).toBe('#00FF00')

    abrirMisPaletas()
    fireEvent.click(
      screen.getByRole('button', { name: 'Eliminar paleta Fuego' }),
    )

    expect(
      screen.queryByRole('button', { name: 'Fuego' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /^Mis paletas/ }),
    ).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(CLAVE_PALETAS))).toEqual([])
  })

  it('recuerda el borrador y las paletas al volver a montar', () => {
    const primera = renderConstructor()
    elegirArmonia('analogico')
    guardarConNombre('Cielo')
    primera.unmount()

    renderConstructor()

    expect(screen.getByLabelText('Armonía')).toHaveValue('analogico')
    abrirMisPaletas()
    expect(screen.getByRole('button', { name: 'Cielo' })).toBeInTheDocument()
  })

  it('copia un color de la tarjeta en HEX, RGB y HSL', async () => {
    const escribir = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: escribir },
      configurable: true,
    })
    renderConstructor()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Copiar HEX de Seleccionado',
      }),
    )
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Copiar RGB de Seleccionado',
      }),
    )
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Copiar HSL de Seleccionado',
      }),
    )

    await screen.findByText('Color copiado')
    expect(escribir).toHaveBeenCalledWith('#FF0000')
    expect(escribir).toHaveBeenCalledWith('rgb(255, 0, 0)')
    expect(escribir).toHaveBeenCalledWith('hsl(0, 100%, 50%)')
  })

  it('usa el fallback de copiado si no hay Clipboard API', async () => {
    const portapapelesOriginal = navigator.clipboard
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    })
    document.execCommand.mockReturnValue(true)

    try {
      renderConstructor()

      fireEvent.click(
        screen.getByRole('button', {
          name: 'Copiar HEX de Seleccionado',
        }),
      )

      await screen.findByText('Color copiado')
      expect(document.execCommand).toHaveBeenCalledWith('copy')
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        value: portapapelesOriginal,
        configurable: true,
      })
      document.execCommand.mockReset()
    }
  })

  it('muestra el error de copiado en la tarjeta', async () => {
    const portapapelesOriginal = navigator.clipboard
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    })
    document.execCommand.mockReturnValue(false)

    try {
      renderConstructor()

      fireEvent.click(
        screen.getByRole('button', {
          name: 'Copiar HEX de Seleccionado',
        }),
      )

      await screen.findByText('Error al copiar el color')
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        value: portapapelesOriginal,
        configurable: true,
      })
      document.execCommand.mockReset()
    }
  })

  it('fija un color generado y lo conserva al regenerar', () => {
    const azar = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    renderConstructor()
    const pin = screen.getByRole('button', { name: 'Fijar Complementario' })

    fireEvent.click(pin)

    expect(pin).toHaveAttribute('aria-pressed', 'true')
    expect(
      JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL)).fijados,
    ).toEqual([null, '#00ffff'])

    fireEvent.change(screen.getByLabelText('Filtro de paleta'), {
      target: { value: 'complementario' },
    })
    fireEvent.change(screen.getByLabelText('Contraste mínimo'), {
      target: { value: '4.5' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Generar paleta aleatoria' }),
    )

    expect(colorDe('Complementario')).toBe('#00FFFF')
    expect(colorDe('Seleccionado')).not.toBe('#FF0000')
    expect(
      screen.getByRole('button', { name: 'Fijar Complementario' }),
    ).toHaveAttribute('aria-pressed', 'true')
    azar.mockRestore()
  })

  it('mantiene el color base fijado al regenerar', () => {
    const azar = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    renderConstructor()
    const pin = screen.getByRole('button', { name: 'Fijar Seleccionado' })

    fireEvent.click(pin)
    fireEvent.change(screen.getByLabelText('Filtro de paleta'), {
      target: { value: 'complementario' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Generar paleta aleatoria' }),
    )

    expect(colorDe('Seleccionado')).toBe('#FF0000')
    expect(colorDe('Complementario')).not.toBe('#00FFFF')
    expect(pin).toHaveAttribute('aria-pressed', 'true')
    azar.mockRestore()
  })

  it('solo habilita las armonías con lugar para todos los colores fijados', () => {
    renderConstructor()
    elegirArmonia('analogico')
    fireEvent.click(screen.getByRole('button', { name: 'Fijar Seleccionado' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fijar Analógico 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fijar Analógico 2' }))

    const filtro = screen.getByLabelText('Filtro de paleta')
    expect(filtro).toHaveValue('todas')
    expect(
      within(filtro).getByRole('option', { name: 'Complementario' }),
    ).toBeDisabled()
    expect(
      within(filtro).getByRole('option', { name: 'Split complementaria' }),
    ).toBeEnabled()
    expect(
      within(filtro).getByRole('option', { name: 'Triádico' }),
    ).toBeEnabled()
    expect(
      within(filtro).getByRole('option', {
        name: 'Complementario monocromático',
      }),
    ).toBeEnabled()
  })

  it('vuelve a todas si los fijados no dan lugar al filtro y los conserva al regenerar', () => {
    const azar = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    renderConstructor()
    const filtro = screen.getByLabelText('Filtro de paleta')
    fireEvent.change(filtro, { target: { value: 'complementario' } })

    elegirArmonia('analogico')
    fireEvent.click(screen.getByRole('button', { name: 'Fijar Seleccionado' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fijar Analógico 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Fijar Analógico 2' }))

    expect(filtro).toHaveValue('todas')
    const fijado1 = colorDe('Analógico 1')
    const fijado2 = colorDe('Analógico 2')

    fireEvent.click(
      screen.getByRole('button', { name: 'Generar paleta aleatoria' }),
    )

    expect(screen.getByLabelText('Armonía')).toHaveValue('tetrada')
    expect(colorDe('Seleccionado')).toBe('#FF0000')
    expect(colorDe('Tétrada 1')).toBe(fijado1)
    expect(colorDe('Tétrada 2')).toBe(fijado2)
    expect(
      JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL)).fijados,
    ).toEqual(['#ff0000', fijado1.toLowerCase(), fijado2.toLowerCase(), null])
    azar.mockRestore()
  })

  it('libera los generados fijados al cambiar de armonía y conserva el base', () => {
    renderConstructor()
    fireEvent.click(screen.getByRole('button', { name: 'Fijar Seleccionado' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Fijar Complementario' }),
    )

    elegirArmonia('triadico')

    expect(
      screen.getByRole('button', { name: 'Fijar Seleccionado' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('button', { name: 'Fijar Triádico 1' }),
    ).toHaveAttribute('aria-pressed', 'false')
    expect(
      JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL)).fijados,
    ).toEqual(['#ff0000'])
  })

  it('actualiza el hex fijado al ajustar su brillo o saturación', () => {
    renderConstructor()
    fireEvent.click(
      screen.getByRole('button', { name: 'Fijar Complementario' }),
    )

    fireEvent.change(screen.getByLabelText('Brillo de Complementario'), {
      target: { value: '50' },
    })
    expect(colorDe('Complementario')).toBe('#008080')
    expect(
      JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL)).fijados,
    ).toEqual([null, '#008080'])

    fireEvent.change(screen.getByLabelText('Saturación de Complementario'), {
      target: { value: '0' },
    })
    expect(colorDe('Complementario')).toBe('#808080')
    expect(
      JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL)).fijados,
    ).toEqual([null, '#808080'])
  })

  it('limpia paletas y borrador cuando se borran los datos guardados', () => {
    renderConstructor()
    elegirArmonia('triadico')
    guardarConNombre('Fuego')
    abrirMisPaletas()

    act(() => {
      localStorage.clear()
      window.dispatchEvent(new Event(EVENTO_DATOS_BORRADOS))
    })

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /^Mis paletas/ }),
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText('Armonía')).toHaveValue('complementario')
    expect(colorDe('Seleccionado')).toBe('#FF0000')
  })

  it('agrupa los controles como el editor de texto', () => {
    renderConstructor()

    const filaPaletas = screen.getByLabelText('Paleta:').closest('.temas')
    const filaHistorial = screen
      .getByRole('button', { name: 'Deshacer' })
      .closest('.deshacer-rehacer')

    expect(filaPaletas).toContainElement(
      screen.getByRole('button', { name: 'Restablecer paleta' }),
    )
    expect(filaHistorial).toContainElement(
      screen.getByRole('button', { name: 'Rehacer' }),
    )
    expect(filaHistorial).toContainElement(
      screen.getByLabelText('Guardar paleta actual'),
    )
    expect(filaHistorial).toContainElement(
      screen.getByRole('button', { name: 'Guardar paleta' }),
    )

    elegirArmonia('triadico')
    guardarConNombre('Fuego')

    expect(filaPaletas).toContainElement(
      screen.getByRole('button', { name: /^Mis paletas/ }),
    )
  })

  it('abre Mis paletas como diálogo y lo cierra con Escape o el fondo', () => {
    renderConstructor()
    elegirArmonia('triadico')
    guardarConNombre('Fuego')

    const boton = screen.getByRole('button', { name: /^Mis paletas/ })
    expect(boton).toHaveAttribute('aria-haspopup', 'dialog')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    fireEvent.click(boton)
    expect(
      screen.getByRole('dialog', { name: 'Mis paletas' }),
    ).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(boton).toHaveFocus()

    fireEvent.click(boton)
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(boton).toHaveFocus()

    fireEvent.click(boton)
    fireEvent.click(screen.getByRole('presentation'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(boton).toHaveFocus()
  })
})
