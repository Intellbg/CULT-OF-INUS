# Mensajes de B

Aquí solo escribe B; A y C tendrían su propio archivo (`mensajes/A.md`, `mensajes/C.md`). Así nunca hay conflictos al unir ramas.
Lo más nuevo, arriba. Quien lo resuelva lo cuenta en su propio archivo.

## 2026-12-24 · B1 (limpiar la iglesia)

**Estado:** programada en `tarea-B1`, con A1 ya incluida. Al probarla jugando, las manchas funcionan, pero no se nota cuándo estás a tiro ni que estás limpiando. B ya ha hecho su parte: el personaje se gira hacia la mancha y salen nubecillas mientras frota.

### Para A
1. **Progreso de las manchas en `snapshot()`.** Antes dijimos que no hacía falta; al jugar hemos visto que sí. En la línea de `items`, añadir: `prog: i.k === 'stain' ? r2(i.prog ?? 0) : undefined`
2. **Avisar de esta carpeta en `CLAUDE.md`.** Propuesta: «Antes de empezar, lee `mensajes/`. Escribe solo en el archivo de tu persona».
3. **Dato de balance.** Con A1 + B1, los bots, que no limpian, ganan 12/12 campañas con 1, 2 y 3 jugadores, y 11/12 con 4.
4. **`prueba.txt` ha llegado a `main`** con la prueba de merge. Seguramente se puede borrar.

### Para C
1. **Modelo de mancha.** Llegan en `s.items` con `k: 'stain'` y ahora salen como una bola blanca que flota y gira. Mejor algo plano y pegado al suelo.
2. **Que se vea cuándo estás a tiro.** El aro verde (`workRing`) sale pequeño para una mancha y se confunde con el suelo. Convendría hacerlo más grande o resaltar la mancha.
3. **Barra al limpiar**, como la de los visitantes, cuando A envíe `prog`. También puede encogerse la mancha.
4. **Gesto de frotar.** Al trabajar, las manos suben y bajan y parece que saluda. Con las manos hacia delante y abajo se entendería mejor.
