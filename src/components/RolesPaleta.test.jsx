import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { useContext } from 'react'
import { RolesPaleta } from './RolesPaleta'
import { EstilosContext } from '../context/estilosContext'
import { EstilosProvider } from '../context/EstilosProvider'
import { IdiomaProvider } from '../context/IdiomaProvider'
import { PaletasProvider } from '../context/PaletasProvider'
import { CLAVE_PALETA_ACTUAL } from '../lib/persistencia'

function EspiaEstilos() {
  const { estilos } = useContext(EstilosContext)

  return (
    <output data-testid='estilos'>
      {`${estilos.background}|${estilos.color}|${estilos.borde}|${estilos.bordeColor}`}
    </output>
  )
}

function renderRoles(alAplicar) {
  const resultado = render(
    <IdiomaProvider>
      <PaletasProvider>
        <EstilosProvider>
          <RolesPaleta alAplicar={alAplicar} />
          <EspiaEstilos />
        </EstilosProvider>
      </PaletasProvider>
    </IdiomaProvider>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Roles semánticos' }))
  return resultado
}

beforeEach(() => {
  localStorage.clear()
})

describe('RolesPaleta', () => {
  it('asigna los roles por defecto y muestra un selector por rol', () => {
    renderRoles()

    expect(
      screen.getByRole('heading', { name: 'Roles semánticos' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Color para Fondo')).toHaveValue('0')
    expect(screen.getByLabelText('Color para Superficie')).toHaveValue('1')
    expect(screen.getByLabelText('Color para Texto')).toHaveValue('1')
    expect(screen.getByLabelText('Color para Acento')).toHaveValue('1')
    expect(screen.getByLabelText('Color para Borde')).toHaveValue('1')
  })

  it('permite reasignar un rol y lo persiste en el borrador', () => {
    const { unmount } = renderRoles()

    fireEvent.change(screen.getByLabelText('Color para Fondo'), {
      target: { value: '1' },
    })

    expect(screen.getByLabelText('Color para Fondo')).toHaveValue('1')
    expect(JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL)).roles).toEqual(
      { fondo: 1 },
    )

    unmount()
    renderRoles()
    expect(screen.getByLabelText('Color para Fondo')).toHaveValue('1')
  })

  it('aplica fondo, texto y borde al editor de texto en un clic', () => {
    const alAplicar = vi.fn()
    renderRoles(alAplicar)

    fireEvent.change(screen.getByLabelText('Color para Fondo'), {
      target: { value: '1' },
    })
    fireEvent.change(screen.getByLabelText('Color para Texto'), {
      target: { value: '0' },
    })
    fireEvent.change(screen.getByLabelText('Color para Borde'), {
      target: { value: '0' },
    })
    fireEvent.click(
      screen.getByRole('button', { name: 'Aplicar roles al editor de texto' }),
    )

    // fondo cian, texto rojo, borde rojo y borde activo
    expect(screen.getByTestId('estilos')).toHaveTextContent(
      '#00ffff|#ff0000|si|#ff0000',
    )
    expect(
      screen.getByText('Roles aplicados al editor de texto'),
    ).toBeInTheDocument()
    expect(alAplicar).toHaveBeenCalled()
  })

  it('ofrece los colores fijados extra en los selectores de rol', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#ff0000',
        armonia: 'complementario',
        fijados: ['#ff0000', null, '#00ff00'],
      }),
    )
    renderRoles()

    expect(
      screen.getAllByRole('option', { name: 'Color fijado 1 · #00FF00' }),
    ).toHaveLength(5)
  })
})
