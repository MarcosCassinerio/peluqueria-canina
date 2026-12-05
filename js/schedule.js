// Lógica de turnos.
//
// Recursos del local:
//   - Bañera 1: la usa el ayudante, que solo baña.
//   - Bañera 2: la usa el peluquero, que también baña.
//   - Mesa de corte: una sola, solo el peluquero.
//
// Como cada persona tiene su bañera, alcanza con controlar que una persona
// no esté en dos cosas a la vez. Un turno se guarda como una lista de tramos
// ({ tipo: 'bano' | 'corte', quien: 'ayudante' | 'tio', start, end }).

import { LOCAL } from './config.js';
import { parseYmd, hoy, ahoraMin } from './util.js';

const solapa = (a, b) => a.start < b.end && b.start < a.end;

function tramosDe(turnos, fecha, quien) {
  const out = [];
  for (const t of turnos) {
    if (t.fecha !== fecha || t.estado === 'cancelado') continue;
    for (const s of t.segs) if (s.quien === quien) out.push(s);
  }
  return out;
}

// Intenta ubicar un servicio que empieza a `inicio`. Devuelve { start, end, segs } o null.
// `d` son las duraciones de la mascota: { bano, corte }.
export function planificar(turnos, fecha, inicio, servicio, d) {
  const horario = LOCAL.horarios[parseYmd(fecha).getDay()];
  if (!horario) return null;

  const libre = (quien, start, end) => !tramosDe(turnos, fecha, quien).some(s => solapa(s, { start, end }));
  const segs = [];
  let t = inicio;

  if (servicio !== 'corte') {
    const end = t + d.bano;
    // Se prefiere al ayudante para el baño: deja libre al peluquero para cortar.
    const quien = libre('ayudante', t, end) ? 'ayudante' : libre('tio', t, end) ? 'tio' : null;
    if (!quien) return null;
    segs.push({ tipo: 'bano', quien, start: t, end });
    t = end;
  }

  if (servicio !== 'bano') {
    const end = t + d.corte;
    if (!libre('tio', t, end)) return null;
    segs.push({ tipo: 'corte', quien: 'tio', start: t, end });
    t = end;
  }

  if (inicio < horario[0] || t > horario[1]) return null;
  return { start: inicio, end: t, segs };
}

// Horarios disponibles de un día para un servicio y una mascota.
export function turnosLibres(turnos, fecha, servicio, d) {
  const horario = LOCAL.horarios[parseYmd(fecha).getDay()];
  const h = hoy();
  if (!horario || fecha < h) return [];
  const desde = fecha === h ? ahoraMin() + LOCAL.margenHoy : 0;
  const out = [];
  for (let t = horario[0]; t < horario[1]; t += LOCAL.paso) {
    if (t < desde) continue;
    const plan = planificar(turnos, fecha, t, servicio, d);
    if (plan) out.push(plan);
  }
  return out;
}

export const abierto = fecha => !!LOCAL.horarios[parseYmd(fecha).getDay()];
