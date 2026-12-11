/**
 * Datos de contacto y prueba social de Tekton en un solo lugar.
 *
 * Antes de publicar, confirma con Tekton todo lo marcado «POR CONFIRMAR».
 * No agregues testimonios, cifras ni premios que no se puedan comprobar.
 */

export const TELEFONO_WHATSAPP = '527711964068';
export const TELEFONO_PRINCIPAL = { visible: '771 196 4068', href: 'tel:+527711964068' };
export const TELEFONO_SECUNDARIO = { visible: '771 290 1697', href: 'tel:+527712901697' };
export const CORREO = 'tekton.arquitectos.tekton@gmail.com';
export const HORARIO = 'Lun – Vie: 9:00 – 18:00';

export const REDES = {
  instagram: 'https://www.instagram.com/tektonarquitectos',
  tiktok: 'https://www.tiktok.com/@tekton.arquitecto',
  // POR CONFIRMAR: falta la URL exacta de la página de Facebook «Tekton arquitectos».
  facebook: '',
};

const MENSAJE_WA = 'Hola Tekton, vi su página web y quiero platicar sobre mi proyecto.';

/** Enlace de WhatsApp con un mensaje inicial ya escrito. */
export function enlaceWhatsApp(mensaje: string = MENSAJE_WA) {
  return `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
}

/** Promesas de atención que ya aparecen en el sitio (diagnóstico y precotizador). */
export const GARANTIAS_CONTACTO = [
  'Diagnóstico sin costo',
  'Sin compromiso',
  'Respuesta en menos de 24 h hábiles',
  'Tus datos son privados',
];

/**
 * Cifras de la sección «Nuestra trayectoria». Son las que ya publicaba el sitio.
 * POR CONFIRMAR con Tekton: años, número de premios (y cuáles), proyectos y clientes.
 * Si alguna no se puede comprobar, bórrala de esta lista y desaparece de la página.
 */
export const CIFRAS = [
  { valor: '+8', etiqueta: 'Años de experiencia', detalle: 'Construyendo en Hidalgo' },
  { valor: '4', etiqueta: 'Premios ganados', detalle: 'Reconocimientos de la industria' },
  { valor: '+200', etiqueta: 'Proyectos realizados', detalle: 'Residencial, comercial, industrial y obra pública' },
  { valor: '+500', etiqueta: 'Clientes atendidos', detalle: 'Familias y empresas que confiaron en nosotros' },
];

export interface Testimonio {
  /** Nombre como el cliente autorice publicarlo (por ejemplo «Familia R.»). */
  nombre: string;
  /** Municipio o tipo de proyecto, sin datos que el cliente no haya autorizado. */
  proyecto: string;
  /** Texto real del cliente, sin editar su sentido. */
  texto: string;
}

/**
 * Testimonios reales con permiso del cliente. Mientras la lista esté vacía,
 * la sección de testimonios no se muestra en la página.
 */
export const TESTIMONIOS: Testimonio[] = [];
