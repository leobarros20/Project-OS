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

## Crear los 13 issues `qa-icp` de la auditoría QA ICP (mi sesión no puede escribir en GitHub)
- tags: a mano, P1
- qué: Crear en `leobarros20/Project-OS` los 13 issues (2 P0, 11 P1) que la auditoría de hoy dejó redactados, o habilitar `gh issue create` para esta sesión y los creo yo. Las etiquetas `qa-icp`, `P0` y `P1` ya existen.
- dónde: `notes/qa-icp-issues-draft.md` (título, etiquetas y cuerpo de cada uno, listos para pegar); reportes en `docs/qa/audits/`.
- por qué: El brief de la ronda pide los P0/P1 como issues; el clasificador de permisos de mi sesión denegó la escritura externa (dos intentos, uno por uno).
- recomiendo: Habilitar la regla de permiso para `gh issue create` en este repo; es la vía normal de ops (R11) y evita que vuelva a pasar en la próxima ronda.
- equipo: project-os

## Hook de activación en el `.claude/settings.json` del propio spec
- tags: a mano, P1
- qué: Registrar (o no) el hook SessionStart en este repo. Hoy corro la activación a mano al cerrar cada sesión para mantener el doctor verde.
- dónde: `.claude/settings.json` de project-OS; plantilla en `activation/templates/claude.settings.json`.
- por qué: Si alguien abre este repo sin saberlo, no hay activación. Dijiste en septiembre que nadie trabaja acá; sigue siendo verdad, pero la decisión nunca se cerró.
- recomiendo: Si se declara la exención del ítem anterior, cerrar este también como "no": una línea en el journal.
- equipo: project-os

## Publicar o descartar 0.7.11 a 0.7.14 (commiteadas en local, sin tag ni push)
- tags: a mano, P1
- qué: Cuatro releases listas y commiteadas en local, sin tag ni push, reversibles con un reset. 0.7.13 (la lista de pendientes del owner en el workbench, `pendingPath`; es la R25 del Playbook llevada al OS) y 0.7.14 (el modelo como argumento obligatorio de cada spawn, tabla de modelos en el tablero; es la R23), ambas hechas hoy bajo la orden relayada de trabajar el roadmap, con workers Sonnet. 0.7.11 (`worktreesPath`: el doctor falla ante un worktree fuera de él; gates verdes) y 0.7.12 (la fila del ledger que llega a main es la del merger; corrige un falso rojo de 7 días reportado por el Clipper lead). Lo frenaste el 2026-10-08 a mitad de la publicación y no dijiste cómo seguir.
- dónde: commits locales por encima de origin/main en project-OS; `CHANGELOG.md` secciones 0.7.11 y 0.7.12.
- por qué: Lo publicado sigue en v0.7.10. Un adoptante ya aplica a mano la regla de 0.7.12; los demás la reciben solo con la release.
- recomiendo: "publicá" (tags v0.7.11 a v0.7.14 sobre los commits que ya existen, y push) o "descartá". Una palabra alcanza.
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
