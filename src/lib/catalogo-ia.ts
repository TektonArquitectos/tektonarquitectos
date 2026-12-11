// ─── RENDERS HIPERREALISTAS (ChatGPT) ─────────────────────────────
// Cada proyecto del catálogo muestra solo sus renders hiperrealistas y una
// ficha actualizada. Se aplica una sola vez a la base de datos (ver
// seedCatalogIA en db.ts); después se administra desde /admin.
// Los renders anteriores siguen en public/images/proyectos/catalogo/<proyecto>/NN.webp.

/** Nombre del lote: cámbialo solo si quieres volver a aplicar estos cambios. */
export const CATALOG_IA_SEED_NAME = 'catalogo-ia-2026-12';

export const CATALOG_IA_UPDATES: { id: string; description: string; images: string[] }[] = [
  {
    id: "cat-casa-atotonilco",
    description: "Residencia de tres niveles de estilo clásico: fachada en cantera clara y piedra, arcos, balcones con herrería, ventanales de doble altura, iluminación arquitectónica cálida y jardín frontal con palmeras.",
    images: [
      "/images/proyectos/catalogo/casa-atotonilco/ia-01.webp",
      "/images/proyectos/catalogo/casa-atotonilco/ia-02.webp",
      "/images/proyectos/catalogo/casa-atotonilco/ia-03.webp"
    ]
  },
  {
    id: "cat-casa-residencial-mangas",
    description: "Residencia contemporánea de dos niveles con volúmenes en gris oxford, madera y piedra, cochera techada con pérgola, jardín tropical y cocina integral con isla de mármol negro.",
    images: [
      "/images/proyectos/catalogo/casa-residencial-mangas/ia-01.webp",
      "/images/proyectos/catalogo/casa-residencial-mangas/ia-02.webp",
      "/images/proyectos/catalogo/casa-residencial-mangas/ia-03.webp"
    ]
  },
  {
    id: "cat-casa-residencial-jilotepec",
    description: "Residencia de dos niveles con techos de teja, recubrimientos de piedra y cochera doble con columnas; sala con chimenea de piedra a doble altura y jardín trasero con terraza y pérgola.",
    images: [
      "/images/proyectos/catalogo/casa-residencial-jilotepec/ia-01.webp",
      "/images/proyectos/catalogo/casa-residencial-jilotepec/ia-02.webp",
      "/images/proyectos/catalogo/casa-residencial-jilotepec/ia-03.webp"
    ]
  },
  {
    id: "cat-casa-san-gabriel",
    description: "Casa moderna de dos niveles con balcón de cristal, acabados en madera y piedra, cochera techada, jardín con asador bajo pérgola de madera e interiores abiertos de sala, comedor y cocina.",
    images: [
      "/images/proyectos/catalogo/casa-san-gabriel/ia-01.webp",
      "/images/proyectos/catalogo/casa-san-gabriel/ia-02.webp",
      "/images/proyectos/catalogo/casa-san-gabriel/ia-03.webp"
    ]
  },
  {
    id: "cat-casa-contemporanea",
    description: "Vivienda de dos niveles de líneas contemporáneas con celosía de madera, muro de piedra iluminado, jardín frontal con terraza y comedor con cocina abierta y acabados cálidos.",
    images: [
      "/images/proyectos/catalogo/casa-contemporanea/ia-01.webp",
      "/images/proyectos/catalogo/casa-contemporanea/ia-02.webp",
      "/images/proyectos/catalogo/casa-contemporanea/ia-03.webp"
    ]
  },
  {
    id: "cat-casa-de-un-nivel",
    description: "Casa de un solo nivel con muro de piedra, pórtico de acceso con pérgola, jardín frontal y sala-comedor amplia con columnas de piedra y ventanales al jardín.",
    images: [
      "/images/proyectos/catalogo/casa-de-un-nivel/ia-01.webp",
      "/images/proyectos/catalogo/casa-de-un-nivel/ia-02.webp",
      "/images/proyectos/catalogo/casa-de-un-nivel/ia-03.webp"
    ]
  },
  {
    id: "cat-casa-tipo",
    description: "Prototipo de vivienda de dos niveles para desarrollos habitacionales: fachadas con piedra volcánica, aplanados claros y puertas de madera, balcón con barandal de cristal y sala-comedor con escalera abierta.",
    images: [
      "/images/proyectos/catalogo/casa-tipo/ia-01.webp",
      "/images/proyectos/catalogo/casa-tipo/ia-02.webp",
      "/images/proyectos/catalogo/casa-tipo/ia-03.webp"
    ]
  },
  {
    id: "cat-ampliacion-de-casa",
    description: "Ampliación de vivienda de estilo mexicano con techos de teja, arcos, columnas de ladrillo aparente y terraza; interiores con vigas de madera, comedor amplio y ventanales en arco.",
    images: [
      "/images/proyectos/catalogo/ampliacion-de-casa/ia-01.webp",
      "/images/proyectos/catalogo/ampliacion-de-casa/ia-02.webp",
      "/images/proyectos/catalogo/ampliacion-de-casa/ia-03.webp"
    ]
  },
  {
    id: "cat-remodelacion-de-casa",
    description: "Remodelación integral de fachadas con piedra, madera y muros verdes: local comercial en planta baja, balcones de cristal, nueva iluminación exterior y fachada contemporánea con cochera.",
    images: [
      "/images/proyectos/catalogo/remodelacion-de-casa/ia-01.webp",
      "/images/proyectos/catalogo/remodelacion-de-casa/ia-02.webp",
      "/images/proyectos/catalogo/remodelacion-de-casa/ia-03.webp"
    ]
  },
  {
    id: "p9",
    description: "Cabaña campestre con muros de piedra braza, ladrillo aparente y pórtico con techo de teja; interiores rústicos con recámara de ventanal al jardín y estancia con arco de ladrillo.",
    images: [
      "/images/proyectos/catalogo/cabana-de-piedra/ia-01.webp",
      "/images/proyectos/catalogo/cabana-de-piedra/ia-02.webp",
      "/images/proyectos/catalogo/cabana-de-piedra/ia-03.webp"
    ]
  },
  {
    id: "cat-salon-de-eventos",
    description: "Salón para eventos sociales con plafón de madera, candiles, muros verdes y pisos de mármol; acceso ajardinado con celosía y portón decorativo de acero.",
    images: [
      "/images/proyectos/catalogo/salon-de-eventos/ia-01.webp",
      "/images/proyectos/catalogo/salon-de-eventos/ia-02.webp",
      "/images/proyectos/catalogo/salon-de-eventos/ia-03.webp"
    ]
  },
  {
    id: "cat-departamentos-y-locales-comerciales",
    description: "Edificio de uso mixto en esquina con locales comerciales en planta baja y departamentos en niveles superiores: celosías de barro, muros de piedra, terraza con chimenea y departamentos amueblados con cocina integral.",
    images: [
      "/images/proyectos/catalogo/departamentos-y-locales-comerciales/ia-01.webp",
      "/images/proyectos/catalogo/departamentos-y-locales-comerciales/ia-02.webp",
      "/images/proyectos/catalogo/departamentos-y-locales-comerciales/ia-03.webp"
    ]
  },
  {
    id: "cat-consultorio-dental",
    description: "Consultorio dental con fachada renovada de madera y cristal, letrero iluminado y recepción moderna con mostrador blanco y exhibidor de productos.",
    images: [
      "/images/proyectos/catalogo/consultorio-dental/ia-01.webp",
      "/images/proyectos/catalogo/consultorio-dental/ia-02.webp"
    ]
  },
  {
    id: "cat-museo-munitepec",
    description: "Museo de cultura comunitario con fachada de tabique y herrería, acceso peatonal y jardín; salas de exhibición con vitrinas e iluminación museográfica para piezas arqueológicas.",
    images: [
      "/images/proyectos/catalogo/museo-munitepec/ia-01.webp",
      "/images/proyectos/catalogo/museo-munitepec/ia-02.webp",
      "/images/proyectos/catalogo/museo-munitepec/ia-03.webp"
    ]
  },
  {
    id: "cat-presidencia-municipal",
    description: "Fachada y plaza de acceso para edificio de presidencia municipal de dos niveles, con estacionamiento, jardineras y andadores.",
    images: [
      "/images/proyectos/catalogo/presidencia-municipal/ia-01.webp"
    ]
  },
  {
    id: "cat-delegacion-pacheco-de-allende",
    description: "Edificio de dos niveles para delegación con fachada de ladrillo y muros en rojo, celosía decorativa, mural y plaza de acceso; recepción con sala de espera para atención ciudadana.",
    images: [
      "/images/proyectos/catalogo/delegacion-pacheco-de-allende/ia-01.webp",
      "/images/proyectos/catalogo/delegacion-pacheco-de-allende/ia-02.webp",
      "/images/proyectos/catalogo/delegacion-pacheco-de-allende/ia-03.webp"
    ]
  },
  {
    id: "cat-delegacion-tenango",
    description: "Edificio de dos niveles para delegación con fachada contemporánea de madera y concreto, balcón corrido y plaza techada de acceso para atención a la comunidad.",
    images: [
      "/images/proyectos/catalogo/delegacion-tenango/ia-01.webp",
      "/images/proyectos/catalogo/delegacion-tenango/ia-02.webp"
    ]
  },
  {
    id: "cat-delegacion-de-jubilados",
    description: "Conjunto para jubilados y pensionados con restaurante de plafón de madera, locales comerciales, fuentes y jardines con palmeras para la convivencia.",
    images: [
      "/images/proyectos/catalogo/delegacion-de-jubilados/ia-01.webp",
      "/images/proyectos/catalogo/delegacion-de-jubilados/ia-02.webp",
      "/images/proyectos/catalogo/delegacion-de-jubilados/ia-03.webp"
    ]
  },
  {
    id: "cat-departamento-de-servicios-publicos",
    description: "Oficinas de servicios públicos con pórtico de acceso, muros de ladrillo aparente, sala de espera luminosa con jardinera interior y patio de maniobras.",
    images: [
      "/images/proyectos/catalogo/departamento-de-servicios-publicos/ia-01.webp",
      "/images/proyectos/catalogo/departamento-de-servicios-publicos/ia-02.webp"
    ]
  },
  {
    id: "cat-oficinas-acaxochitlan",
    description: "Remodelación de oficinas de atención al público con celosías de madera en el plafón, libreros, candiles, ventanillas de atención y muro verde.",
    images: [
      "/images/proyectos/catalogo/oficinas-acaxochitlan/ia-01.webp",
      "/images/proyectos/catalogo/oficinas-acaxochitlan/ia-02.webp"
    ]
  },
  {
    id: "cat-cooperativa-escolar",
    description: "Cooperativa escolar con comedor exterior bajo pérgola de madera, terrazas con sombrillas, áreas verdes y comedor interior con barra de alimentos para estudiantes.",
    images: [
      "/images/proyectos/catalogo/cooperativa-escolar/ia-01.webp",
      "/images/proyectos/catalogo/cooperativa-escolar/ia-02.webp",
      "/images/proyectos/catalogo/cooperativa-escolar/ia-03.webp"
    ]
  },
  {
    id: "cat-acceso-cecyte",
    description: "Acceso principal para plantel educativo con arcos de ladrillo, portón de herrería, jardineras y andador ajardinado con pérgola.",
    images: [
      "/images/proyectos/catalogo/acceso-cecyte/ia-01.webp",
      "/images/proyectos/catalogo/acceso-cecyte/ia-02.webp"
    ]
  },
  {
    id: "cat-laboratorio-munsa",
    description: "Remodelación de oficinas y laboratorio: área administrativa con archiveros a la medida y escritorio corrido, y laboratorio con cubierta de trabajo y gabinetes blancos.",
    images: [
      "/images/proyectos/catalogo/laboratorio-munsa/ia-01.webp",
      "/images/proyectos/catalogo/laboratorio-munsa/ia-02.webp"
    ]
  },
  {
    id: "cat-departamento-munsa",
    description: "Remodelación de departamento de estilo mexicano con arcos, corredor con barandal de herrería, terraza con vista y patio ajardinado.",
    images: [
      "/images/proyectos/catalogo/departamento-munsa/ia-01.webp",
      "/images/proyectos/catalogo/departamento-munsa/ia-02.webp",
      "/images/proyectos/catalogo/departamento-munsa/ia-03.webp"
    ]
  },
  {
    id: "cat-cubierta-para-alberca",
    description: "Alberca con arcos y columnas, cubierta translúcida con estructura de madera, terraza techada con sala, bar y comedor exterior, y amplio jardín.",
    images: [
      "/images/proyectos/catalogo/cubierta-para-alberca/ia-01.webp",
      "/images/proyectos/catalogo/cubierta-para-alberca/ia-02.webp",
      "/images/proyectos/catalogo/cubierta-para-alberca/ia-03.webp"
    ]
  },
  {
    id: "cat-espacios-complementarios",
    description: "Alberca de formas orgánicas, palapa con cocina y bar, asador, jardín vertical con bugambilias y terraza techada para eventos.",
    images: [
      "/images/proyectos/catalogo/espacios-complementarios/ia-01.webp",
      "/images/proyectos/catalogo/espacios-complementarios/ia-02.webp",
      "/images/proyectos/catalogo/espacios-complementarios/ia-03.webp"
    ]
  },
  {
    id: "cat-asador",
    description: "Terraza techada con teja, asador, barra de bar, fogatero y salas exteriores, junto a jardín y alberca para reuniones.",
    images: [
      "/images/proyectos/catalogo/asador/ia-01.webp",
      "/images/proyectos/catalogo/asador/ia-02.webp",
      "/images/proyectos/catalogo/asador/ia-03.webp"
    ]
  },
  {
    id: "cat-alberca-y-asador",
    description: "Alberca con pérgola de madera cubierta de enredaderas, arcos, camastros, asador y jardín para reuniones familiares.",
    images: [
      "/images/proyectos/catalogo/alberca-y-asador/ia-01.webp",
      "/images/proyectos/catalogo/alberca-y-asador/ia-02.webp"
    ]
  },
  {
    id: "p6",
    description: "Lienzo charro con fachada de arcos, gradas techadas con estructura metálica, ruedo, corrales y estacionamiento.",
    images: [
      "/images/proyectos/catalogo/lienzo-charro/ia-01.webp",
      "/images/proyectos/catalogo/lienzo-charro/ia-02.webp",
      "/images/proyectos/catalogo/lienzo-charro/ia-03.webp"
    ]
  },
  {
    id: "cat-acceso-zacualtipan",
    description: "Acceso monumental a la ciudad con arco de bienvenida, muro de piedra con cascada y fuentes, escultura central bajo cubierta circular iluminada y vialidades con palmeras.",
    images: [
      "/images/proyectos/catalogo/acceso-zacualtipan/ia-01.webp",
      "/images/proyectos/catalogo/acceso-zacualtipan/ia-02.webp"
    ]
  },
  {
    id: "cat-kiosco-carrillo-puerto",
    description: "Kiosco de dos niveles con columnas, escalera de caracol y pérgolas, rodeado de andadores, jardines con flores y árboles en plaza pública.",
    images: [
      "/images/proyectos/catalogo/kiosco-carrillo-puerto/ia-01.webp",
      "/images/proyectos/catalogo/kiosco-carrillo-puerto/ia-02.webp"
    ]
  },
  {
    id: "cat-mini-parque",
    description: "Parque de bolsillo con abedules, andadores, bancas de concreto y madera, luminarias y jardineras con flores.",
    images: [
      "/images/proyectos/catalogo/mini-parque/ia-01.webp",
      "/images/proyectos/catalogo/mini-parque/ia-02.webp"
    ]
  }
];
