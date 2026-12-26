# Insumos: originales de los personajes

El juego no usa esta carpeta: lo que carga está en `public/assets/characters/`. Aquí están los originales y con qué se hicieron.
- **Ver los modelos:** doble clic en `visor.html`.
- **Rehacerlos:** `node insumos/taller/personajes.mjs <carpeta del juego> <carpeta insumos>`, y copiar los .glb a `public/assets/characters/` con sus nombres cortos.

Una carpeta por personaje. En cada una guarda:
- la imagen recortada y las vistas de frente, lado y espalda
- `original.glb`, tal como sale de la herramienta, pese lo que pese
- `licencia.txt`: qué herramienta y qué plan has usado, y si permite uso comercial

Los accesorios (bastón, caldero, cetro, farol) van en `accesorios`.

## Cómo pedir el modelo
- Un solo personaje, sin accesorio, sin humo y sin suelo. De pie, mirando al frente y con los brazos algo separados.
- Unos 10.000 triángulos y una textura de 1024 px.
- Esqueleto y dos animaciones: `idle` (quieto) y `walk` (andar). En Mixamo, marca «In Place» al andar.
- Opcionales: `carry` (llevar algo sobre la cabeza) y `work` (trabajar).
- Si no consigues el esqueleto, guárdalo igual: el juego lo moverá a saltitos.

Empieza por `jugador-rojo`: su `recorte.png` aún tiene el bastón y el humo, que hay que quitar.
