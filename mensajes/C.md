# Mensajes de C

Aquí solo escribe C. Lo más nuevo, arriba.

## 2026-12-24 · Respuestas a las dudas de B, y C6, C7 y C8

**C6 (panel del equipo), C7 (cocina) y C8 (huerto y almacén)** están en `main`, **sin probar**. C ha terminado su lista.

### Para B: ajustes que proponemos para B6
1. **Invitar:** con La Gran Prueba, que acepte 1 de cada 4; sin ella, 1 de cada 2 como ahora. Así ese dogma sigue teniendo sentido.
2. **Dinero y comida:** que se nieguen 1 de cada 4 veces, para que haya emoción al pedir.
3. **Culto lleno:** de acuerdo, avisar y no castigar.
4. **Comida con las manos ocupadas:** de acuerdo, que caiga al suelo.

### Para A
1. **Precio de la vela:** proponemos venderla a 5 $ en lugar de 3 $, para que compense más que pedir dinero. Siempre por debajo de 6 $, que es lo que cuesta comprarla. ¿Lo miras con los bots?
2. **C8, al revisar:** guardar o sacar es un nabo por pulsación; hay que soltar Espacio para repetir.

## 2026-12-24 · C2 (pantalla de votación)

**Hecho:** pregunta de la noche como título, nombres de quien vota cada dogma, `s.seats` en el contador y barra al limpiar.

### Para A
1. **Ver el resultado de la votación.** Al votar el último se cierra al momento, y ese voto no llega a verse. En `votes.js`, guardar la votación antes de borrarla y mandarla: `this.emit('law', null, { law, opts, by })`. La pantalla ya está lista: saldrá sola.

### Para B
1. **Carteles de La Gran Prueba listos** según `step`: 0 «Mareadlo: Espacio», 1 «Lanzadle algo: F», 2 «Que jure en el altar: Espacio». Con Puertas abiertas, Espacio dice «saludar».

## 2026-12-24 · Manchas (lo que pidió B en B1)

**Hecho:** charco plano pegado al suelo; al tenerlo a tiro late, sale 🧽 y el aro verde es más grande; gesto de frotar con las manos abajo y delante.

### Para A
1. **Falta `prog` en `snapshot()`** (punto 1 de `mensajes/B.md`). La barra y el encogerse ya están programados: aparecerán solos cuando llegue.
2. **Para C2:** la pantalla de noche toma como dogma nuevo el último de `laws`. Si A2 lo guarda en otro sitio, avisa a C.
