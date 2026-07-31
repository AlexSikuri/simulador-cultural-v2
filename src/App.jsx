import React, { useState, useEffect } from "react";
import {
  Theater, PartyPopper, Music2, Sparkles, Palette, Landmark, Clapperboard,
  Users2, BookOpen, Scissors, Compass, ClipboardCheck, Sprout, Megaphone,
} from "lucide-react";

const colors = {
  paper: "#EDE6D6",
  ink: "#26201B",
  inkSoft: "#6E6153",
  cochinilla: "#9A2B32",
  cochinillaSoft: "#E3C2BE",
  ochre: "#B8842A",
  ochreSoft: "#E9D2A0",
  teal: "#3F6B5E",
  tealSoft: "#D7E3DC",
  line: "#D3C6AC",
  cardBg: "#FBF8F1",
};

const fontDisplay = "'Fraunces', Georgia, serif";
const fontBody = "'Karla', -apple-system, 'Segoe UI', sans-serif";
const fontMono = "'Space Mono', 'SF Mono', Menlo, monospace";

const ICONOS_SECTOR = {
  "Arte para la transformación": Sparkles,
  "Artes escénicas": Theater,
  "Artes visuales": Palette,
  "Artesanía y Arte Tradicional": Scissors,
  "Cine y audiovisuales": Clapperboard,
  "Danza": Users2,
  "Fiestas, festividades y festivales": PartyPopper,
  "Libro y lectura": BookOpen,
  "Música": Music2,
  "Salas y espacios culturales": Landmark,
};

const ICONOS_CRITERIO = {
  relevancia: Compass,
  calidad: ClipboardCheck,
  viabilidad: Sprout,
  impacto: Users2,
  difusion: Megaphone,
};

// Franja decorativa: greca escalonada tejida, inspirada en textiles ayacuchanos.
// Se repite como un patrón para enmarcar la app arriba y abajo.
function FranjaTextil({ flip }) {
  return (
    <svg
      viewBox="0 0 240 16"
      preserveAspectRatio="xMidYMid slice"
      style={{ width: "100%", height: "16px", display: "block", transform: flip ? "scaleY(-1)" : "none" }}
    >
      <rect width="240" height="16" fill={colors.cochinilla} />
      {Array.from({ length: 10 }).map((_, i) => (
        <path
          key={i}
          d={`M${i * 24} 16 L${i * 24 + 8} 16 L${i * 24 + 16} 8 L${i * 24 + 8} 0 L${i * 24} 0 L${i * 24 + 8} 8 Z`}
          fill={colors.ochre}
        />
      ))}
    </svg>
  );
}

const SECTORES_CULTURALES = [
  "Arte para la transformación",
  "Artes escénicas",
  "Artes visuales",
  "Artesanía y Arte Tradicional",
  "Cine y audiovisuales",
  "Danza",
  "Fiestas, festividades y festivales",
  "Libro y lectura",
  "Música",
  "Salas y espacios culturales",
];

const RUBROS = {
  "Adquisiciones": [
    "Materiales para la producción de la obra",
    "Materiales y equipamiento para exhibición y protección de la obra",
    "Servicios logísticos, de documentación y de difusión",
  ],
  "Alquileres": [
    "Equipos o servicios complementarios",
    "Espacios y talleres",
  ],
  "Honorarios": [
    "Honorarios de artistas y técnicos especializados",
    "Honorarios de gestión, producción, comunicación y documentación",
    "Honorarios de servicios administrativos y contables",
  ],
  "Trámites": [
    "Licencias y derechos",
  ],
};

const ROLES_EQUIPO = ["Comunicación y marketing", "Control y evaluación", "Desarrollo y ejecución", "Dirección y gestión", "Técnico y operario"];
const PERFILES_EQUIPO = ["Artista", "Autor o creador", "Crítico o investigador", "Curaduría", "Director artístico", "Director General", "Director musical", "Educador", "Gestor cultural", "Músico", "Productor", "Publicidad y marketing", "Técnico"];
const DIFUSION_TIPO = ["Activación", "Directa", "Fidelización", "Promociones", "Publicidad", "Relaciones públicas"];
const DIFUSION_MEDIOS = ["Directo", "Email", "Radio o emisora local", "Redes sociales", "Televisión", "Web"];

// ---- Módulo de localización: un registro por Sector Cultural ----
// disponible=true => reglas verificadas contra bases reales (Anexo 01, Plan Anual 2026)
// disponible=false => aún no se investigó el fondo específico (Cine, Libro)
const MODULOS_SECTOR = {
  "Artes escénicas": { fondo: "Producción de Artes Escénicas", montoMax: 20000, disponible: true },
  "Fiestas, festividades y festivales": { fondo: "Festivales, Festividades y Ferias", montoMax: 50000, disponible: true },
  "Música": { fondo: "Producción de Música en Vivo", montoMax: 20000, disponible: true },
  "Danza": { fondo: "Producción de Danza", montoMax: 20000, disponible: true },
  "Artes visuales": { fondo: "Producción de Artes Visuales", montoMax: 20000, disponible: true },
  "Artesanía y Arte Tradicional": { fondo: "Producción de Artesanía y Arte Tradicional", montoMax: 20000, disponible: true },
  "Salas y espacios culturales": { fondo: "Mejora y Adecuación de Equipamientos Culturales", montoMax: 40000, disponible: true, notaRubros: "Este concurso suele tener rubros de infraestructura además de los 4 genéricos — verificar bases específicas antes de un caso real." },
  "Arte para la transformación": { fondo: "Arte para la Transformación Social", montoMax: 16000, disponible: true },
  "Cine y audiovisuales": { fondo: "Fomento de la Actividad Cinematográfica y Audiovisual (DAFO)", montoMax: null, disponible: false },
  "Libro y lectura": { fondo: "Libro y Fomento de la Lectura (DGIA)", montoMax: null, disponible: false },
};

// Heurística simple: ¿la frase inicia con un verbo en infinitivo (ar/er/ir)?
function iniciaConInfinitivo(texto) {
  if (!texto) return false;
  const primera = texto.trim().split(/\s+/)[0] || "";
  return /(ar|er|ir)$/i.test(primera.replace(/[.,;:]$/, ""));
}

function contarPalabras(texto) {
  if (!texto) return 0;
  return texto.trim().split(/\s+/).filter(Boolean).length;
}

// Detecta relleno sin variedad real de palabras (ej. "festivalito festivalito festivalito")
function pareceRelleno(texto) {
  if (!texto) return false;
  const palabras = texto.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (palabras.length < 2) return false;
  const unicas = new Set(palabras).size;
  return unicas / palabras.length < 0.4;
}

// Un texto real en español, de cierta extensión, casi siempre usa palabras de conexión
// (de, la, que, para, con...). Texto aleatorio o "de relleno" tecleado sin sentido no las tiene.
const CONECTORES_ES = new Set(["de", "la", "el", "los", "las", "que", "en", "y", "a", "un", "una", "unos", "unas", "es", "se", "su", "sus", "por", "con", "para", "del", "al", "lo", "como", "más", "o", "pero", "le", "les", "ya", "son", "muy", "entre", "sin", "sobre", "también", "hasta", "donde", "cuando", "esta", "este", "esto", "estos", "estas", "no", "sí", "e", "u", "nos", "les"]);
function faltanConectoresReales(texto) {
  if (!texto) return false;
  const palabras = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().split(/\s+/).filter(Boolean);
  if (palabras.length < 8) return false; // frases muy cortas no son concluyentes
  const conConector = palabras.some((p) => CONECTORES_ES.has(p));
  return !conConector;
}

