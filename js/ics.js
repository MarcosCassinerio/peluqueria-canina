// Exporta turnos como archivo de calendario (.ics), que abre el Calendario del iPhone,
// Google Calendar y Outlook. Los horarios van "flotantes": se muestran en la hora local.

import { pad } from './util.js';

const escIcs = s => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const dt = (fecha, min) => `${fecha.replace(/-/g, '')}T${pad(Math.floor(min / 60))}${pad(min % 60)}00`;

export function generarICS(eventos, nombre) {
  const sello = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const l = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Peluqueria//Turnos//ES',
    'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${escIcs(nombre)}`,
  ];
  for (const e of eventos) {
    l.push(
      'BEGIN:VEVENT',
      `UID:${e.id}@turnos-peluqueria`,
      `DTSTAMP:${sello}`,
      `DTSTART:${dt(e.fecha, e.start)}`,
      `DTEND:${dt(e.fecha, e.end)}`,
      `SUMMARY:${escIcs(e.titulo)}`,
      `DESCRIPTION:${escIcs(e.desc || '')}`,
      `LOCATION:${escIcs(e.lugar || '')}`,
      'END:VEVENT',
    );
  }
  l.push('END:VCALENDAR');
  return l.join('\r\n');
}

export function descargarICS(archivo, eventos, nombre) {
  const blob = new Blob([generarICS(eventos, nombre)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = archivo;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
