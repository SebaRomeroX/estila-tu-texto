### 🎨 Estila Tu Texto

[![CI](https://github.com/SebaRomeroX/estila-tu-texto/actions/workflows/ci.yml/badge.svg)](https://github.com/SebaRomeroX/estila-tu-texto/actions/workflows/ci.yml)

**Versión 0.1.0**

[Demo en Vivo](https://estilatutexto.netlify.app/) · [Código Fuente](https://github.com/SebaRomeroX/estila-tu-texto)

**Experimenta con estilos de texto y obtén el código listo para usar.** Una herramienta visual para diseñar tipografía sin escribir CSS manualmente.

**Pantallas:** `Estilar texto` y `Constructor de paletas` (color, armonías, roles semánticos, escalas tonales, contraste, intercambio, componentes de muestra, extracción desde imagen, código CSS y PNG), accesibles desde la barra lateral.

### 🎯 ¿Qué hace?

1. Escribe o pega un texto (o usa el de presentación)
2. Ajusta todos los estilos tipográficos facilmente
3. Ve el resultado exacto en tiempo real
4. Copia el HTML + CSS generado y úsalo en tu proyecto

> > Ideal para diseñadores, maquetadores y devs que quieren resultados rápidos sin pelearse con el CSS.

### 🖼️ Vista Previa

![Vista previa de Estila tu Texto](./public/vista_previa.png)

_Tema Editorial con degradado de texto, tal como se ve en el editor._

### 🛠️ Tecnologías

- **React** (con Hooks)
- **Vite** para desarrollo y build
- **CSS** con variables y layout responsive
- **Vitest + Testing Library** para tests unitarios y de integración
- **Playwright** para tests de navegador (CSS real, contraste, regresión visual y export PNG)
- **TypeScript estricto** (`strict`) en todo el código de producción (`.ts/.tsx`); tests en JS
- **Code splitting** del snippet y de React para un bundle inicial más chico
- **Netlify** para despliegue

### ✨ **Control Total de Tipografía**

- ✅ **Familia tipográfica** (select con opciones)
- ✅ **Tamaño** (number input)
- ✅ **Peso** (100-900)
- ✅ **Color** (color picker)
- ✅ **Interlineado (line-height)**
- ✅ **Espaciado entre letras (letter-spacing)**, incluido tracking negativo
- ✅ **Espacio entre palabras y sangría de primera línea**
- ✅ **Versalitas y corte de línea** (normal, balanceado, pretty)
- ✅ **Alineación del texto**
- ✅ **Temas predefinidos** (Clásico, Editorial, Consola, Impacto) en un selector, **temas propios guardados en este navegador** y restablecer estilos
- ✅ Las propiedades tipográficas esenciales, sin CSS a mano

### ⚡ **Experiencia en Tiempo Real**

- **Vista previa instantánea** de todos los cambios
- **Código generado al momento** (HTML + CSS)
- **Sin recargas, sin clicks extra**

### 📋 **Código Listo para Usar**

- Botón **"Copiar código"** con un click, o **copiar HTML y CSS por separado**
- Vista de **editor**: resaltado de sintaxis HTML/CSS y números de línea
- Formato limpio y legible
- HTML semántico con tu texto
- CSS con las propiedades exactas que elegiste

### 🔧 **Flexibilidad Total**

- **Texto editable:** usa el de presentación, escribe algo nuevo o pega otro texto
- **Presentación bilingüe:** el preview arranca con una explicación de la app en español o inglés, según el idioma de la interfaz; si lo editás, se respeta
- **Contraste verificado:** indicador WCAG en vivo (AAA / AA / insuficiente) del par texto/fondo
- **Controles agrupados:** tipografía, texto y formato, bloque, títulos y selección/degradado en bloques compactos que aprovechan el ancho de la pantalla
- **Secciones plegables:** cada bloque se abre al hacer click y arranca cerrado, para no ocupar alto cuando no lo estás usando
- **Controles consistentes:** botones, selects e inputs comparten tipografía, alto, bordes y foco en toda la app
- **Lectura cómoda:** tamaño en `rem`, ancho de línea en `ch` y `line-height` sin unidad
- **Padding ajustable:** margen interno del bloque en píxeles, igual en preview, snippet e imagen
- **Énfasis:** mayúsculas, capitalizar, subrayado, tachado y cursiva
- **Formato por tramos:** seleccioná un fragmento en el preview y aplicale negrita, cursiva, subrayado o resaltado desde la barra flotante (o con `Ctrl/Cmd+B/I/U`); también podés convertir un párrafo en cita en bloque o quitarle todo el formato
- **Compartir por URL:** el enlace lleva tu texto y tus estilos, sin backend
- **Título a tu medida:** escala del título (100-200%) sin tocar los párrafos
- **Título independiente:** fuente, peso y color propios para el título, sin cambiar los párrafos
- **Subtítulo independiente:** fuente, peso, color y tamaño propios para el subtítulo, sin tocar el resto del texto
- **Fuentes que no mienten:** selector agrupado por categoría (cargadas / del sistema / genéricas), Roboto y Open Sans self-hosteadas (sin pedidos a terceros) + aviso si una fuente del sistema no está instalada
- **Descargar .html:** archivo autónomo con tu texto y estilos, listo para abrir sin la app
- **Descargar imagen PNG:** la vista previa tal como se ve (fondo incluido) en 2x, ideal para redes
- **Vista limpia:** pantalla completa con solo tu texto estilado, sin controles, para leer o mostrar
- **Temas propios:** el nombre se sugiere solo (número + resumen del estilo actual), podés reemplazarlo y administrar los temas guardados desde el diálogo **Mis temas** (se quedan en este navegador)
- **Deshacer y rehacer:** volvé atrás o adelante con `Ctrl/Cmd+Z` y `Ctrl/Cmd+Shift+Z`, sin llenarse de pasos al arrastrar un control
- **Letra capitular:** la primera letra del primer párrafo con tamaño editorial, en el preview y en el snippet
- **Sombra de texto:** presets suave y resplandor, o una sombra personalizada con X, Y, difuminado y color
- **Contorno de texto:** borde alrededor de las letras con color y grosor ajustables
- **Opacidad y borde del bloque:** opacidad, borde con color y radio configurables
- **Animación de entrada:** aparición suave que respeta `prefers-reduced-motion` en preview y snippet
- **Tarjeta glass:** fondo translúcido con `backdrop-filter`, borde y sombra
- **Idioma de la interfaz:** español e inglés, con la elección guardada en el navegador y el `lang` del snippet sincronizado
- **Selección personalizada:** elegí el fondo y el color del texto al seleccionar, con aviso de contraste WCAG
- **Degradado de texto:** dos colores en gradiente sobre título, subtítulo y párrafos, sin tapar el fondo del bloque
- **Dos columnas:** el bloque pasa a dos columnas con los títulos ocupando todo el ancho
- **Arquitectura extensible:** diseñada para añadir nuevos estilos sin tocar lógica core

**Componentes Especializados por Tipo de Input**

Fácil de extender: ¿nuevo estilo? solo crea su input y añádelo al estado

### 🎨 **Constructor de Paletas**

- ✅ **Disco de color HSV** con selección por puntero y teclado, hex editable a mano y guías sutiles con la posición de los colores generados
- ✅ **Armonías** complementaria, split-complementaria, triádica, analógica, tétrada, monocromática y complementario monocromático (opuesto y tintas hacia el centro), con paso configurable según la armonía (5–50° en split-complementaria, 10–60° en analógica) y brillo y saturación por color
- ✅ **Presets** (Escarlata, Cobalto, Menta, Fucsia, Esmeralda, Ámbar, Amatista), **Mis paletas** en un diálogo y reset, agrupados como los controles del editor de texto
- ✅ **Paletas propias** guardadas en este navegador, con guardado junto a deshacer/rehacer, aviso antes de reemplazar y administración desde **Mis paletas**
- ✅ **Deshacer y rehacer** con `Ctrl/Cmd+Z` y `Ctrl/Cmd+Shift+Z`, con coalescencia al arrastrar
- ✅ **Compartir por URL** y **salida CSS** lista para copiar o descargar
- ✅ **Contraste WCAG** entre los colores de la paleta, con matriz de pares y avisos
- ✅ **Roles semánticos** (fondo, superficie, texto, acento y borde) exportados como variables CSS estables y aplicables al editor de texto en un clic
- ✅ **Escalas tonales 50–900** por color, con texto recomendado por contraste y variables CSS por paso
- ✅ **Fijar colores** y regenerar el resto, con paleta aleatoria filtrable por armonía y contraste mínimo; el filtro solo habilita las armonías con posiciones suficientes para todos los colores fijados, así nunca se pierde ninguno ni se rompe la armonía
- ✅ **Importar y exportar** listas de hex o variables CSS, tokens JSON, SCSS, variante oscura de roles y copia de cada color en HEX/RGB/HSL con confirmación visible
- ✅ **Vista previa aplicada** con descarga PNG, **componentes de muestra** (botón, tarjeta, alerta y código) y **comparador A/B** de paletas
- ✅ **Paleta desde una imagen** local con canvas nativo, sin dependencias ni subida de archivos
- ✅ **Secciones plegables** en la pantalla de paletas (paleta aleatoria, imagen, importar/exportar, contraste, roles, escalas, componentes y comparador), todas cerradas por defecto; el constructor principal, la vista previa y el código quedan siempre visibles

### 🚀 Instalación Local

```bash
git clone https://github.com/SebaRomeroX/estila-tu-texto.git
cd estila-tu-texto
npm install
npm run dev
```

**Scripts útiles:** `npm run lint` · `npm test` · `npm run test:coverage` · `npm run test:e2e` · `npm run build`

Los tests de navegador usan Playwright con Chromium: la primera vez ejecutá `npx playwright install chromium`.

### 🧪 Calidad

- **587 tests** unitarios y de integración con Vitest y Testing Library.
- **100% de cobertura** en la lógica pura (`src/lib/**`): estilos, contraste, snippet, formato por tramos, persistencia, compartir por URL, presets, paletas, roles semánticos, escalas tonales, generador aleatorio, intercambio de paletas, formatos de color, componentes de muestra y extracción desde imagen.
- **29 tests de navegador** con Playwright: variables CSS computadas, contraste real, dos columnas, tarjeta glass, animación con movimiento reducido, idioma, formato por tramos, cita en bloque, regresión visual, exportación PNG, secciones plegables, controles, agrupación de paletas, copiado de formatos de color, estilo de filtros de paleta aleatoria, historial de paleta, roles semánticos, escalas tonales, fijar y regenerar, filtro aleatorio restringido por fijados, matriz de contraste y descarga de la vista previa.
- **TypeScript estricto** (`strict:true`) en el código de producción, con `noUnusedLocals` y `noUnusedParameters`; el typecheck valida solo `.ts/.tsx`.
- **Build con code splitting:** React en un chunk cacheable y el snippet/resaltado en un chunk diferido.
- **CI** con formato, lint, typecheck, cobertura, build y e2e en cada push.

### 💡Lecciones Clave

**Diseño pensando en el futuro:** La arquitectura con un solo estado y componentes reutilizables hace que añadir nuevas funcionalidades sea trivial

**Balance en optimización:** A veces queremos que todo sea perfecto desde el día 1, pero la busqueda de la sobreoptimización puede entorpecer el progreso

### 🧠 ¿Qué Motivó el Proyecto?

Estaba experimentando cómo las propiedades tipográficas (fuentes, line-height, letter-spacing) afectan el impacto visual de un sitio. Además, conozco muchos desarrolladores a los que les impacienta estilar texto, así que construí una herramienta que lo hace practico y rápido.

### 🔮 Próximas Mejoras (Ideas)

Las ideas fuera de alcance (galería pública de temas, export a Tailwind, PWA/offline, modo claro/oscuro de la app, contador de palabras, `text-align: justify`, `hyphens`, selector px/rem y neón) están anotadas en `improvementPlan.txt` como **posibles features futuras, pendientes de aprobación**. No están implementadas ni comprometidas.

Migrar a Zustand si el estado se vuelve más complejo

### 👨‍💻 Autor

[Seba Romero](https://sebaromerox.github.io/portafolios/)

**Deja una estrella si te resultó útil ⭐**
