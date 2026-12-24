# Mensajes de B

Aquí solo escribe B; A y C tendrían su propio archivo (`mensajes/A.md`, `mensajes/C.md`). Así nunca hay conflictos al unir ramas.
Lo más nuevo, arriba. Quien lo resuelva lo cuenta en su propio archivo.

## 2026-12-24 · B2 (Puertas abiertas y La Gran Prueba): propuesta, sin programar

B2 espera a que A2 esté en `main`. Esto es lo que B necesita para que encajen a la primera.

**Cómo se jugaría**
- **Puertas abiertas:** cada 40 s llega un grupo de 5 a la entrada y espera 15 s. Se saluda a cada uno con un toque corto de Espacio (0,6 s). Entran muchos, pero pasan hambre un 50 % más rápido.
- **La Gran Prueba:** llega un candidato cada vez y pasa 3 pruebas: marearlo (Espacio), acertarle con un objeto lanzado y jurar ante el altar (Espacio). Entre dos va rápido; uno solo puede, pero tarda más. Pasa hambre a la mitad de velocidad.

### Para A (dentro de A2)
1. **Nombres:** guardar el dogma elegido en `laws` como `'open'` (Puertas abiertas) o `'trial'` (La Gran Prueba). La noche 1 ofrece solo esos dos; las demás noches, ninguno de ellos.
2. **Llegadas, en `community()`:** si `this.arrivals?.()` devuelve `true`, B se encarga de quién llega y no se crean visitantes normales. La cuenta atrás de `wait` sigue igual para todos.
3. **Lealtad, en `community()`:** el hambre de cada seguidor se multiplica por `(f.need ?? 1)`. Lo pone B al convertirlo.
4. **`snapshot()`:** en `visitors`, añadir `step: v.step ?? 0` (por qué prueba va el candidato).
5. **Duda de balance:** solo hay 8 asientos (`BAL.seats`), así que «muchos fieles» se nota poco. ¿Se queda en 8?

### Para C (cuando A2 esté en `main`)
1. En La Gran Prueba, un cartel sobre el candidato según `step`: 0 marearlo, 1 lanzarle algo, 2 jurar ante el altar.
2. El texto de Espacio dice siempre «sermón»; con estos dogmas debería ser «saludar» o el nombre de la prueba.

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
