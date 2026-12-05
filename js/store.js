// "Base de datos" de la demo: vive en el navegador (localStorage), no hay servidor.

import { TAMANOS } from './config.js';
import { hoy, addDays, uid, ahoraMin } from './util.js';
import { planificar, abierto } from './schedule.js';

const KEY = 'peluqueria-demo-v1';
export let db = null;

export const usuario = id => db.usuarios.find(u => u.id === id);
export const mascota = id => db.mascotas.find(m => m.id === id);
export const mascotasDe = userId => db.mascotas.filter(m => m.duenoId === userId);
export const pendientes = () => db.mascotas.filter(m => !m.revisado);

export const cmpTurno = (a, b) => a.fecha.localeCompare(b.fecha) || a.start - b.start;
export const esFuturo = t => t.fecha > hoy() || (t.fecha === hoy() && t.end > ahoraMin());

export function duraciones(m) {
  const base = TAMANOS[m.tamano];
  return { bano: m.tBano ?? base.bano, corte: m.tCorte ?? base.corte };
}
export function duracionServicio(m, servicio) {
  const d = duraciones(m);
  return (servicio !== 'corte' ? d.bano : 0) + (servicio !== 'bano' ? d.corte : 0);
}

export function guardar() {
  localStorage.setItem(KEY, JSON.stringify(db));
}

export function cargar() {
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
  if (!db || db.v !== 1) {
    db = semilla();
  } else if (db.diaSemilla !== hoy()) {
    // Cambió el día: se renuevan los turnos de ejemplo para que la agenda no quede vacía.
    db.turnos = db.turnos.filter(t => !t.semilla);
    sembrarTurnos();
    db.diaSemilla = hoy();
  }
  guardar();
}

export function reiniciar() {
  db = semilla();
  guardar();
}

// ---------- Acciones ----------

export function agregarMascota(duenoId, datos) {
  const m = { id: uid('m'), duenoId, ...datos, tBano: null, tCorte: null, revisado: false, creado: Date.now() };
  db.mascotas.push(m);
  guardar();
  return m;
}

export function reservar(petId, servicio, fecha, inicio) {
  const m = mascota(petId);
  const plan = planificar(db.turnos, fecha, inicio, servicio, duraciones(m));
  if (!plan) return null;
  const t = { id: uid('t'), petId, duenoId: m.duenoId, servicio, fecha, ...plan, estado: 'confirmado', estimado: !m.revisado, creado: Date.now() };
  db.turnos.push(t);
  guardar();
  return t;
}

export function cancelar(id) {
  const t = db.turnos.find(x => x.id === id);
  if (t) t.estado = 'cancelado';
  guardar();
}

// El local carga los tiempos reales de una mascota. Los turnos futuros que ya tenía
// se recalculan con esos tiempos; si alguno ya no entra, queda marcado para revisar.
export function guardarTiempos(petId, bano, corte) {
  const m = mascota(petId);
  m.tBano = bano;
  m.tCorte = corte;
  m.revisado = true;
  let ajustados = 0, conflictos = 0;
  for (const t of db.turnos) {
    if (t.petId !== petId || t.estado === 'cancelado' || !esFuturo(t)) continue;
    const otros = db.turnos.filter(x => x !== t);
    const plan = planificar(otros, t.fecha, t.start, t.servicio, { bano, corte });
    if (plan) {
      Object.assign(t, plan, { estimado: false, conflicto: false });
      ajustados++;
    } else {
      t.conflicto = true;
      conflictos++;
    }
  }
  guardar();
  return { ajustados, conflictos };
}

// ---------- Datos de ejemplo ----------

