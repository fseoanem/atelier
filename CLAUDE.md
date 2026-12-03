# ATELIER — Tu Stylist Personal

## Qué es este proyecto
Aplicación web personal de guardarropa y estilismo. La usuaria sube fotos de sus prendas, las cataloga, y puede pedir sugerencias de outfits con ayuda de la API de Claude.

Todo el proyecto vive en un solo archivo: `index.html` (muy grande, ~1.7MB, porque tiene imágenes embebidas en base64).

## Secciones de la app
- **Mi Closet** — galería de prendas con filtros. Se pueden subir múltiples fotos a la vez: Claude analiza cada prenda automáticamente (nombre, categoría, color, ocasión) y la usuaria solo valida o corrige los datos antes de guardar. También se pueden agregar notas personales sobre cada prenda (ej: "es oversize, queda mejor con algo ajustado abajo").
- **Crear Outfit** — se elige la ocasión (trabajo, salir de noche, etc.) y Claude sugiere combinaciones con las prendas del closet, considerando las notas de cada prenda. La usuaria puede marcar si el outfit le gusta o no, y escribir el motivo (ej: "los colores son muy apagados", "el top no va con esa falda"). Esa retroalimentación se usa para mejorar sugerencias futuras.
- **Mi Perfil** — paleta de colores personalizada e IMC.
- **Inspiración Pinterest** — sección para ver looks similares en Pinterest y usarlos como referencia para armar outfits.

## Lógica de colores importante
La usuaria tiene paletas de color definidas según lo que le queda bien **cerca de la cara**. La regla clave:
- Si se viste toda de un color que no le favorece (ej. negro), puede compensar con un accesorio del color correcto cerca de la cara (ej. aros o pañuelo rosado) para iluminar el rostro.
- Base Otoño (cálidos, opacos, bajo contraste) para el cuerpo; acentos Primavera cerca del rostro, de preferencia en accesorios.
- Las reglas completas están en el prompt de `Crear Outfit` dentro de `index.html` (buscar "Colorimetría:") y en la sección **Mi Perfil**.

## Stack técnico
- HTML + CSS + JavaScript vanilla — sin frameworks, sin build tools
- Usa la **API de Claude** (Anthropic) para sugerencias de outfits
- La API key se ingresa por un modal en la interfaz (formato `sk-ant-...`)
- Las fotos reales están en la carpeta `fotos/` (34 imágenes .jpeg)

## Convenciones
- Idioma de la interfaz: **español**
- Diseño elegante y minimalista: paleta crema/camel/terracota
- Fuentes: Cormorant Garamond (títulos) + Jost (cuerpo)
