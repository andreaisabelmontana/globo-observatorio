import type { Lang } from '../i18n';

export interface IndicatorText {
  name: string;
  purpose: string;
  formula: string;
  source: string;
}

/** Proposed definitions. The office still has to confirm the sources and rules. */
export const indicatorText: Record<number, Record<Lang, IndicatorText>> = {
  1: {
    en: {
      name: 'Indicators published for the public',
      purpose: 'Indicators with a description, source and value that anyone can look up.',
      formula: 'Count of unique indicators published by the end of the period.',
      source: 'Publication inventory',
    },
    es: {
      name: 'Indicadores publicados para consulta pública',
      purpose: 'Indicadores con ficha, fuente y dato público disponibles al corte.',
      formula: 'Conteo de identificadores únicos de indicadores publicados al cierre del periodo.',
      source: 'Inventario de publicaciones',
    },
  },
  2: {
    en: {
      name: 'Open datasets available',
      purpose: 'Public information that others can reuse.',
      formula: 'Count of unique datasets published and accessible at the cutoff. New versions don’t add to the count.',
      source: 'Open data catalogue',
    },
    es: {
      name: 'Conjuntos de datos abiertos disponibles',
      purpose: 'Información pública reutilizable por terceros.',
      formula: 'Conteo de conjuntos únicos publicados y accesibles al cierre. No se suman versiones.',
      source: 'Catálogo de datos abiertos',
    },
  },
  3: {
    en: {
      name: 'Visits to the public portal',
      purpose: 'Demand for information about the city’s international work.',
      formula: 'Count of visits. Searches are counted separately, and neither equals unique people.',
      source: 'Web analytics, without automated traffic',
    },
    es: {
      name: 'Visitas y consultas al portal público',
      purpose: 'Demanda de información internacional del Distrito.',
      formula: 'Conteo de visitas y de consultas como eventos separados; no equivalen a personas únicas.',
      source: 'Analítica web con exclusión de tráfico automatizado',
    },
  },
  4: {
    en: {
      name: 'Downloads of reports, data and charts',
      purpose: 'Use of the published information.',
      formula: 'Count of downloads by type of file. One person can count more than once.',
      source: 'Download log',
    },
    es: {
      name: 'Descargas de reportes, bases de datos y visualizaciones',
      purpose: 'Aprovechamiento de la información publicada.',
      formula: 'Conteo de eventos de descarga por tipo de recurso; admite repetición por usuario.',
      source: 'Registro de eventos de descarga',
    },
  },
  5: {
    en: {
      name: 'People and organizations using the portal',
      purpose: 'How widely citizens, universities, companies and other groups use the information.',
      formula: 'Unique users who agreed to be counted. Identity is never guessed from visits.',
      source: 'Consented analytics and a voluntary survey',
    },
    es: {
      name: 'Ciudadanos, organizaciones, universidades y empresas usuarias',
      purpose: 'Apropiación social de la información de internacionalización.',
      formula:
        'Usuarios únicos identificados con mecanismo consentido y deduplicado; segmentación declarada voluntariamente. No inferir identidad a partir de visitas.',
      source: 'Analítica consentida y caracterización voluntaria',
    },
  },
  6: {
    en: {
      name: 'Participation exercises',
      purpose: 'Contact between the city and interested groups.',
      formula: 'Count of separate exercises completed in the period, with evidence and an end date.',
      source: 'Participation log',
    },
    es: {
      name: 'Ejercicios de participación, consultas o procesos colaborativos',
      purpose: 'Interacción entre el Distrito y los grupos de interés.',
      formula: 'Conteo de ejercicios distintos realizados, con evidencia y fecha de cierre en la vigencia.',
      source: 'Registro de participación y evidencias',
    },
  },
  7: {
    en: {
      name: 'Satisfaction of external users',
      purpose: 'How useful, easy and reliable people find the information.',
      formula: 'Answers of 4 or 5 out of 5 ÷ valid answers × 100.',
      source: 'Voluntary survey, shown with its sample size and dates',
    },
    es: {
      name: 'Satisfacción de usuarios externos',
      purpose: 'Percepción de utilidad, facilidad de uso y calidad de la información.',
      formula: 'Respuestas de 4 o 5 sobre 5 ÷ respuestas válidas × 100.',
      source: 'Encuesta voluntaria; mostrar muestra y periodo',
    },
  },
  8: {
    en: {
      name: 'Suggestions and comments from citizens',
      purpose: 'Ability to start dialogue and collaboration.',
      formula: 'Count of unique contributions received in the period. Replies from the city are counted separately.',
      source: 'Citizen participation log',
    },
    es: {
      name: 'Propuestas, comentarios o aportes ciudadanos',
      purpose: 'Capacidad de generar diálogo y colaboración.',
      formula:
        'Conteo de aportes recibidos y deduplicados durante la vigencia; respuestas institucionales se cuentan aparte.',
      source: 'Registro de participación ciudadana',
    },
  },
  9: {
    en: {
      name: 'Dashboards and automated reports',
      purpose: 'Ability to turn data into something useful for management.',
      formula: 'Count of separate products in use. New versions don’t add to the count.',
      source: 'Inventory of analytical products',
    },
    es: {
      name: 'Tableros analíticos y reportes automatizados',
      purpose: 'Capacidad de transformar datos en información útil para la gestión.',
      formula:
        'Conteo de productos analíticos distintos en operación; versiones y ejecuciones no se cuentan como productos nuevos.',
      source: 'Inventario de productos analíticos',
    },
  },
  10: {
    en: {
      name: 'Decisions and projects backed by the system',
      purpose: 'Documented use of evidence in decisions.',
      formula: 'Count of unique decisions that cite a report or query. It doesn’t prove the data caused the decision.',
      source: 'Decision log with evidence',
    },
    es: {
      name: 'Decisiones, proyectos o iniciativas sustentadas en GLOBO',
      purpose: 'Uso documentado de evidencia en la gestión institucional.',
      formula:
        'Conteo de decisiones o iniciativas únicas con referencia verificable a un producto o consulta de GLOBO. No implica causalidad.',
      source: 'Bitácora de decisiones con evidencia',
    },
  },
  11: {
    en: {
      name: 'Growth in opportunities found through analysis',
      purpose: 'Ability to find opportunities for cooperation.',
      formula:
        '(This period − previous period) ÷ previous period × 100. Not calculated when the previous period is zero.',
      source: 'Opportunity log',
    },
    es: {
      name: 'Incremento de oportunidades identificadas mediante analítica',
      purpose: 'Capacidad para identificar oportunidades de cooperación.',
      formula:
        '(Oportunidades de la vigencia − oportunidades de la vigencia anterior) / oportunidades de la vigencia anterior × 100. Base cero: no calculable.',
      source: 'Registro de oportunidades con origen analítico',
    },
  },
  12: {
    en: {
      name: 'New international partners identified',
      purpose: 'Growth of the city’s international network.',
      formula: 'Count of partners first identified in the period. It doesn’t mean a formal partnership exists.',
      source: 'Partner list with first-contact dates',
    },
    es: {
      name: 'Nuevos aliados internacionales identificados',
      purpose: 'Expansión de la red internacional de Bogotá.',
      formula:
        'Conteo de aliados únicos cuya primera identificación ocurrió en la vigencia. Identificado no equivale a alianza formalizada.',
      source: 'Maestro de aliados e historial de primera identificación',
    },
  },
  13: {
    en: {
      name: 'City agencies actively using the data',
      purpose: 'Adoption across the city government.',
      formula: 'Agencies with at least one query in the 90 days before the cutoff.',
      source: 'Usage log and list of agencies',
    },
    es: {
      name: 'Entidades distritales que usan activamente información y analítica',
      purpose: 'Apropiación institucional de GLOBO.',
      formula: 'Entidades con al menos una consulta en los 90 días anteriores al corte.',
      source: 'Auditoría de uso institucional y maestro de entidades',
    },
  },
  14: {
    en: {
      name: 'Growth in recorded interactions',
      purpose: 'Change in the international relationships the city manages.',
      formula: 'Yearly change in unique approved interactions. Updates to the same record don’t count as new.',
      source: 'Approved interactions',
    },
    es: {
      name: 'Incremento en interacciones registradas',
      purpose: 'Evolución de las conexiones internacionales gestionadas.',
      formula: 'Variación anual de interacciones únicas aprobadas. Actualizar un registro no cuenta como uno nuevo.',
      source: 'Interacciones aprobadas',
    },
  },
  15: {
    en: {
      name: 'Growth in agreements managed',
      purpose: 'Change in the cooperation agreements the system supports.',
      formula: 'Yearly change in unique agreements and memoranda.',
      source: 'Approved agreements and memoranda',
    },
    es: {
      name: 'Incremento en instrumentos gestionados con apoyo del sistema',
      purpose: 'Evolución de instrumentos de cooperación apoyados por GLOBO.',
      formula: 'Variación anual de convenios y memorandos únicos.',
      source: 'Convenios y memorandos aprobados',
    },
  },
  16: {
    en: {
      name: 'International cooperation resources',
      purpose: 'Economic value of the cooperation received.',
      formula: 'Sum in Colombian pesos without double counting. Money and in-kind support are shown separately.',
      source: 'Approved records with supporting documents',
    },
    es: {
      name: 'Recursos de cooperación internacional movilizados',
      purpose: 'Valor económico de la cooperación internacional movilizada.',
      formula:
        'Suma de valores en COP sin doble conteo; separar aporte financiero de valoración no monetaria. Documentar fecha, tasa de cambio, vigencia y método de valoración.',
      source: 'Registros aprobados, soportes y reglas de conversión',
    },
  },
  17: {
    en: {
      name: 'Progress on the 2024–2027 international strategy',
      purpose: 'Progress against the city’s strategic goals.',
      formula: 'Verified progress ÷ approved target × 100, per goal. An overall figure needs approved weights.',
      source: 'Official targets, evidence and weights',
    },
    es: {
      name: 'Cumplimiento de la Estrategia de Internacionalización 2024–2027',
      purpose: 'Avance frente a objetivos estratégicos de ciudad.',
      formula:
        'Avance físico validado / meta aprobada × 100 por objetivo. Un agregado requiere ponderaciones aprobadas. No inferir cumplimiento a partir del número de interacciones.',
      source: 'Matriz oficial de metas, evidencias y ponderaciones',
    },
  },
};
