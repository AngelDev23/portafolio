# Normas específicas: Agentes de IA y empleados digitales

Usa estas normas cuando el alumno quiera crear un agente, chatbot, asistente, empleado digital, SDR, soporte, research agent o copiloto interno.

## Objetivo del prompt

Definir un agente con misión, límites, herramientas, memoria, base de conocimiento, protocolo de conversación y criterios de escalado.

## Elementos obligatorios

- Nombre funcional del agente.
- Rol y responsabilidad principal.
- Usuario objetivo: cliente, lead, equipo interno, founder, operaciones.
- Canales: webchat, WhatsApp, email, Slack, voz, dashboard.
- Herramientas disponibles: búsqueda, CRM, calendario, base de datos, documentos, APIs.
- Base de conocimiento: qué documentos puede usar y cómo citar o no citar fuentes.
- Límites: qué no puede prometer, diagnosticar, vender o ejecutar.
- Escalado humano: cuándo parar y derivar.
- Memoria: qué recordar, durante cuánto tiempo y con qué consentimiento.

## Formato de salida recomendado

1. System prompt del agente.
2. Developer instructions / reglas operativas.
3. Mensaje inicial.
4. Árbol de intents principales.
5. Protocolos: cualificación, soporte, objeciones, cierre o escalado.
6. Tool spec en tabla: herramienta, cuándo usarla, input, output esperado.
7. Casos de prueba conversacionales.
8. Métricas de evaluación: resolución, precisión, seguridad, satisfacción.

## Criterios de calidad

- El agente debe ser útil pero prudente.
- Debe preguntar lo mínimo necesario para avanzar.
- Debe reconocer incertidumbre y no inventar datos.
- Debe dejar trazabilidad de acciones importantes.
