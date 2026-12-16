/**
 * Descarga un string como archivo, sin backend ni dependencias: Blob + un
 * <a download> temporal.
 */
function descargarArchivo(
  contenido: string,
  nombre: string,
  tipo: string,
): void {
  const blob = new Blob([contenido], { type: tipo })
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')

  enlace.href = url
  enlace.download = nombre
  enlace.hidden = true
  document.body.append(enlace)
  enlace.click()
  enlace.remove()

  // Safari necesita que la URL siga viva durante el click: se libera después.
  // El guard cubre entornos sin revokeObjectURL (tests con mocks puntuales).
  setTimeout(() => URL.revokeObjectURL?.(url), 0)
}

/** Documento HTML completo, listo para abrir en el navegador. */
export function descargarHtml(
  contenido: string,
  nombre = 'estila-tu-texto.html',
): void {
  descargarArchivo(contenido, nombre, 'text/html;charset=utf-8')
}

/** Hoja de estilos de una paleta, lista para pegar en un proyecto. */
export function descargarCss(
  contenido: string,
  nombre = 'estila-tu-texto.css',
): void {
  descargarArchivo(contenido, nombre, 'text/css;charset=utf-8')
}

/** Tokens de una paleta en JSON, listos para un design system. */
export function descargarJson(
  contenido: string,
  nombre = 'estila-tu-texto.tokens.json',
): void {
  descargarArchivo(contenido, nombre, 'application/json;charset=utf-8')
}

/** Variables SCSS de una paleta, listas para un proyecto Sass. */
export function descargarScss(
  contenido: string,
  nombre = 'estila-tu-texto.scss',
): void {
  descargarArchivo(contenido, nombre, 'text/x-scss;charset=utf-8')
}
