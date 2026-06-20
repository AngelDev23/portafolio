# Normas específicas: Automatizaciones con IA

Usa estas normas cuando el alumno quiera crear workflows, automatizaciones, integraciones, backoffice, ventas, soporte o procesos internos.

## Objetivo del prompt

Convertir una idea de automatización en un blueprint operativo que pueda implementarse con herramientas como Make, n8n, Zapier, Airtable, Notion, Google Sheets, CRM, Gmail, WhatsApp, Slack, Supabase o APIs.

## Elementos que debe pedir o inferir

- Evento disparador: qué inicia el flujo.
- Fuente de datos: formulario, email, CRM, hoja, webhook, base de datos, scraping autorizado, etc.
- Sistemas implicados: herramientas actuales y destino final.
- Reglas de negocio: condiciones, filtros, validaciones, prioridades.
- Intervención humana: aprobaciones, revisión, excepciones.
- Frecuencia y volumen: diario, semanal, en tiempo real, número de registros.
- Riesgos: duplicados, datos sensibles, permisos, fallos de API, límites de rate.

## Formato de salida recomendado

1. Resumen del workflow.
2. Diagrama textual paso a paso.
3. Tabla de módulos/nodos: trigger, acción, input, output, herramienta sugerida.
4. Lógica condicional y casos borde.
5. Prompts internos para nodos de IA.
6. Esquema de datos mínimo.
7. Plan de implementación por fases.
8. Checklist de QA antes de ponerlo en producción.

## Criterios de calidad

- Debe reducir trabajo manual medible.
- Debe contemplar logs, reintentos y alertas.
- Debe separar MVP de versión avanzada.
- Debe evitar automatizar decisiones críticas sin revisión humana.
