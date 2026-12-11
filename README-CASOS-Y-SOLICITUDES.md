# Casos y solicitudes: guía para el equipo de Tekton

Esta guía explica cómo publicar un caso y cómo atender a un prospecto desde `/admin`, sin ayuda de un desarrollador.

## 1. Publicar el siguiente caso

1. Entra a `/admin` y abre la pestaña **Proyectos**. Pulsa **Nuevo**.
2. Llena los datos básicos: título público, descripción, ubicación autorizada (municipio, nunca el domicilio exacto), superficie, año y categoría.
3. Elige el **estado**:
   - **Borrador** o **En revisión** si aún no se publica.
   - **Publicado** para que aparezca en la web.
   - **Retirado** para quitarlo de inmediato.
4. Marca los **perfiles de cliente**: a quién le sirve el caso. Puedes marcar varios.
5. Marca **qué hizo Tekton**: diseño, ingeniería, supervisión, construcción o colaboración.
6. Llena las secciones que tengas comprobadas: **El encargo**, **La intervención**, **El resultado** y **Participantes**. Las que dejes vacías no se muestran.
7. Sube las imágenes y elige **qué es cada una**: fotografía de obra, fotografía de entrega, render, visualización generada con IA, plano o documento. Esa etiqueta se ve en la web.
8. Si es uno de los mejores casos, marca **Caso destacado**. En `/proyectos` se muestran hasta tres.
9. Guarda. La ficha queda en `/proyectos/<nombre-del-caso>`: el enlace aparece en la tarjeta del proyecto. El índice y el sitemap se actualizan solos.

Reglas que conviene respetar:

- No publiques cifras, testimonios ni nombres de clientes sin autorización.
- Una cifra de resultado debe llevar unidad, periodo y referencia, y decir si es **estimada** o **medida**.
- La URL de un caso no cambia aunque cambies el título, así los enlaces compartidos siguen funcionando.

## 2. Atender al siguiente prospecto

Las solicitudes del contacto rápido (fichas y página de contacto) y del precotizador llegan a la pestaña **Solicitudes**. Una solicitud solo se confirma al visitante cuando ya quedó guardada.

1. Revisa los avisos de arriba:
   - **Pendientes de asignar**: elige un responsable.
   - **Sin siguiente paso o vencidas**: hay que corregirlas.
2. Abre la solicitud. Verás:
   - el caso que vio la persona y su necesidad;
   - sus respuestas al precotizador;
   - la página de entrada, el primer origen y la última interacción (campaña o aliado).
3. Contacta a la persona y registra lo que pasó en **Registrar actividad**: llamada, mensaje, cita, visita o nota.
4. Actualiza el **estado**. El flujo es: Consulta recibida → Contacto establecido → Calificación → Diagnóstico → Viabilidad interna → Propuesta presentada → Decisión → Contratación → Entrega y posventa.
5. Define siempre el **siguiente paso** y su **fecha de vencimiento**.
6. Si se pausa, se pierde o se descarta, escribe el motivo y, si aplica, una posible fecha de reactivación.
7. Registra por separado el **importe contratado** y el **importe cobrado**. También registra como actividad el contrato firmado, el anticipo recibido y el arranque autorizado.

Cada cambio de estado, responsable o importe queda en el historial con el correo de quien lo hizo.

### Asignación automática

Usa el botón **Asignación** para elegir quién atiende cada perfil (familias, comercios, industria, instituciones o inversionistas). Si no hay regla, la solicitud queda en «Pendientes de asignar».

### Aliados (por ejemplo, Bacru)

Comparte con cada aliado un enlace con su referencia, por ejemplo `https://tektonarquitectos.com.mx/?ref=bacru`. La solicitud guardará ese aliado aunque la persona navegue por varias páginas antes de escribir.

## 3. Eventos de analítica (GA4)

Ningún evento incluye nombres, teléfonos, correos, textos libres ni presupuestos.

| Evento | Cuándo se registra | Qué lo confirma |
|---|---|---|
| `project_view` | Se abre una ficha publicada | La ficha cargó en el navegador |
| `project_card_click` | Clic en una tarjeta del índice | Clic del visitante |
| `project_filter` | Se cambia un filtro del índice | Clic del visitante |
| `evidence_open` | Se amplía una imagen de la ficha | Clic del visitante (incluye el tipo de imagen) |
| `project_cta_click` / `whatsapp_click` | Clic en WhatsApp, llamada o consulta | Solo es intención: no confirma contacto |
| `form_start` | Primera escritura en un formulario | Interacción del visitante |
| `form_submit_success` | El servidor confirmó que guardó la solicitud | Respuesta correcta de `/api/leads` |
| `project_share` | Se compartió un caso | El visitante completó el menú de compartir |

Los hechos comerciales (calificada, cita, propuesta, contrato, cobro) se registran en la pestaña **Solicitudes**, no en la analítica.

## 4. Cambios técnicos (para quien mantenga el sitio)

- **Migración automática** (`migrarV2` en `src/lib/db.ts`): solo agrega columnas y tablas, nunca borra datos.
  - Columnas nuevas en `projects`: `slug`, `status`, `profiles`, `scope`, `phase`, `need`, `decision`, `result`, `partners` e `image_kinds`.
  - Tablas nuevas: `leads`, `lead_events` y `settings`.
- **Taxonomía compartida**: `src/lib/taxonomia.ts` define perfiles, tipos, alcances, estados y tipos de imagen.
- **Duplicados**: `/api/leads` no crea dos solicitudes por el mismo envío, gracias al `submission_id` (columna única).
