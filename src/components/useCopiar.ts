import { useEffect, useRef, useState } from 'react'

type EstadoCopia = 'espera' | 'ok' | 'error'

interface ResultadoCopiar {
  estado: EstadoCopia
  copiar: (texto: string) => Promise<void>
}

/**
 * Copia de respaldo para contextos sin Clipboard API (por ejemplo, HTTP no
 * seguro). Usa un textarea temporal y `execCommand`, que sigue disponible en
 * los navegadores aunque esté deprecado.
 */
function copiarConSeleccion(texto: string): boolean {
  if (typeof document === 'undefined') return false

  const area = document.createElement('textarea')
  area.value = texto
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.top = '-1000px'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()

  let copiado = false
  try {
    copiado =
      typeof document.execCommand === 'function' && document.execCommand('copy')
  } catch {
    copiado = false
  }

  area.remove()
  return copiado
}

/**
 * Estado de una acción de copiado al portapapeles, con vuelta a "espera" a
 * los 3 segundos. El timer se limpia al desmontar (sin setState tras unmount).
 */
export function useCopiar(): ResultadoCopiar {
  const [estado, setEstado] = useState<EstadoCopia>('espera')
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  function copiar(texto: string): Promise<void> {
    let resultado: Promise<boolean>

    try {
      resultado = navigator.clipboard
        ? navigator.clipboard.writeText(texto).then(
            () => true,
            () => copiarConSeleccion(texto),
          )
        : Promise.resolve(copiarConSeleccion(texto))
    } catch {
      resultado = Promise.resolve(copiarConSeleccion(texto))
    }

    return resultado
      .then((copiado) => setEstado(copiado ? 'ok' : 'error'))
      .finally(() => {
        clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => setEstado('espera'), 3000)
      })
  }

  return { estado, copiar }
}