function semilla() {
  const usuarios = [
    { id: 'u-lucia', nombre: 'Lucía Fernández', email: 'lucia@ejemplo.com', tel: '11 5555-0101' },
    { id: 'u-martin', nombre: 'Martín Gómez', email: 'martin@ejemplo.com', tel: '11 5555-0102' },
    { id: 'u-carla', nombre: 'Carla Ruiz', email: 'carla@ejemplo.com', tel: '11 5555-0103' },
    { id: 'u-sofia', nombre: 'Sofía Benítez', email: 'sofia@ejemplo.com', tel: '11 5555-0104' },
    { id: 'u-diego', nombre: 'Diego Acosta', email: 'diego@ejemplo.com', tel: '11 5555-0105' },
    { id: 'u-valen', nombre: 'Valentina López', email: 'valen@ejemplo.com', tel: '11 5555-0106' },
  ];
  const M = (id, duenoId, nombre, especie, raza, tamano, peso, tBano, tCorte, notas = '') =>
    ({ id, duenoId, nombre, especie, raza, tamano, peso, tBano, tCorte, revisado: tBano != null, notas, creado: Date.now() });
  const mascotas = [
    M('m-mora', 'u-lucia', 'Mora', 'perro', 'Caniche Toy', 'chico', 4.5, 30, 60, 'Corte osito, orejas largas.'),
    M('m-simon', 'u-lucia', 'Simón', 'perro', 'Golden Retriever', 'grande', 32, null, null, 'Larga mucho pelo. Le encanta el agua.'),
    M('m-rocco', 'u-martin', 'Rocco', 'perro', 'Bulldog Francés', 'mediano', 11, 35, 40),
    M('m-luna', 'u-carla', 'Luna', 'perro', 'Schnauzer', 'chico', 7, 35, 75, 'Corte clásico de schnauzer con barba.'),
    M('m-tango', 'u-carla', 'Tango', 'gato', 'Persa', 'chico', 5, 45, 60, 'Se pone nervioso con el secador.'),
    M('m-toby', 'u-sofia', 'Toby', 'perro', 'Cocker', 'mediano', 13, 45, 75),
    M('m-zeus', 'u-diego', 'Zeus', 'perro', 'Ovejero Alemán', 'grande', 36, 70, 60),
    M('m-olivia', 'u-diego', 'Olivia', 'perro', 'Yorkshire', 'chico', 3, 30, 60, 'Moñito al terminar.'),
    M('m-nina', 'u-valen', 'Nina', 'perro', 'Mestizo', 'mediano', 15, null, null, 'Es su primera vez en una peluquería.'),
  ];
  db = { v: 1, sesion: null, usuarios, mascotas, turnos: [], diaSemilla: hoy() };
  sembrarTurnos();
  return db;
}

// Un patrón por día hábil, empezando por hoy. Lo que no entra en el horario se saltea.
const PATRONES = [
  [['09:00', 'm-zeus', 'bano'], ['09:00', 'm-luna', 'bano_corte'], ['10:30', 'm-rocco', 'bano'], ['11:00', 'm-olivia', 'bano_corte'], ['14:00', 'm-toby', 'bano_corte'], ['15:00', 'm-tango', 'bano'], ['16:00', 'm-nina', 'bano']],
  [['09:30', 'm-toby', 'bano'], ['10:00', 'm-mora', 'bano_corte'], ['11:30', 'm-zeus', 'bano_corte'], ['15:00', 'm-luna', 'bano'], ['15:30', 'm-olivia', 'bano_corte']],
  [['09:00', 'm-olivia', 'bano_corte'], ['09:30', 'm-rocco', 'bano'], ['11:00', 'm-tango', 'bano_corte'], ['14:00', 'm-zeus', 'bano'], ['15:30', 'm-luna', 'bano_corte']],
  [['10:00', 'm-toby', 'bano_corte'], ['10:00', 'm-nina', 'bano'], ['12:00', 'm-rocco', 'bano'], ['14:30', 'm-zeus', 'bano_corte']],
  [['09:00', 'm-zeus', 'bano_corte'], ['09:30', 'm-olivia', 'bano'], ['11:30', 'm-luna', 'bano_corte'], ['16:00', 'm-tango', 'bano']],
  [['09:00', 'm-rocco', 'bano'], ['09:30', 'm-toby', 'bano_corte'], ['11:00', 'm-olivia', 'bano']],
];

function sembrar(fecha, hora, petId, servicio) {
  const m = mascota(petId);
  if (!m) return;
  const [h, mi] = hora.split(':').map(Number);
  const plan = planificar(db.turnos, fecha, h * 60 + mi, servicio, duraciones(m));
  if (plan) {
    db.turnos.push({ id: uid('t'), petId, duenoId: m.duenoId, servicio, fecha, ...plan, estado: 'confirmado', estimado: !m.revisado, semilla: true, creado: Date.now() });
  }
}

function sembrarTurnos() {
  let f = hoy();
  let idx = 0;
  for (let i = 0; i < 14 && idx < PATRONES.length; i++, f = addDays(f, 1)) {
    if (!abierto(f)) continue;
    for (const [hora, petId, servicio] of PATRONES[idx]) sembrar(f, hora, petId, servicio);
    idx++;
  }
  // Un turno viejo, para que el historial de la clienta de ejemplo no esté vacío.
  let p = addDays(hoy(), -21);
  while (!abierto(p)) p = addDays(p, -1);
  sembrar(p, '10:00', 'm-mora', 'bano_corte');
}