// Provincias oficiales de la región Ayacucho (11, según división política vigente).
// El detalle de distritos no se valida de forma estricta: la lista pública más
// completa disponible es del año 2000 y no incluye distritos creados después,
// así que un distrito no reconocido se marca como sugerencia, nunca bloqueante.
const PROVINCIAS_AYACUCHO = ["cangallo", "huamanga", "huanca sancos", "huanta", "la mar", "lucanas", "parinacochas", "paucar del sara sara", "sucre", "victor fajardo", "vilcas huaman"];
const quitarTildes = (t) => (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// ---- Núcleo universal: organizado según los 5 criterios oficiales de evaluación ----
function evaluarProyecto(form, totalPresupuesto) {
  const modulo = MODULOS_SECTOR[form.sectorCultural] || null;
  const nc = (t) => (t || "").toLowerCase();

  const criterios = [];

  // 1. Relevancia y pertinencia
  {
    const bloqueantes = [];
    const sugerencias = [];
    if (!form.fundamentacion) bloqueantes.push("Falta la fundamentación: el problema o necesidad real que el proyecto busca resolver.");
    else if (contarPalabras(form.fundamentacion) < 10) bloqueantes.push("La fundamentación tiene muy pocas palabras para describir un problema real — no puede ser una sola palabra o frase suelta (mínimo ~10 palabras).");
    else if (pareceRelleno(form.fundamentacion)) bloqueantes.push("La fundamentación repite las mismas palabras sin variedad real — no parece describir un problema concreto.");
    else if (faltanConectoresReales(form.fundamentacion)) bloqueantes.push("La fundamentación no parece estar escrita en español real (no tiene palabras de conexión como \"de\", \"la\", \"que\", \"para\") — revisa que sea una redacción real y no texto aleatorio.");
    if (!form.descripcion) bloqueantes.push("Falta la descripción del proyecto.");
    else if (contarPalabras(form.descripcion) < 12) bloqueantes.push("La descripción tiene muy pocas palabras para explicar de qué trata el proyecto (mínimo ~12 palabras).");
    else if (pareceRelleno(form.descripcion)) bloqueantes.push("La descripción repite las mismas palabras sin variedad real — no parece describir el proyecto.");
    else if (faltanConectoresReales(form.descripcion)) bloqueantes.push("La descripción no parece estar escrita en español real (no tiene palabras de conexión como \"de\", \"la\", \"que\", \"para\") — revisa que sea una redacción real y no texto aleatorio.");
    if (!form.sectorCultural) bloqueantes.push("Falta seleccionar el Sector Cultural — sin él no se puede verificar la alineación con la finalidad del concurso.");
    if (form.fundamentacion && !(form.distrito && form.provincia)) {
      sugerencias.push("La fundamentación debería mencionar explícitamente la problemática local o regional (provincia/distrito) para reforzar la pertinencia territorial.");
    }
    if (form.fundamentacion && form.fundamentacion.length < 80) {
      sugerencias.push("La fundamentación es muy breve — profundiza en por qué este problema es real y urgente en tu contexto.");
    }
    criterios.push({ id: "relevancia", nombre: "Relevancia y pertinencia", bloqueantes, sugerencias });
  }

  // 2. Calidad y coherencia
  {
    const bloqueantes = [];
    const sugerencias = [];
    if (!form.objetivoGeneral) bloqueantes.push("Falta el objetivo general.");
    else if (contarPalabras(form.objetivoGeneral) < 5) bloqueantes.push("El objetivo general tiene muy pocas palabras — no puede ser una sola palabra suelta (mínimo ~5 palabras).");
    else if (pareceRelleno(form.objetivoGeneral)) bloqueantes.push("El objetivo general repite las mismas palabras sin variedad real.");
    else if (faltanConectoresReales(form.objetivoGeneral)) bloqueantes.push("El objetivo general no parece estar escrito en español real — revisa que sea una redacción real y no texto aleatorio.");
    else if (!iniciaConInfinitivo(form.objetivoGeneral)) sugerencias.push('El objetivo general debería iniciar con un verbo en infinitivo (ej. "Producir", "Fortalecer", "Difundir").');
    if (form.objetivosEspecificos.every((o) => !o)) sugerencias.push("No registraste objetivos específicos medibles — ayudan a demostrar que los objetivos son claros y verificables.");

    // Título del proyecto vs. objetivo — no deben ser el mismo texto
    if (form.nombreProyecto && form.objetivoGeneral) {
      const palabrasNombre = form.nombreProyecto.toLowerCase().split(/\s+/).filter(Boolean);
      if (palabrasNombre.length > 10) {
        sugerencias.push("El título del proyecto es muy largo y parece contener el mismo texto que el objetivo — usa un título breve, propio y distinto (máximo ~8-10 palabras).");
      } else if (palabrasNombre.length >= 3) {
        const objetivoLower = nc(form.objetivoGeneral);
        const enComun = palabrasNombre.filter((p) => p.length > 3 && objetivoLower.includes(p)).length;
        if (enComun / palabrasNombre.length > 0.6) {
          sugerencias.push("El título del proyecto se parece demasiado a tu objetivo general — propone un título distinto, breve y pertinente.");
        }
      }
    }

    // Validación geográfica: la provincia debe pertenecer realmente a la región declarada (por ahora, Ayacucho)
    if (form.region && form.provincia) {
      const regionNorm = quitarTildes(form.region);
      if (regionNorm === "ayacucho") {
        if (!PROVINCIAS_AYACUCHO.includes(quitarTildes(form.provincia))) {
          bloqueantes.push(`"${form.provincia}" no es una provincia de la región Ayacucho. Las provincias válidas son: Cangallo, Huamanga, Huanca Sancos, Huanta, La Mar, Lucanas, Parinacochas, Páucar del Sara Sara, Sucre, Víctor Fajardo y Vilcas Huamán.`);
        }
      } else {
        sugerencias.push("La verificación automática de región/provincia/distrito solo está disponible para Ayacucho en esta fase piloto — revisa manualmente que coincidan entre sí.");
      }
    }

    const etapasVacias = Object.entries(form.cronograma).filter(([, v]) => !v.desc || !v.inicio || !v.fin);
    if (etapasVacias.length > 0) bloqueantes.push(`Faltan datos en ${etapasVacias.length} etapa(s) del cronograma.`);
    const DIAS_MINIMOS = { preproduccion: 7, produccion: 7, postproduccion: 5 };
    const NOMBRES_ETAPA = { preproduccion: "preproducción", produccion: "producción", postproduccion: "postproducción" };
    Object.entries(form.cronograma).forEach(([k, v]) => {
      if (v.inicio && v.fin && v.fin < v.inicio) bloqueantes.push(`La fecha de fin de "${k}" es anterior a la fecha de inicio — el cronograma no es realista.`);
      else if (v.inicio && v.fin) {
        const dias = Math.round((new Date(v.fin) - new Date(v.inicio)) / (1000 * 60 * 60 * 24)) + 1;
        if (dias < DIAS_MINIMOS[k]) {
          sugerencias.push(`La etapa de ${NOMBRES_ETAPA[k]} dura solo ${dias} día(s) — revisa si es un tiempo prudente para ejecutarla de forma realista (referencia: al menos ${DIAS_MINIMOS[k]} días).`);
        }
      }
    });

    const filasIncompletas = form.presupuesto.filter((r) => !r.rubro || !r.subrubro).length;
    if (filasIncompletas > 0) bloqueantes.push(`${filasIncompletas} línea(s) de presupuesto sin rubro y/o subrubro seleccionado.`);
    if (totalPresupuesto === 0) bloqueantes.push("El presupuesto está vacío o en S/ 0.");
    if (modulo && modulo.disponible && modulo.montoMax && totalPresupuesto > modulo.montoMax) {
      bloqueantes.push(`El monto total (S/ ${totalPresupuesto.toFixed(2)}) supera el máximo de S/ ${modulo.montoMax.toLocaleString("es-PE")} para "${modulo.fondo}".`);
    }
    if (Number(form.cantidadPublico) > 0 && form.difusionMedios.length === 0) {
      sugerencias.push("Hay público objetivo declarado pero ningún medio de difusión — revisa la coherencia lógica objetivos-público-actividades-resultados.");
    }
    criterios.push({ id: "calidad", nombre: "Calidad y coherencia", bloqueantes, sugerencias });
  }

  // 3. Viabilidad y sostenibilidad
  {
    const bloqueantes = [];
    const sugerencias = [];
    const nombresLlenos = form.equipo.filter((e) => e.nombre).length;
    if (form.equipo.length < 2 || nombresLlenos < 2) bloqueantes.push("El equipo de gestión debe tener mínimo 2 integrantes con nombre registrado.");
    const sinRolOPerfil = form.equipo.filter((e) => e.nombre && (!e.rol || !e.perfil)).length;
    if (sinRolOPerfil > 0) sugerencias.push(`${sinRolOPerfil} integrante(s) sin rol o perfil ocupacional asignado — dificulta evaluar si el equipo tiene las capacidades necesarias.`);
    if (!form.postulanteEsParteEquipo) sugerencias.push("Confirma que el postulante forma parte del equipo de gestión, tal como exigen las bases.");
    if (!form.tieneBocetos) bloqueantes.push("Falta declarar bocetos, diseños o fichas técnicas de la obra.");
    if (!form.tieneImagenes) bloqueantes.push("Falta declarar el mínimo de 2 imágenes referenciales.");
    if (form.tieneExperienciaPrevia && !form.tieneReferenciasAdjuntas) {
      bloqueantes.push("Declaraste experiencia previa pero no marcaste que adjuntaste las referencias correspondientes.");
    }
    if (!form.impactoEsperado) bloqueantes.push("Falta el impacto esperado.");
    else if (contarPalabras(form.impactoEsperado) < 10) bloqueantes.push("El impacto esperado tiene muy pocas palabras — no puede ser una sola palabra suelta (mínimo ~10 palabras).");
    else if (pareceRelleno(form.impactoEsperado)) bloqueantes.push("El impacto esperado repite las mismas palabras sin variedad real.");
    else if (faltanConectoresReales(form.impactoEsperado)) bloqueantes.push("El impacto esperado no parece estar escrito en español real — revisa que sea una redacción real y no texto aleatorio.");
    const mencionaContinuidad = nc(form.impactoEsperado).match(/sosten|continu|despu[eé]s del financiamiento|permanenc/);
    if (!mencionaContinuidad) sugerencias.push("El impacto esperado no menciona qué pasará con el proyecto después del financiamiento — agrega algo sobre su continuidad o sostenibilidad.");
    criterios.push({ id: "viabilidad", nombre: "Viabilidad y sostenibilidad", bloqueantes, sugerencias });
  }

  // 4. Impacto social y cultural
  {
    const bloqueantes = [];
    const sugerencias = [];
    if (!form.cantidadPublico || Number(form.cantidadPublico) <= 0) sugerencias.push("No indicaste una cantidad estimada de público — es el indicador que se usará para medir cambios en la población objetivo.");
    if (!form.descripcionPublico) sugerencias.push("Falta describir las características del público objetivo, clave para sustentar la apropiación comunitaria del proyecto.");
    const bonifMarcadas = [form.usaLenguasOriginarias, form.promuevePueblosIndigenas, form.paridadGenero, form.accesibilidadDiscapacidad].filter(Boolean).length;
    if (bonifMarcadas === 0) sugerencias.push("No marcaste ningún criterio de bonificación (lenguas originarias, pueblos indígenas, paridad de género, accesibilidad) — revisa si alguno aplica realmente a tu proyecto.");
    criterios.push({ id: "impacto", nombre: "Impacto social y cultural", bloqueantes, sugerencias });
  }

  // 5. Comunicación y difusión
  {
    const bloqueantes = [];
    const sugerencias = [];
    if (form.difusionTipo.length === 0) sugerencias.push("No seleccionaste ningún tipo de estrategia de difusión.");
    if (form.difusionMedios.length === 0) sugerencias.push("No seleccionaste ningún medio de difusión.");
    if (!form.difusionDescripcion) sugerencias.push("Falta describir la estrategia de difusión — ayuda a mostrar coherencia con el público objetivo.");
    if (form.difusionMedios.length > 0) {
      const mencionaDifusion = form.presupuesto.some((r) => /difus/i.test(r.descripcion || "") || /difus/i.test(r.subrubro || ""));
      if (!mencionaDifusion) sugerencias.push("Seleccionaste medios de difusión, pero ninguna línea de presupuesto respalda ese gasto.");
    }
    criterios.push({ id: "difusion", nombre: "Comunicación y difusión", bloqueantes, sugerencias });
  }

  const totalBloqueantes = criterios.reduce((n, c) => n + c.bloqueantes.length, 0);
  const totalSugerencias = criterios.reduce((n, c) => n + c.sugerencias.length, 0);

  return { modulo, criterios, totalBloqueantes, totalSugerencias };
}

const STEPS = [
  { key: "proyecto", label: "Proyecto" },
  { key: "objetivos", label: "Objetivos" },
  { key: "cronograma", label: "Cronograma" },
  { key: "equipo", label: "Equipo" },
  { key: "publico", label: "Público" },
  { key: "presupuesto", label: "Presupuesto" },
  { key: "documentos", label: "Documentos" },
  { key: "revision", label: "Revisión" },
  { key: "resultado", label: "Resultado" },
];

const emptyCronograma = () => ({
  preproduccion: { desc: "", inicio: "", fin: "" },
  produccion: { desc: "", inicio: "", fin: "" },
  postproduccion: { desc: "", inicio: "", fin: "" },
});

// ---- Capa adicional (IA): revisa coherencia semántica real del proyecto — solo sugerencias, nunca bloqueante ----
// Llama al modelo: primero intenta el backend propio (/api/analizar — usado en producción,
// con tu propia llave de Anthropic en el servidor), y si no existe (por ejemplo, en la vista
// previa del chat), usa el proxy automático disponible solo en ese entorno.
async function llamarClaude(prompt) {
  try {
    const propio = await fetch("/api/analizar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    if (propio.ok) return propio.json();
  } catch (e) {
    // sin backend propio disponible, se intenta el respaldo abajo
  }
  const directo = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  return directo.json();
}

async function analizarCoherenciaIA(form) {
  const modulo = MODULOS_SECTOR[form.sectorCultural];
  const presupuestoTexto = (form.presupuesto || [])
    .map((r) => `  • ${r.rubro || "(sin rubro)"} / ${r.subrubro || "(sin subrubro)"} — "${r.descripcion || "(sin descripción)"}" — ${r.cantidad || 0} x S/${r.costoUnitario || 0} = S/${((Number(r.cantidad) || 0) * (Number(r.costoUnitario) || 0)).toFixed(2)}`)
    .join("\n");
  const cronogramaTexto = ["preproduccion", "produccion", "postproduccion"]
    .map((k) => {
      const v = form.cronograma?.[k] || {};
      const dias = v.inicio && v.fin ? Math.round((new Date(v.fin) - new Date(v.inicio)) / 86400000) + 1 : "?";
      return `  • ${k}: "${v.desc || ""}" (${v.inicio || "?"} a ${v.fin || "?"}, ${dias} día(s))`;
    })
    .join("\n");

  const prompt = `Eres un asistente que ayuda a gestores culturales en Perú a revisar si su proyecto tiene sentido y coherencia real (no el formato, eso ya se validó aparte), antes de postular a un fondo concursable.

DATOS DEL PROYECTO:
- Nombre del proyecto: "${form.nombreProyecto}"
- Sector cultural declarado: "${form.sectorCultural}"
- Descripción: "${form.descripcion}"
- Fundamentación (problema que resuelve): "${form.fundamentacion}"
- Objetivo general: "${form.objetivoGeneral}"
- Objetivos específicos: ${(form.objetivosEspecificos || []).filter(Boolean).map((o) => `"${o}"`).join(", ") || "(ninguno)"}
- Impacto esperado: "${form.impactoEsperado}"
- Público objetivo (descripción): "${form.descripcionPublico}"
- Estrategia de difusión: "${form.difusionDescripcion}"
- Región: "${form.region}" · Provincia: "${form.provincia}" · Distrito: "${form.distrito}"

CRONOGRAMA:
${cronogramaTexto}

PRESUPUESTO (máximo permitido para este fondo: ${modulo && modulo.montoMax ? `S/ ${modulo.montoMax}` : "no verificado"}):
${presupuestoTexto || "  (sin líneas registradas)"}

Evalúa ESPECÍFICAMENTE estos puntos, en este orden de prioridad:

1. TEXTO CON SENTIDO: ¿cada campo con texto es una explicación real en español, o es una palabra suelta, texto de prueba, caracteres aleatorios o relleno sin sentido? Revisa TODOS los campos con texto.
2. FUNDAMENTACIÓN BIEN FORMULADA: ¿la fundamentación identifica con claridad un problema o necesidad real y concreta (no una idea vaga o genérica)?
3. OBJETIVO RESPONDE AL PROBLEMA: ¿el objetivo general responde directamente al problema planteado en la fundamentación, o parece no tener relación con él?
4. ACTIVIDADES LOGRAN EL OBJETIVO: ¿las actividades descritas en el cronograma son las adecuadas y suficientes para lograr el objetivo declarado?
5. PRESUPUESTO COHERENTE: ¿los rubros y montos del presupuesto corresponden a las actividades descritas? Señala si hay gastos que no respaldan ninguna actividad, actividades sin presupuesto asociado, o montos que parecen desproporcionados para lo descrito.
6. CRONOGRAMA VIABLE: más allá de la duración mínima (eso ya se validó aparte), ¿el orden y la lógica temporal de las etapas es viable? (ej. que la difusión no ocurra antes de tener el producto listo).
7. COHERENCIA CON EL SECTOR: ¿lo redactado corresponde realmente al Sector Cultural declarado? Si por ejemplo el sector es "Danza" pero el texto describe un festival de cine, señálalo.
8. COHERENCIA GEOGRÁFICA (conservador): ¿el distrito declarado pertenece razonablemente a la provincia y región declaradas? Solo señala un problema si estás realmente seguro de que NO corresponden. Si tienes duda, no digas nada.

No evalúes ortografía menor ni estilo de redacción. Sé breve, concreto y respetuoso — muchas personas que usan esto no tienen formación formal en gestión de proyectos, así que nunca uses un tono de rechazo o burla.

Responde ÚNICAMENTE con un arreglo JSON de strings en español, sin texto adicional ni marcado de código. Cada string es una sugerencia corta y accionable, indicando a qué punto de los 8 se refiere de forma implícita en la redacción. Si el proyecto tiene sentido y coherencia razonable en todos los puntos, responde con un arreglo vacío: []. Máximo 6 sugerencias, priorizadas por importancia.`;

  const data = await llamarClaude(prompt);
  const text = (data.content || []).map((b) => b.text || "").join("\n");
  const clean = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);
  if (!Array.isArray(parsed)) throw new Error("Respuesta inesperada");
  return parsed;
}

function initialForm() {
  return {
    nombreProyecto: "",
    sectorCultural: "",
    descripcion: "",
    fundamentacion: "",
    impactoEsperado: "",
    objetivoGeneral: "",
    objetivosEspecificos: [""],
    region: "Ayacucho",
    provincia: "",
    distrito: "",
    cronograma: emptyCronograma(),
    equipo: [{ nombre: "", rol: "", perfil: "", experiencia: "" }],
    postulanteEsParteEquipo: true,
    cantidadPublico: "",
    descripcionPublico: "",
    difusionTipo: [],
    difusionMedios: [],
    difusionDescripcion: "",
    presupuesto: [{ rubro: "", subrubro: "", descripcion: "", cantidad: 1, costoUnitario: 0 }],
    tieneBocetos: false,
    tieneImagenes: false,
    tieneExperienciaPrevia: false,
    tieneReferenciasAdjuntas: false,
    usaLenguasOriginarias: false,
    promuevePueblosIndigenas: false,
    paridadGenero: false,
    accesibilidadDiscapacidad: false,
  };
}

function Label({ children, required }) {
  return (
    <label className="block text-sm mb-1.5" style={{ color: colors.inkSoft, fontFamily: fontDisplay }}>
      {children}{required && <span style={{ color: colors.cochinilla }}> *</span>}
    </label>
  );
}

function TextInput(props) {
  return (
    <input
      {...props}
      className="w-full px-3 py-2 rounded-sm border text-[15px] focus:outline-none focus:ring-2"
      style={{ borderColor: colors.line, color: colors.ink, background: "#FFFDF9" }}
    />
  );
}

function TextArea(props) {
  return (
    <textarea
      {...props}
      className="w-full px-3 py-2 rounded-sm border text-[15px] focus:outline-none focus:ring-2"
      style={{ borderColor: colors.line, color: colors.ink, background: "#FFFDF9", minHeight: "88px" }}
    />
  );
}

function Select({ children, ...props }) {
  return (
    <select
      {...props}
      className="w-full px-3 py-2 rounded-sm border text-[15px] focus:outline-none focus:ring-2"
      style={{ borderColor: colors.line, color: colors.ink, background: "#FFFDF9" }}
    >
      {children}
    </select>
  );
}

function CharCount({ value, max }) {
  const n = (value || "").length;
  const over = n > max;
  return (
    <div className="text-xs mt-1 text-right" style={{ color: over ? colors.cochinilla : colors.inkSoft }}>
      {n} / {max} caracteres
    </div>
  );
}

function SectionTitle({ eyebrow, title }) {
  return (
    <div className="mb-6">
      <div className="text-xs uppercase tracking-widest mb-1" style={{ color: colors.ochre, letterSpacing: "0.14em" }}>
        {eyebrow}
      </div>
      <h2 className="text-2xl" style={{ fontFamily: fontDisplay, color: colors.ink }}>
        {title}
      </h2>
    </div>
  );
}

function Warning({ children }) {
  return (
    <div
      className="text-sm px-3 py-2 rounded-sm mb-4"
      style={{ background: colors.ochreSoft, color: "#6B4A16", border: `1px solid ${colors.ochre}` }}
    >
      {children}
    </div>
  );
}

export default function SimuladorCulturalFormulario() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm());
  const [attempted, setAttempted] = useState(false);
  const [iaSugerencias, setIaSugerencias] = useState(null);
  const [iaLoading, setIaLoading] = useState(false);
  const [iaError, setIaError] = useState(false);

  useEffect(() => {
    if (step !== 8) return;
    let cancelado = false;
    setIaLoading(true);
    setIaError(false);
    setIaSugerencias(null);
    analizarCoherenciaIA(form)
      .then((arr) => { if (!cancelado) setIaSugerencias(arr); })
      .catch(() => { if (!cancelado) setIaError(true); })
      .finally(() => { if (!cancelado) setIaLoading(false); });
    return () => { cancelado = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const updateCronograma = (etapa, field, value) => {
    setForm((f) => ({
      ...f,
      cronograma: { ...f.cronograma, [etapa]: { ...f.cronograma[etapa], [field]: value } },
    }));
  };

  const updateEquipoRow = (i, field, value) => {
    setForm((f) => {
      const equipo = [...f.equipo];
      equipo[i] = { ...equipo[i], [field]: value };
      return { ...f, equipo };
    });
  };
  const addEquipoRow = () => setForm((f) => ({ ...f, equipo: [...f.equipo, { nombre: "", rol: "", perfil: "", experiencia: "" }] }));
  const removeEquipoRow = (i) => setForm((f) => ({ ...f, equipo: f.equipo.filter((_, idx) => idx !== i) }));

  const updatePresupuestoRow = (i, field, value) => {
    setForm((f) => {
      const presupuesto = [...f.presupuesto];
      presupuesto[i] = { ...presupuesto[i], [field]: value };
      if (field === "rubro") presupuesto[i].subrubro = "";
      return { ...f, presupuesto };
    });
  };
  const addPresupuestoRow = () => setForm((f) => ({ ...f, presupuesto: [...f.presupuesto, { rubro: "", subrubro: "", descripcion: "", cantidad: 1, costoUnitario: 0 }] }));
  const removePresupuestoRow = (i) => setForm((f) => ({ ...f, presupuesto: f.presupuesto.filter((_, idx) => idx !== i) }));

  const toggleInArray = (key, value, max) => {
    setForm((f) => {
      const arr = f[key];
      if (arr.includes(value)) return { ...f, [key]: arr.filter((v) => v !== value) };
      if (arr.length >= max) return f;
      return { ...f, [key]: [...arr, value] };
    });
  };

  const totalPresupuesto = form.presupuesto.reduce((sum, r) => sum + (Number(r.cantidad) || 0) * (Number(r.costoUnitario) || 0), 0);

  function missingForStep(i) {
    const missing = [];
    if (i === 0) {
      if (!form.sectorCultural) missing.push("Elige un Sector Cultural para continuar");
      else {
        if (!form.nombreProyecto) missing.push("Nombre del proyecto");
        if (!form.descripcion) missing.push("Descripción");
        if (!form.fundamentacion) missing.push("Fundamentación");
        if (!form.impactoEsperado) missing.push("Impacto esperado");
      }
    }
    if (i === 1) {
      if (!form.objetivoGeneral) missing.push("Objetivo general");
      if (!form.region || !form.provincia || !form.distrito) missing.push("Región, provincia y distrito");
    }
    if (i === 2) {
      Object.entries(form.cronograma).forEach(([k, v]) => {
        if (!v.desc || !v.inicio || !v.fin) missing.push(`Etapa: ${k}`);
      });
    }
    if (i === 3) {
      if (form.equipo.length < 2) missing.push("Mínimo 2 integrantes en el equipo de gestión");
      if (!form.equipo.some((e) => e.nombre)) missing.push("Nombres del equipo");
    }
    if (i === 5) {
      if (form.presupuesto.some((r) => !r.rubro || !r.subrubro)) missing.push("Rubro y subrubro en cada línea de presupuesto");
      const modulo = MODULOS_SECTOR[form.sectorCultural];
      if (modulo && modulo.disponible && modulo.montoMax && totalPresupuesto > modulo.montoMax) {
        missing.push(`El monto total supera el máximo de S/ ${modulo.montoMax.toLocaleString("es-PE")} para este sector`);
      }
    }
    return missing;
  }

  const currentMissing = missingForStep(step);

  const goNext = () => {
    setAttempted(true);
    if (currentMissing.length === 0) {
      setAttempted(false);
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }
  };
  const goPrev = () => {
    setAttempted(false);
    setStep((s) => Math.max(s - 1, 0));
  };
  const goToStep = (i) => {
    if (i <= step) { setAttempted(false); setStep(i); }
  };

  return (
    <div className="min-h-full w-full" style={{ background: colors.paper, fontFamily: fontBody, backgroundImage: `radial-gradient(${colors.line}55 1px, transparent 1px)`, backgroundSize: "16px 16px" }}>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .print-area, .print-area * { visibility: visible; }
          .print-area { position: absolute; left: 0; top: 0; width: 100%; padding: 24px; }
          .print-area .no-print { display: none !important; }
        }
      `}</style>
      <FranjaTextil />
      <div className="max-w-2xl mx-auto px-5 py-8">
        {/* Header */}
        <div className="mb-7">
          <div className="text-xs uppercase mb-1.5" style={{ color: colors.cochinilla, letterSpacing: "0.16em", fontFamily: fontMono }}>
            Simulador Cultural · Piloto Ayacucho
          </div>
          <h1 className="text-3xl leading-tight" style={{ fontFamily: fontDisplay, fontWeight: 600, color: colors.ink }}>
            Simulador Cultural para la Postulación a Fondos Concursables
          </h1>
          <p className="text-sm mt-2" style={{ color: colors.inkSoft, fontStyle: "italic", fontFamily: fontDisplay }}>
            Revisa la coherencia de tu proyecto antes de enviarlo a Estímulos Económicos.
          </p>
        </div>

        {/* Indicador de pasos — urdimbre de telar: cada hilo se "teje" al completarse */}
        <div className="flex items-end gap-[3px] mb-2" style={{ height: "22px" }}>
          {STEPS.map((s, i) => {
            const state = i < step ? "done" : i === step ? "current" : "pending";
            return (
              <button
                key={s.key}
                onClick={() => goToStep(i)}
                title={s.label}
                className="flex-1 rounded-t-sm transition-all"
                style={{
                  height: state === "pending" ? "8px" : state === "current" ? "22px" : "14px",
                  background: state === "pending" ? colors.line : state === "current" ? colors.cochinilla : colors.ochre,
                  cursor: i <= step ? "pointer" : "default",
                }}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-xs mb-6" style={{ color: colors.inkSoft, fontFamily: fontMono }}>
          <span>Paso {step + 1} / {STEPS.length}</span>
          <span>{STEPS[step].label}</span>
        </div>

        {/* Card */}
        <div className="rounded-md border p-6 shadow-sm" style={{ background: colors.cardBg, borderColor: colors.line, boxShadow: "0 2px 10px rgba(38,32,27,0.06)" }}>
          {step === 0 && (
            <div>
              <SectionTitle eyebrow="Paso 1" title="Elige el Sector Cultural al que tu proyecto postula" />
              <div className="grid grid-cols-2 gap-2 mb-6">
                {SECTORES_CULTURALES.map((s) => {
                  const activo = form.sectorCultural === s;
                  const Icono = ICONOS_SECTOR[s];
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => set("sectorCultural", s)}
                      className="flex flex-col items-start gap-2 text-left px-3.5 py-3 rounded-sm border transition-all hover:shadow-sm"
                      style={{
                        borderColor: activo ? colors.cochinilla : colors.line,
                        background: activo ? colors.cochinillaSoft : "#FFFDF9",
                        borderWidth: activo ? "1.5px" : "1px",
                      }}
                    >
                      <div className="w-full flex items-center justify-between">
                        <Icono size={19} strokeWidth={1.75} style={{ color: activo ? colors.cochinilla : colors.inkSoft, flexShrink: 0 }} />
                        <span
                          className="flex-shrink-0 w-4 h-4 rounded-sm border flex items-center justify-center"
                          style={{ borderColor: activo ? colors.cochinilla : colors.inkSoft, background: activo ? colors.cochinilla : "transparent" }}
                        >
                          {activo && <span style={{ color: "#fff", fontSize: "11px", lineHeight: 1 }}>✓</span>}
                        </span>
                      </div>
                      <span className="text-sm leading-snug" style={{ color: activo ? colors.cochinilla : colors.ink, fontWeight: activo ? 600 : 400 }}>{s}</span>
                    </button>
                  );
                })}
              </div>

              {!form.sectorCultural && (
                <p className="text-sm" style={{ color: colors.inkSoft }}>
                  Elige un sector para continuar — el resto del formulario y las reglas de evaluación se ajustan automáticamente según tu elección.
                </p>
              )}

              {form.sectorCultural && (
                <div className="space-y-5 pt-5" style={{ borderTop: `1px solid ${colors.line}` }}>
                  <div>
                    <Label required>Nombre del proyecto</Label>
                    <TextInput value={form.nombreProyecto} onChange={(e) => set("nombreProyecto", e.target.value)} placeholder="Ej. Telares de la memoria" />
                    <p className="text-xs mt-1" style={{ color: colors.inkSoft }}>Usa un título breve y propio — no copies aquí el objetivo del proyecto.</p>
                  </div>
                  <div>
                    <Label required>Descripción — ¿de qué trata el proyecto?</Label>
                    <TextArea maxLength={2000} value={form.descripcion} onChange={(e) => set("descripcion", e.target.value)} />
                    <CharCount value={form.descripcion} max={2000} />
                  </div>
                  <div>
                    <Label required>Fundamentación — ¿qué problema espera resolver?</Label>
                    <TextArea maxLength={3000} value={form.fundamentacion} onChange={(e) => set("fundamentacion", e.target.value)} />
                    <CharCount value={form.fundamentacion} max={3000} />
                  </div>
                  <div>
                    <Label required>Impacto esperado</Label>
                    <TextArea maxLength={3000} value={form.impactoEsperado} onChange={(e) => set("impactoEsperado", e.target.value)} />
                    <CharCount value={form.impactoEsperado} max={3000} />
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div>
              <SectionTitle eyebrow="Sección B" title="Objetivos y lugar de desarrollo" />
              <div className="space-y-5">
                <div>
                  <Label required>Objetivo general — inicia con un verbo en infinitivo</Label>
                  <TextArea maxLength={1500} value={form.objetivoGeneral} onChange={(e) => set("objetivoGeneral", e.target.value)} placeholder="Ej. Producir una colección de tapices basados en..." />
                  <CharCount value={form.objetivoGeneral} max={1500} />
                </div>
                <div>
                  <Label>Objetivos específicos (opcional, deben ser medibles)</Label>
                  {form.objetivosEspecificos.map((o, i) => (
                    <div key={i} className="flex gap-2 mb-2">
                      <TextInput
                        value={o}
                        onChange={(e) => {
                          const arr = [...form.objetivosEspecificos];
                          arr[i] = e.target.value;
                          set("objetivosEspecificos", arr);
                        }}
                        placeholder="Ej. Capacitar a 5 tejedoras jóvenes en técnica ancestral"
                      />
                      {form.objetivosEspecificos.length > 1 && (
                        <button onClick={() => set("objetivosEspecificos", form.objetivosEspecificos.filter((_, idx) => idx !== i))}
                          className="px-2 text-sm" style={{ color: colors.cochinilla }}>Quitar</button>
                      )}
                    </div>
                  ))}
                  <button onClick={() => set("objetivosEspecificos", [...form.objetivosEspecificos, ""])}
                    className="text-sm mt-1" style={{ color: colors.teal }}>+ Añadir objetivo específico</button>
                </div>
                <div className="mb-3">
                  <Label required>Región o Departamento</Label>
                  <TextInput value={form.region} onChange={(e) => set("region", e.target.value)} placeholder="Ej. Ayacucho" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label required>Provincia</Label>
                    <TextInput value={form.provincia} onChange={(e) => set("provincia", e.target.value)} placeholder="Ej. Huamanga" />
                  </div>
                  <div>
                    <Label required>Distrito</Label>
                    <TextInput value={form.distrito} onChange={(e) => set("distrito", e.target.value)} placeholder="Ej. Ayacucho" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <SectionTitle eyebrow="Sección B" title="Cronograma de actividades" />
              <div className="space-y-6">
                {[
                  ["preproduccion", "Preproducción / Diagnóstico / Gestión"],
                  ["produccion", "Producción / Implementación / Ejecución"],
                  ["postproduccion", "Postproducción / Difusión / Evaluación"],
                ].map(([key, title]) => (
                  <div key={key} className="pb-5" style={{ borderBottom: `1px solid ${colors.line}` }}>
                    <div className="text-sm font-medium mb-2" style={{ color: colors.ink }}>{title}</div>
                    <TextArea
                      maxLength={1500}
                      value={form.cronograma[key].desc}
                      onChange={(e) => updateCronograma(key, "desc", e.target.value)}
                      placeholder="Describe la actividad de esta etapa"
                    />
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      <div>
                        <Label required>Fecha de inicio</Label>
                        <TextInput type="date" value={form.cronograma[key].inicio} onChange={(e) => updateCronograma(key, "inicio", e.target.value)} />
                      </div>
                      <div>
                        <Label required>Fecha de fin</Label>
                        <TextInput type="date" value={form.cronograma[key].fin} onChange={(e) => updateCronograma(key, "fin", e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <SectionTitle eyebrow="Sección B" title="Equipo de gestión" />
              <Warning>Las bases exigen mínimo 2 integrantes, al menos 1 de nacionalidad peruana.</Warning>
              <div className="space-y-4">
                {form.equipo.map((e, i) => (
                  <div key={i} className="p-3 rounded-sm" style={{ border: `1px solid ${colors.line}` }}>
                    <div className="grid grid-cols-2 gap-3 mb-2">
                      <div>
                        <Label required={i === 0}>Nombre completo</Label>
                        <TextInput value={e.nombre} onChange={(ev) => updateEquipoRow(i, "nombre", ev.target.value)} />
                      </div>
                      <div>
                        <Label>Rol</Label>
                        <Select value={e.rol} onChange={(ev) => updateEquipoRow(i, "rol", ev.target.value)}>
                          <option value="">Selecciona</option>
                          {ROLES_EQUIPO.map((r) => <option key={r} value={r}>{r}</option>)}
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Perfil ocupacional</Label>
                        <Select value={e.perfil} onChange={(ev) => updateEquipoRow(i, "perfil", ev.target.value)}>
                          <option value="">Selecciona</option>
                          {PERFILES_EQUIPO.map((p) => <option key={p} value={p}>{p}</option>)}
                        </Select>
                      </div>
                      <div>
                        <Label>Experiencia previa vinculada</Label>
                        <TextInput value={e.experiencia} onChange={(ev) => updateEquipoRow(i, "experiencia", ev.target.value)} />
                      </div>
                    </div>
                    {form.equipo.length > 1 && (
                      <button onClick={() => removeEquipoRow(i)} className="text-sm mt-2" style={{ color: colors.cochinilla }}>Quitar integrante</button>
                    )}
                  </div>
                ))}
                <button onClick={addEquipoRow} className="text-sm" style={{ color: colors.teal }}>+ Añadir integrante</button>
                <label className="flex items-center gap-2 text-sm mt-3" style={{ color: colors.inkSoft }}>
                  <input type="checkbox" checked={form.postulanteEsParteEquipo} onChange={(e) => set("postulanteEsParteEquipo", e.target.checked)} />
                  Soy parte del equipo de gestión
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <SectionTitle eyebrow="Sección B" title="Público objetivo y difusión" />
              <div className="space-y-5">
                <div>
                  <Label>Cantidad estimada a alcanzar</Label>
                  <TextInput type="number" min="0" value={form.cantidadPublico} onChange={(e) => set("cantidadPublico", e.target.value)} />
                </div>
                <div>
                  <Label>Características del público objetivo</Label>
                  <TextArea maxLength={1500} value={form.descripcionPublico} onChange={(e) => set("descripcionPublico", e.target.value)} />
                </div>
                <div>
                  <Label>Tipo de estrategia de difusión (máx. 3)</Label>
                  <div className="flex flex-wrap gap-2">
                    {DIFUSION_TIPO.map((t) => (
                      <button key={t} onClick={() => toggleInArray("difusionTipo", t, 3)}
                        className="px-3 py-1.5 rounded-full text-sm border"
                        style={{
                          borderColor: form.difusionTipo.includes(t) ? colors.teal : colors.line,
                          background: form.difusionTipo.includes(t) ? colors.tealSoft : "transparent",
                          color: form.difusionTipo.includes(t) ? colors.teal : colors.inkSoft,
                        }}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Medios (máx. 3)</Label>
                  <div className="flex flex-wrap gap-2">
                    {DIFUSION_MEDIOS.map((m) => (
                      <button key={m} onClick={() => toggleInArray("difusionMedios", m, 3)}
                        className="px-3 py-1.5 rounded-full text-sm border"
                        style={{
                          borderColor: form.difusionMedios.includes(m) ? colors.teal : colors.line,
                          background: form.difusionMedios.includes(m) ? colors.tealSoft : "transparent",
                          color: form.difusionMedios.includes(m) ? colors.teal : colors.inkSoft,
                        }}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>Descripción de la estrategia</Label>
                  <TextArea maxLength={1500} value={form.difusionDescripcion} onChange={(e) => set("difusionDescripcion", e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <SectionTitle eyebrow="Sección C" title="Presupuesto" />
              {(() => {
                const modulo = MODULOS_SECTOR[form.sectorCultural];
                if (!modulo) return <Warning>Selecciona primero un Sector Cultural en el paso 1 para conocer el monto máximo aplicable.</Warning>;
                if (!modulo.disponible) return <Warning>El fondo de "{form.sectorCultural}" aún no tiene reglas de presupuesto verificadas en este piloto. Completa el presupuesto con tu mejor estimado; el motor no podrá validar el monto máximo todavía.</Warning>;
                return (
                  <Warning>
                    Fondo aplicable: {modulo.fondo}. Solo se financian 4 rubros: Honorarios, Adquisiciones, Alquileres y Trámites. Monto máximo: S/ {modulo.montoMax.toLocaleString("es-PE")}.
                    {modulo.notaRubros && <> {modulo.notaRubros}</>}
                  </Warning>
                );
              })()}
              <div className="space-y-4">
                {form.presupuesto.map((r, i) => (
                  <div key={i} className="p-3 rounded-sm" style={{ border: `1px solid ${colors.line}` }}>
                    <div className="grid grid-cols-2 gap-3 mb-2">
                      <div>
                        <Label required>Rubro</Label>
                        <Select value={r.rubro} onChange={(e) => updatePresupuestoRow(i, "rubro", e.target.value)}>
                          <option value="">Selecciona</option>
                          {Object.keys(RUBROS).map((rb) => <option key={rb} value={rb}>{rb}</option>)}
                        </Select>
                      </div>
                      <div>
                        <Label required>Subrubro</Label>
                        <Select value={r.subrubro} onChange={(e) => updatePresupuestoRow(i, "subrubro", e.target.value)} disabled={!r.rubro}>
                          <option value="">{r.rubro ? "Selecciona" : "Elige un rubro primero"}</option>
                          {(RUBROS[r.rubro] || []).map((sr) => <option key={sr} value={sr}>{sr}</option>)}
                        </Select>
                      </div>
                    </div>
                    <div className="mb-2">
                      <Label>Descripción del gasto</Label>
                      <TextInput value={r.descripcion} onChange={(e) => updatePresupuestoRow(i, "descripcion", e.target.value)} />
                    </div>
                    <div className="grid grid-cols-3 gap-3 items-end">
                      <div>
                        <Label>Cantidad</Label>
                        <TextInput type="number" min="0" value={r.cantidad} onChange={(e) => updatePresupuestoRow(i, "cantidad", e.target.value)} />
                      </div>
                      <div>
                        <Label>Costo unitario (S/)</Label>
                        <TextInput type="number" min="0" value={r.costoUnitario} onChange={(e) => updatePresupuestoRow(i, "costoUnitario", e.target.value)} />
                      </div>
                      <div className="text-sm pb-2" style={{ fontFamily: fontMono, color: colors.ink }}>
                        S/ {((Number(r.cantidad) || 0) * (Number(r.costoUnitario) || 0)).toFixed(2)}
                      </div>
                    </div>
                    {form.presupuesto.length > 1 && (
                      <button onClick={() => removePresupuestoRow(i)} className="text-sm mt-2" style={{ color: colors.cochinilla }}>Quitar línea</button>
                    )}
                  </div>
                ))}
                <button onClick={addPresupuestoRow} className="text-sm" style={{ color: colors.teal }}>+ Añadir línea de gasto</button>
                {(() => {
                  const modulo = MODULOS_SECTOR[form.sectorCultural];
                  const excede = modulo && modulo.disponible && modulo.montoMax && totalPresupuesto > modulo.montoMax;
                  return (
                    <div
                      className="flex justify-between items-center mt-4 px-3 py-2.5 rounded-sm"
                      style={{ background: excede ? colors.cochinillaSoft : colors.tealSoft }}
                    >
                      <span className="text-sm" style={{ color: colors.ink }}>Total solicitado</span>
                      <span style={{ fontFamily: fontMono, color: excede ? colors.cochinilla : colors.teal, fontWeight: 600 }}>
                        S/ {totalPresupuesto.toFixed(2)} {excede && " — excede el máximo"}
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {step === 6 && (
            <div>
              <SectionTitle eyebrow="Sección D" title="Documentos y bonificaciones" />
              <div className="space-y-3 mb-6">
                {[
                  ["tieneBocetos", "Cuento con bocetos, diseños o fichas técnicas de la obra"],
                  ["tieneImagenes", "Cuento con mínimo 2 imágenes referenciales"],
                  ["tieneExperienciaPrevia", "Tengo proyectos anteriores desarrollados"],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm" style={{ color: colors.ink }}>
                    <input type="checkbox" checked={form[key]} onChange={(e) => set(key, e.target.checked)} />
                    {label}
                  </label>
                ))}
                {form.tieneExperienciaPrevia && (
                  <label className="flex items-center gap-2 text-sm pl-6" style={{ color: colors.ink }}>
                    <input type="checkbox" checked={form.tieneReferenciasAdjuntas} onChange={(e) => set("tieneReferenciasAdjuntas", e.target.checked)} />
                    Ya adjunté las referencias de esos proyectos
                  </label>
                )}
              </div>
              <div className="text-xs uppercase tracking-widest mb-2" style={{ color: colors.ochre, letterSpacing: "0.12em" }}>
                Criterios que pueden sumar puntos adicionales
              </div>
              <div className="space-y-3">
                {[
                  ["usaLenguasOriginarias", "El proyecto promueve el uso de lenguas indígenas u originarias"],
                  ["promuevePueblosIndigenas", "Involucra la participación de pueblos indígenas u originarios / afrodescendientes"],
                  ["paridadGenero", "El equipo de gestión tiene criterios de paridad de género"],
                  ["accesibilidadDiscapacidad", "El proyecto promueve la participación o accesibilidad de personas con discapacidad"],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm" style={{ color: colors.ink }}>
                    <input type="checkbox" checked={form[key]} onChange={(e) => set(key, e.target.checked)} />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 7 && (
            <div>
              <SectionTitle eyebrow="Último paso" title="Revisión final" />
              <div className="space-y-4 text-sm" style={{ color: colors.ink }}>
                <ReviewRow label="Proyecto" value={form.nombreProyecto || "—"} />
                <ReviewRow label="Sector Cultural" value={form.sectorCultural || "—"} />
                <ReviewRow label="Objetivo general" value={form.objetivoGeneral || "—"} />
                <ReviewRow label="Lugar" value={[form.distrito, form.provincia, form.region].filter(Boolean).join(", ") || "—"} />
                <ReviewRow label="Equipo de gestión" value={`${form.equipo.filter((e) => e.nombre).length} integrante(s)`} />
                <ReviewRow label="Público estimado" value={form.cantidadPublico || "—"} />
                <ReviewRow label="Presupuesto total" value={`S/ ${totalPresupuesto.toFixed(2)}`} />
              </div>
              <p className="text-sm mt-6" style={{ color: colors.inkSoft }}>
                Revisa que todo esté correcto. El siguiente paso ejecuta el motor de reglas y te muestra el reporte de coherencia.
              </p>
              <button
                onClick={() => setStep(8)}
                className="mt-5 px-5 py-3 rounded-sm text-sm transition-transform hover:-translate-y-px"
                style={{ background: colors.cochinilla, color: "#FBF8F1", fontFamily: fontDisplay, fontWeight: 600, letterSpacing: "0.01em", boxShadow: "0 3px 10px rgba(154,43,50,0.35)" }}
              >
                Comprobar coherencia y viabilidad del proyecto →
              </button>
            </div>
          )}

          {step === 8 && (() => {
            const { modulo, criterios, totalBloqueantes, totalSugerencias } = evaluarProyecto(form, totalPresupuesto);
            return (
              <div className="print-area">
                <SectionTitle eyebrow="Reporte" title="Resultado de la Evaluación de coherencia y viabilidad" />
                <div className="text-sm mb-3" style={{ color: colors.inkSoft }}>
                  {form.nombreProyecto || "Proyecto sin nombre"} · {new Date().toLocaleDateString("es-PE")}
                </div>
                <div className="mb-5 px-3 py-2.5 rounded-sm text-sm" style={{ background: colors.tealSoft, color: colors.teal }}>
                  Sector: <strong>{form.sectorCultural || "no seleccionado"}</strong>
                  {modulo && <> · Fondo aplicable: <strong>{modulo.fondo}</strong></>}
                  {modulo && !modulo.disponible && (
                    <div className="mt-1" style={{ color: "#6B4A16" }}>
                      Este fondo aún no tiene reglas de presupuesto verificadas — el reporte de abajo solo cubre coherencia general, no montos ni rubros específicos de este sector.
                    </div>
                  )}
                </div>

                <div className="mb-6 flex gap-4 text-sm">
                  <div style={{ color: colors.cochinilla }}>● {totalBloqueantes} bloqueante(s)</div>
                  <div style={{ color: colors.ochre }}>● {totalSugerencias} sugerencia(s)</div>
                </div>

                <div className="space-y-6">
                  {criterios.map((c) => {
                    const IconoCriterio = ICONOS_CRITERIO[c.id];
                    return (
                    <div key={c.id} className="pb-5" style={{ borderBottom: `1px solid ${colors.line}` }}>
                      <div className="flex items-center gap-2 text-sm font-medium mb-3" style={{ color: colors.ink, fontFamily: fontDisplay, fontSize: "17px" }}>
                        {IconoCriterio && <IconoCriterio size={17} strokeWidth={1.75} style={{ color: colors.cochinilla }} />}
                        {c.nombre}
                      </div>
                      {c.bloqueantes.length === 0 && c.sugerencias.length === 0 ? (
                        <div className="text-sm px-3 py-2.5 rounded-sm" style={{ background: colors.tealSoft, color: colors.teal }}>
                          Sin observaciones en este criterio.
                        </div>
                      ) : (
                        <ul className="space-y-2">
                          {c.bloqueantes.map((b, i) => (
                            <li key={`b-${i}`} className="text-sm px-3 py-2.5 rounded-sm font-medium" style={{ background: colors.cochinillaSoft, color: colors.cochinilla, borderLeft: `4px solid ${colors.cochinilla}` }}>
                              {b}
                            </li>
                          ))}
                          {c.sugerencias.map((s, i) => (
                            <li key={`s-${i}`} className="text-sm px-3 py-2.5 rounded-sm font-medium" style={{ background: colors.ochreSoft, color: "#6B4A16", borderLeft: `4px solid ${colors.ochre}` }}>
                              {s}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    );
                  })}
                </div>

                <div className="mt-6 pt-5" style={{ borderTop: `1px solid ${colors.line}` }}>
                  <div className="text-xs uppercase tracking-widest mb-2" style={{ color: colors.ochre, letterSpacing: "0.12em" }}>
                    Coherencia del texto (revisión con apoyo de IA)
                  </div>
                  {iaLoading && (
                    <div className="text-sm" style={{ color: colors.inkSoft }}>Analizando si el texto tiene sentido y coherencia real…</div>
                  )}
                  {!iaLoading && iaError && (
                    <div className="text-sm no-print" style={{ color: colors.inkSoft }}>
                      No se pudo completar esta revisión adicional en este momento. Las reglas anteriores siguen siendo válidas.
                    </div>
                  )}
                  {!iaLoading && !iaError && iaSugerencias && iaSugerencias.length === 0 && (
                    <div className="text-sm px-3 py-2.5 rounded-sm" style={{ background: colors.tealSoft, color: colors.teal }}>
                      No se encontraron problemas de coherencia o sentido en el texto.
                    </div>
                  )}
                  {!iaLoading && !iaError && iaSugerencias && iaSugerencias.length > 0 && (
                    <ul className="space-y-2">
                      {iaSugerencias.map((s, i) => (
                        <li key={i} className="text-sm px-3 py-2.5 rounded-sm font-medium" style={{ background: colors.ochreSoft, color: "#6B4A16", borderLeft: `4px solid ${colors.ochre}` }}>
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="text-xs mt-2" style={{ color: colors.inkSoft }}>
                    Estas sugerencias se generan con apoyo de inteligencia artificial y son orientativas — nunca bloquean tu postulación.
                  </p>
                </div>

                <div className="no-print flex gap-3 mt-6">
                  <button
                    onClick={() => setStep(0)}
                    className="px-4 py-2.5 text-sm rounded-sm"
                    style={{ color: colors.inkSoft, border: `1px solid ${colors.line}`, fontFamily: fontDisplay, fontWeight: 500 }}
                  >
                    ← Editar otro proyecto
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2.5 text-sm rounded-sm transition-transform hover:-translate-y-px"
                    style={{ background: colors.teal, color: "#FBF8F1", fontFamily: fontDisplay, fontWeight: 600, boxShadow: "0 2px 6px rgba(63,107,94,0.35)" }}
                  >
                    ⬇ Descargar Resultados
                  </button>
                </div>
              </div>
            );
          })()}

          {attempted && currentMissing.length > 0 && (
            <div className="mt-5 px-3 py-2.5 rounded-sm text-sm" style={{ background: colors.cochinillaSoft, color: colors.cochinilla, border: `1px solid ${colors.cochinilla}` }}>
              Falta completar: {currentMissing.join(" · ")}
            </div>
          )}
        </div>

        {/* Nav */}
        {step < 7 && (
          <div className="flex justify-between mt-6">
            <button
              onClick={goPrev}
              disabled={step === 0}
              className="px-4 py-2 text-sm rounded-sm"
              style={{ color: step === 0 ? colors.line : colors.inkSoft, cursor: step === 0 ? "default" : "pointer" }}
            >
              ← Anterior
            </button>
            <button
              onClick={goNext}
              className="px-5 py-2.5 text-sm rounded-sm transition-transform hover:-translate-y-px"
              style={{ background: colors.cochinilla, color: "#FBF8F1", fontFamily: fontDisplay, fontWeight: 600, letterSpacing: "0.01em", boxShadow: "0 2px 6px rgba(154,43,50,0.35)" }}
            >
              Siguiente →
            </button>
          </div>
        )}
        {step === 7 && (
          <div className="flex justify-start mt-6">
            <button
              onClick={goPrev}
              className="px-4 py-2 text-sm rounded-sm"
              style={{ color: colors.inkSoft }}
            >
              ← Anterior
            </button>
          </div>
        )}
      </div>
      <FranjaTextil flip />
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4 py-2" style={{ borderBottom: `1px solid ${colors.line}` }}>
      <span style={{ color: colors.inkSoft }}>{label}</span>
      <span className="text-right" style={{ maxWidth: "60%" }}>{value}</span>
    </div>
  );
}
