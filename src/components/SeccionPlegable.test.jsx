import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { SeccionPlegable } from './SeccionPlegable'

describe('SeccionPlegable', () => {
  it('arranca cerrada y muestra u oculta el contenido al alternar', () => {
    render(
      <SeccionPlegable id='demo' titulo='Demo'>
        <p>Contenido</p>
      </SeccionPlegable>,
    )

    const boton = screen.getByRole('button', { name: 'Demo' })
    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(boton).toHaveAttribute('aria-controls', 'demo')
    expect(screen.getByText('Contenido')).not.toBeVisible()
    expect(document.getElementById('demo')).toHaveAttribute('hidden')

    fireEvent.click(boton)

    expect(boton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Contenido')).toBeVisible()

    fireEvent.click(boton)

    expect(boton).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText('Contenido')).not.toBeVisible()
  })

  it('puede arrancar abierta y muestra las acciones del encabezado', () => {
    render(
      <SeccionPlegable
        id='demo-abierta'
        titulo='Demo'
        abiertaInicial
        acciones={
          <button type='button' onClick={() => undefined}>
            Acción
          </button>
        }
      >
        <p>Visible</p>
      </SeccionPlegable>,
    )

    expect(screen.getByRole('button', { name: 'Demo' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getByText('Visible')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Acción' })).toBeInTheDocument()
  })
})
