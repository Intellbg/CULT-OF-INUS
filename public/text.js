// Texto escrito por jugadores, listo para meter en HTML sin peligro.
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
