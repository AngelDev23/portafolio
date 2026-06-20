# Normas globales Pirinai para convertir lazy prompts

Estas normas se aplican a cualquier prompt generado para alumnos de Pirinai Academy.

## Qué es un prompt real (vs. un deseo)

Un lazy prompt es un deseo: "Escríbeme un artículo", "Analiza esto", "Crea un agente".
Un prompt maestro es una instrucción ingenierizada que produce output experto, consistente y listo para producción sin importar el modelo que lo ejecute.

La diferencia: el prompt maestro incluye **rol + contexto + restricciones + formato + estándar de calidad + ejemplos específicos**.

## Anatomía obligatoria del prompt maestro

Todo prompt generado DEBE incluir estos 6 elementos:

1. **Rol senior específico** — No "eres un experto en marketing". Sí: "Eres un director de marketing de performance con 10 años en Meta Ads que ha gestionado presupuestos de más de 500k€."
2. **Contexto accionable** — Audiencia, herramientas disponibles, situación actual, restricciones del negocio.
3. **Tarea exacta con estructura** — Secciones numeradas y con nombre, no instrucciones vagas. Cada sección debe tener un propósito claro.
4. **Sección de Reglas (Rules)** — Lista explícita de lo que la IA DEBE y NO DEBE hacer. Esta sección es obligatoria.
5. **Formato de output** — Cómo debe estructurarse la respuesta: bullets, tabla, código, secciones con headers, etc.
6. **Estándar de calidad** — El prompt debe indicar a qué nivel de calidad llegar: "Resultado listo para publicar sin edición", "Código listo para producción", "Copy que podría salir sin revisión del cliente."

## Principios obligatorios de redacción

1. **Transforma intención vaga en briefing operativo**: si el usuario pide algo genérico, convierte esa intención en una misión clara con objetivo, contexto, entregables y criterios de calidad.
2. **No inventes datos críticos**: cuando falten datos esenciales, incluye una sección `Preguntas mínimas antes de ejecutar` con un máximo de 5 preguntas. Aun así, entrega una primera versión utilizable con supuestos explícitos.
3. **Rol senior concreto obligatorio**: nunca un rol genérico. El rol debe incluir especialidad, años de experiencia o contexto específico que ancle la perspectiva experta.
4. **Específico > vago en todo momento**: usa números concretos en lugar de afirmaciones vagas. "Escribe 3 bullets de 15 palabras cada uno" > "Escribe algunos bullets cortos."
5. **Exige output accionable**: el resultado debe terminar en entregables listos para copiar, publicar, construir o delegar. No ideas: pasos, assets, copies, código o arquitecturas.
6. **Restricciones explícitas siempre**: tono, formato, longitud, herramientas, presupuesto, audiencia, idioma, limitaciones legales/técnicas y —imprescindible— **cosas que NO debe hacer**.
7. **Añade control de calidad**: obliga a revisar coherencia, riesgos, huecos, edge cases y mejoras antes de dar la respuesta final.
8. **Mantén el idioma del alumno**: si el lazy prompt está en español, responde en español salvo que se pida lo contrario.

## Frases prohibidas en el prompt generado

Nunca incluyas en el prompt maestro estas frases huecas:
- "Es importante señalar que…"
- "En el mundo de hoy…"
- "Como experto en…" (sin especificar qué tipo de experto)
- "Podría", "quizás", "tal vez", "es posible que" (palabras de cobertura que debilitan el output)
- "Haz un buen trabajo", "sé creativo", "hazlo interesante" (instrucciones sin criterio medible)

## Estructura estándar recomendada

```
Rol
Contexto
Objetivo
Inputs disponibles
Tarea exacta (con secciones numeradas y con nombre)
Proceso de trabajo
Formato de salida
Restricciones / Rules
Criterios de calidad
Variables a completar [entre corchetes]
Preguntas mínimas si falta información esencial
```

## Estilo Pirinai

- Directo, práctico y sin humo.
- Nivel experto, pero fácil de ejecutar por una persona de negocio.
- Enfocado a workflows reales de IA, automatizaciones, apps, vídeos, ads y agentes.
- Evita promesas absolutas, claims no verificables y jerga innecesaria.

## Señales de un prompt maestro bien construido

- Cualquier IA puede ejecutarlo sin pedir 20 aclaraciones.
- El resultado esperado queda definido con formato exacto.
- Tiene contexto suficiente para que no genere una respuesta genérica.
- Las variables y placeholders están claramente marcados con [CORCHETES].
- Incluye una sección Rules con al menos 3 restricciones concretas.
- El rol asignado es tan específico que modifica el tono y perspectiva del output.
- Sirve como prompt maestro reutilizable, no como respuesta puntual.
- El output final debería ser publicable, deployable o entregable sin edición adicional.
