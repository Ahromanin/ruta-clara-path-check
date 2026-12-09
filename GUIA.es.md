# Revisar rutas antes de una migración a SharePoint o OneDrive

[Abrir el piloto gratuito](https://ruta-clara-path-check.adrianromanin.chatgpt.site) · [Descargar motor e informe de ejemplo](https://github.com/Ahromanin/ruta-clara-path-check/releases/tag/v0.1.0)

Ruta Clara hace una revisión estática de nombres y rutas. Procesa el inventario en tu navegador y permite descargar un informe HTML. No se conecta a tu tenant y no cambia archivos. Puede servir como una revisión preliminar; no certifica que una migración vaya a funcionar.

## Probá primero con datos inventados

1. Abrí el piloto y ejecutá el ejemplo incluido. No hace falta usar datos de un cliente para entender el resultado.
2. Revisá el prefijo de destino: debe representar la ubicación que estás evaluando. Una carpeta diferente puede cambiar la longitud final.
3. Leé los hallazgos por separado: bloqueo según una regla implementada, revisión manual pendiente o ninguna regla implementada activada. La última opción no equivale a compatibilidad completa.
4. Descargá el informe HTML para inspeccionarlo localmente. Al trabajar con datos reales, el informe puede contener nombres confidenciales; compartilo solo con las personas autorizadas.

El [informe sintético](sample-report.html) tiene seis rutas: cuatro con bloqueos, una a revisar y una sin regla implementada activada. **No es un caso de un cliente ni un resultado de una migración real.**

| Ejemplo inventado | Qué muestra |
| --- | --- |
| `Finance/Forecast 2026.xlsx` | No activa ninguna regla implementada en este ejemplo. |
| `Clients/CON.txt` | Nombre reservado según las reglas del motor. |
| `Operations/Project Alpha/Proposal.docx` y su variante en minúsculas | Posible colisión; no son dos archivos que debas fusionar automáticamente. |
| `Archive/notes#1.txt` | Revisión de compatibilidad del tenant; el motor no lo declara universalmente inválido. |

## Antes de tomar una decisión

El selector de carpetas no incluye la carpeta raíz seleccionada y no enumera carpetas vacías. El piloto permite hasta 10.000 rutas. El código y sus pruebas documentan las reglas exactas. No uses un resultado preliminar para borrar, renombrar o migrar datos automáticamente.

No se comprueban contenidos, tamaños, permisos, metadatos, políticas de retención, archivos ya existentes en el destino ni una importación real. También conviene evaluar el [SPMT gratuito de Microsoft](https://learn.microsoft.com/en-us/sharepointmigration/introducing-the-sharepoint-migration-tool), [Local Preflight](https://localpreflight.com/) y [Five Number](https://tools.fivenumber.com/). El procesamiento local por sí solo no diferencia esta herramienta.

## ¿Qué problema sigue sin resolver tu flujo actual?

Si preparás migraciones pequeñas, nos interesa un caso concreto: qué necesitás explicarle al cliente, cómo lo resolvés hoy y qué falta después de usar tus herramientas gratuitas. Podés [abrir un caso redactado](https://github.com/Ahromanin/ruta-clara-path-check/issues/new?template=pilot-feedback.md) usando únicamente nombres inventados, sin identidades, credenciales ni información de clientes.

La herramienta y el informe son gratuitos. El posible kit de US$19 es una hipótesis que estamos evaluando: no está disponible y no hay checkout ni preventa. Una visita, descarga o comentario no se contabiliza como venta.
