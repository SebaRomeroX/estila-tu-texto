import { beforeEach, describe, expect, it } from 'vitest'
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { EstilosProvider } from './context/EstilosProvider'
import { IdiomaProvider } from './context/IdiomaProvider'
import { PaletasProvider } from './context/PaletasProvider'

async function renderApp() {
  const app = render(
    <IdiomaProvider>
      <EstilosProvider>
        <PaletasProvider>
          <App />
        </PaletasProvider>
      </EstilosProvider>
    </IdiomaProvider>,
  )

  // el snippet se carga en un chunk aparte: esperar a que Suspense lo resuelva
  await waitFor(() => {
    if (!app.container.querySelector('pre')) {
      throw new Error('el snippet todavía no se cargó')
    }
  })

  return app
}

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
})

describe('barra lateral', () => {
  it('arranca en la pantalla de texto con la navegación marcada', async () => {
    await renderApp()

    const nav = screen.getByRole('navigation', { name: 'Pantallas' })

    expect(nav).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Estilar texto' }),
    ).toHaveAttribute('aria-current', 'page')
    expect(
      screen.getByRole('heading', { name: 'Configuracion' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Constructor de paletas' }),
    ).not.toBeInTheDocument()
  })

  it('cambia a la pantalla de paletas y vuelve al texto', async () => {
    const user = userEvent.setup()
    await renderApp()
    const nav = screen.getByRole('navigation', { name: 'Pantallas' })

    await user.click(
      within(nav).getByRole('button', { name: 'Constructor de paletas' }),
    )

    expect(
      screen.getByRole('heading', { name: 'Constructor de paletas' }),
    ).toBeInTheDocument()
    expect(
      within(nav).getByRole('button', { name: 'Constructor de paletas' }),
    ).toHaveAttribute('aria-current', 'page')
    expect(
      screen.queryByRole('heading', { name: 'Configuracion' }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Estilar texto' }))

    expect(
      screen.getByRole('heading', { name: 'Configuracion' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Estilar texto' }),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('traduce las pantallas al cambiar de idioma', async () => {
    await renderApp()

    fireEvent.change(screen.getByLabelText('Idioma'), {
      target: { value: 'en' },
    })

    expect(
      screen.getByRole('button', { name: 'Text Styling' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Palette Builder' }),
    ).toBeInTheDocument()
  })

  it('muestra el CSS de la paleta y lo actualiza con el disco', async () => {
    const user = userEvent.setup()
    const app = await renderApp()

    await user.click(
      screen.getByRole('button', { name: 'Constructor de paletas' }),
    )

    await screen.findByRole('heading', { name: 'Código de la paleta' })
    const codigo = app.container.querySelector('pre')
    expect(codigo?.textContent).toContain('--color-base: #FF0000;')

    fireEvent.keyDown(screen.getByRole('slider', { name: 'Color base' }), {
      key: 'ArrowRight',
    })

    expect(codigo?.textContent).toContain('--color-base: #FF0800;')
  })
})
