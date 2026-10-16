---
date: 2026-10-16
topic: lo que solo Leo puede decidir o hacer en Project-OS
status: exploring
---

# Pendientes · Project-OS

Lo que el mod `pendientes` muestra en la barra lateral de Leo para este repo (Playbook R25). Un `##` por ítem, luego líneas `- clave: valor`. Claves: tags, qué, dónde, por qué, recomiendo, equipo, hecho.

Tres tipos de ítem, dichos en `tags`:
- `a mano` · algo que solo Leo puede hacer o decidir (consola, clave, compra, decisión de política).
- `equipo` · una tarea del equipo que no va a GitHub (no es código ni ticket: una cuenta que abrir, un texto que aprobar, una coordinación).
- `objetivo` · un overarching goal: el resultado que ordena varias tareas, con la fecha y la evidencia que lo da por cumplido.

Prioridad P0 a P3 en tags. El lead borra el ítem o lo marca `- hecho: <fecha>` cuando se resolvió; Leo marca "Hecho" desde el panel y el mod escribe esa línea.

## Deuda self-host-1 vencida el 2026-10-15: exención explícita o adopción en serio
- tags: a mano, P0
- qué: Decidir si el repo del spec se adopta a sí mismo (hook registrado + watchdog programado + los artefactos de día uno) o se declara exento con una fila explícita en el manifiesto. `self-host-1` venció ayer; `self-host-2` y `-3` vencen el 2026-11-15.
- dónde: `project-os-manifest.json` (filas DEBT self-host-1/2/3) y `docs/project-os-status.md`.
- por qué: Una deuda vencida pone el freshness en rojo, y el protocolo prohíbe extender un vencimiento para ponerse en verde. Desde 0.6 la pregunta "¿un repo de spec es un proyecto bajo su propio OS?" está abierta.
- recomiendo: Exención explícita (el Orchestrator la recomendó en septiembre; coincido): nadie trabaja acá por hook, la activación se envía a los adoptantes. Una fila `exempt` con el motivo y listo. Mientras no se decida, los gates de release de este repo no pueden dar verde (la suite, el doctor y el sabotaje caen en cascada por este rojo), así que bloquea también la publicación de 0.7.11 y 0.7.12.
- equipo: project-os

## Hook de activación en el `.claude/settings.json` del propio spec
- tags: a mano, P1
- qué: Registrar (o no) el hook SessionStart en este repo. Hoy corro la activación a mano al cerrar cada sesión para mantener el doctor verde.
- dónde: `.claude/settings.json` de project-OS; plantilla en `activation/templates/claude.settings.json`.
- por qué: Si alguien abre este repo sin saberlo, no hay activación. Dijiste en septiembre que nadie trabaja acá; sigue siendo verdad, pero la decisión nunca se cerró.
- recomiendo: Si se declara la exención del ítem anterior, cerrar este también como "no": una línea en el journal.
- equipo: project-os

## Publicar o descartar 0.7.11 y 0.7.12 (commiteadas en local, sin tag ni push)
- tags: a mano, P1
- qué: Dos releases listas y commiteadas en local, sin tag ni push, reversibles con un reset. 0.7.11 (`worktreesPath`: el doctor falla ante un worktree fuera de él; gates verdes) y 0.7.12 (la fila del ledger que llega a main es la del merger; corrige un falso rojo de 7 días reportado por el Clipper lead). Lo frenaste el 2026-10-08 a mitad de la publicación y no dijiste cómo seguir.
- dónde: commits locales por encima de origin/main en project-OS; `CHANGELOG.md` secciones 0.7.11 y 0.7.12.
- por qué: Lo publicado sigue en v0.7.10. Un adoptante ya aplica a mano la regla de 0.7.12; los demás la reciben solo con la release.
- recomiendo: "publicá" (tag v0.7.11 y v0.7.12 sobre los commits que ya existen, y push) o "descartá". Una palabra alcanza.
- equipo: project-os

## Candidatos relayados que esperan tu confirmación directa: 0.7.12 y 0.7.13
- tags: a mano, P2
- qué: Dos órdenes llegaron relayadas por el Orchestrator después de tu "parar y esperar", y no las tomé como tu palabra. (a) Modelo por capa (Playbook 1.24 R23): el modelo como argumento obligatorio de todo worker en BEHAVIOR 7.2 y en la skill `team`. (b) Este archivo como mecanismo genérico (Playbook 1.29 R25): que `init` cree `pendientes-leo.md` desde la plantilla.
- dónde: `paye-hq/PLAYBOOK.md` 1.24 y 1.29; este archivo es el (b) hecho a mano.
- por qué: Son cambios de spec con release y push; tu última instrucción directa en esta sesión fue detenerme.
- recomiendo: Confirmar los dos ("seguí con los dos"); ambos son generalizables y chicos.
- equipo: project-os

## Párrafo del studio sobre `openai/codex-plugin-cc` y Codex 0.154
- tags: a mano, P2
- qué: Probar vos que Codex 0.154 queda en solo lectura mientras hay un writer activo, antes de que el párrafo entre al spec (BEHAVIOR 7.8).
- dónde: `PROJECT_OS_BEHAVIOR.md` 7.8; la hipótesis está en el journal del 2026-09-08.
- por qué: Lo escribí como hipótesis; el spec no lleva afirmaciones no verificadas sobre un vendor.
- recomiendo: Una prueba de diez minutos con dos sesiones de Codex sobre el mismo repo.
- equipo: project-os

## Revisión del texto nuevo del spec por el modelo mayor (opcional)
- tags: a mano, P3
- qué: Si querés, que el modelo mayor revise 3.22 *Shape* (workbench) y 3.23 *Level per surface* (escalera de seguridad) antes de que más adoptantes los lean. Parte de 0.7.5 se escribió bajo Sonnet 5.5 por cuota.
- dónde: `PROJECT_OS.md` 3.22 y 3.23; `PROJECT_OS_BEHAVIOR.md` paso 12b.
- por qué: Lo dejé anotado en el journal del 2026-10-07 como tu decisión, no la mía.
- recomiendo: Solo si te hace ruido algo al leerlos; los adoptantes ya los usan sin reportes.
- equipo: project-os
