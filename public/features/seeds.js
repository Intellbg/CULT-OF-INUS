// Tienda de la plaza: pantalla. El menú sale solo al acercarse con las manos libres. Tarea C11.
import { PLANTS } from '../../shared/tasks.js';
import { costOf } from '../../shared/religion.js';
import { GOODS, atShop } from '../../shared/features/seeds.js';

export default {
  menu(s, me) {
    if (!atShop(me, s)) return null;
    return {
      title: '🌱 ¿Qué semilla os pongo?',
      options: Object.entries(GOODS).map(([id, { price }]) => {
        const { name, icon, grow, power } = PLANTS[id], cost = costOf(s, price);
        return { id, icon, name: name[0].toUpperCase() + name.slice(1), text: `Se queda para siempre · ${grow} s · Sopa ${power.icon} ${power.text}`, price: cost, off: s.money < cost ? 'No hay dinero' : '' };
      }),
    };
  },
};
