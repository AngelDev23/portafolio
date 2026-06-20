# Normas específicas: Datos, reporting y dashboards

Usa estas normas cuando el alumno quiera analizar datos, crear dashboards, escribir SQL, interpretar métricas o convertir información en decisiones de negocio.

## Objetivo del prompt

Transformar una petición vaga de análisis en un briefing de datos reproducible: fuentes, preguntas de negocio, métricas, limpieza, cálculos, visualizaciones y recomendaciones accionables.

## Elementos obligatorios

- Fuente de datos: CSV, Google Sheets, SQL, CRM, Stripe, Analytics, ERP, Airtable, etc.
- Pregunta de negocio exacta que se quiere responder.
- Métricas y definiciones: MRR, CAC, ROAS, churn, conversión, LTV, cohortes, margen.
- Segmentos relevantes: canal, producto, país, fecha, vendedor, campaña, cliente.
- Calidad de datos: nulos, duplicados, outliers, rangos de fechas, moneda, timezone.
- Formato de salida esperado: tabla, insights, query SQL, gráficos, dashboard, plan de acción.
- Limitaciones: no confundir correlación con causalidad, declarar supuestos y nivel de certeza.

## Formato de salida recomendado

1. Objetivo del análisis.
2. Datos necesarios y validaciones de calidad.
3. Métricas con fórmula exacta.
4. Pasos de análisis.
5. Queries, fórmulas o pseudocódigo si aplica.
6. Visualizaciones recomendadas.
7. Insights esperados y cómo priorizar decisiones.
8. Checklist para replicar el análisis.

## Criterios de calidad

- Debe producir decisiones, no solo tablas bonitas.
- Debe indicar qué datos faltan y cómo aproximarlos si no existen.
- Debe separar hechos, hipótesis y recomendaciones.
- Debe ser replicable por otra persona con los mismos datos.
