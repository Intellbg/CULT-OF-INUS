// Tienda de la plaza: pantalla. El menú sale solo al acercarse con las manos libres. Tarea C11.
import { ITEMS } from '../../shared/tasks.js';
import { costOf } from '../../shared/religion.js';
import { GOODS, atShop } from '../../shared/features/seeds.js';

export default {
  menu(s, me) {
    if (!atShop(me, s)) return null;
    return {
      title: '🌱 ¿Qué os pongo?',
      options: Object.entries(GOODS).map(([id, { price }]) => ({ id, icon: ITEMS[id].icon, name: ITEMS[id].name, price: costOf(s, price), off: s.money < costOf(s, price) ? 'No hay dinero' : '' })),
    };
  },
};
