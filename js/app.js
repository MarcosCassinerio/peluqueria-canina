import { LOCAL, TAMANOS, SERVICIOS, QUIEN, RAZAS } from './config.js';
import * as st from './store.js';
import { turnosLibres, abierto } from './schedule.js';
import { descargarICS } from './ics.js';
import { esc, hoy, addDays, parseYmd, hhmm, durTxt, fechaLarga, kg, ahoraMin, DIA_C, MES_C } from './util.js';

const $app = document.getElementById('app');

// Estado de pantalla (no se guarda).
const ui = {
  turno: { petId: null, servicio: null, fecha: null, inicio: null },
  exito: null,
  agenda: { fecha: null, vista: null },
  tabMascotas: 'nuevos',
  sheet: null,
  foco: null,
};

// ---------- Íconos e ilustraciones ----------

const I = d => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ico = {
  home: I('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>'),
  cal: I('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  izq: I('<path d="m15 5-7 7 7 7"/>'),
  der: I('<path d="m9 5 7 7-7 7"/>'),
  bajar: I('<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/>'),
  tel: I('<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z"/>'),
  check: I('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  paw: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><ellipse cx="12" cy="16.2" rx="5.2" ry="4.3"/><circle cx="5.2" cy="10.6" r="2.2"/><circle cx="9.4" cy="6.2" r="2.2"/><circle cx="14.6" cy="6.2" r="2.2"/><circle cx="18.8" cy="10.6" r="2.2"/></svg>',
};

const logoGoogle = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const logoApple = '<svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M11.182.008C11.148-.03 9.923.023 8.857 1.18c-1.066 1.156-.902 2.482-.878 2.516s1.52.087 2.475-1.258.762-2.391.728-2.43m3.314 11.733c-.048-.096-2.325-1.234-2.113-3.422s1.675-2.789 1.698-2.854-.597-.79-1.254-1.157a3.7 3.7 0 0 0-1.563-.434c-.108-.003-.483-.095-1.254.116-.508.139-1.653.589-1.968.607-.316.018-1.256-.522-2.267-.665-.647-.125-1.333.131-1.824.328-.49.196-1.422.754-2.074 2.237-.652 1.482-.311 3.83-.067 4.56s.625 1.924 1.273 2.796c.576.984 1.34 1.667 1.659 1.899s1.219.386 1.843.067c.502-.308 1.408-.485 1.766-.472.357.013 1.061.154 1.782.539.571.197 1.111.115 1.652-.105.541-.221 1.324-1.059 2.238-2.758q.52-1.185.473-1.282"/></svg>';

const perroEnBanera = `
<svg class="hero-dog" viewBox="0 0 320 300" role="img" aria-label="Un perrito feliz dándose un baño de espuma">
  <ellipse cx="160" cy="284" rx="118" ry="9" fill="#2A2733" opacity=".08"/>
  <path d="M96 108c-32-8-56 14-53 54 2 27 18 45 36 40 14-4 20-21 21-45z" fill="#B46A3A"/>
  <path d="M224 108c32-8 56 14 53 54-2 27-18 45-36 40-14-4-20-21-21-45z" fill="#B46A3A"/>
  <ellipse cx="160" cy="142" rx="78" ry="72" fill="#EBAA6E"/>
  <ellipse cx="160" cy="170" rx="42" ry="32" fill="#FCE6CC"/>
  <circle cx="130" cy="130" r="8.5" fill="#2A2733"/><circle cx="190" cy="130" r="8.5" fill="#2A2733"/>
  <circle cx="133" cy="127" r="2.8" fill="#fff"/><circle cx="193" cy="127" r="2.8" fill="#fff"/>
  <ellipse cx="160" cy="156" rx="11" ry="8" fill="#2A2733"/>
  <path d="M160 164v7c-6 8-16 8-21 2m21-2c6 8 16 8 21 2" stroke="#2A2733" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M151 178c0 13 18 13 18 0z" fill="#FF7A8A"/>
  <g fill="#fff">
    <circle cx="118" cy="82" r="20"/><circle cx="148" cy="68" r="25"/><circle cx="182" cy="72" r="21"/><circle cx="206" cy="88" r="14"/>
  </g>
  <path d="M44 204h232v24c0 30-24 54-54 54H98c-30 0-54-24-54-54z" fill="#fff"/>
  <path d="M44 228c0 30 24 54 54 54h124c30 0 54-24 54-54v-6c-8 26-30 40-58 40H102c-28 0-50-14-58-40z" fill="#D9F3F0"/>
  <rect x="28" y="192" width="264" height="24" rx="12" fill="#0A8A84"/>
  <g fill="#fff">
    <circle cx="62" cy="190" r="16"/><circle cx="88" cy="182" r="20"/><circle cx="116" cy="190" r="15"/>
    <circle cx="206" cy="190" r="15"/><circle cx="232" cy="182" r="20"/><circle cx="260" cy="190" r="16"/>
  </g>
  <g fill="#fff" fill-opacity=".55" stroke="#0A8A84" stroke-opacity=".5" stroke-width="2">
    <circle cx="48" cy="92" r="13"/><circle cx="280" cy="64" r="17"/><circle cx="262" cy="24" r="8"/><circle cx="30" cy="40" r="7"/><circle cx="72" cy="30" r="10"/>
  </g>
</svg>`;

// ---------- Helpers de presentación ----------

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const emoji = m => (m.especie === 'gato' ? '🐱' : '🐶');
const avatarPet = m => `<span class="pet-av pet-av--${m.especie}" aria-hidden="true">${emoji(m)}</span>`;
const fichaPet = m => `${esc(m.raza)} · ${TAMANOS[m.tamano].label} · ${kg(m.peso)} kg`;
const logo = () => `<span class="logo">${ico.paw}</span>`;
const pill = s => `<span class="pill pill--${s.tipo}">${s.tipo === 'bano' ? '🛁 Baño' : '✂️ Corte'} · ${hhmm(s.start)}–${hhmm(s.end)} · ${QUIEN[s.quien]}</span>`;
const home = () => (st.db.sesion?.rol === 'admin' ? 'local' : 'inicio');

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 2800);
}

function eventoICS(t, paraLocal) {
  const m = st.mascota(t.petId), u = st.usuario(t.duenoId), s = SERVICIOS[t.servicio];
  const base = { id: t.id, fecha: t.fecha, start: t.start, end: t.end };
  if (!paraLocal) {
    return { ...base, titulo: `${s.label} de ${m.nombre} · ${LOCAL.nombre}`, desc: `Turno en ${LOCAL.nombre}.`, lugar: LOCAL.direccion };
  }
  const desc = [
    `${m.raza} · ${TAMANOS[m.tamano].label} · ${kg(m.peso)} kg`,
    ...t.segs.map(x => `${x.tipo === 'bano' ? 'Baño' : 'Corte'} ${hhmm(x.start)}–${hhmm(x.end)} (${QUIEN[x.quien].toLowerCase()})`),
    `Cliente: ${u.nombre} · ${u.tel}`,
    m.notas,
  ].filter(Boolean).join('\n');
  return { ...base, titulo: `${emoji(m)} ${m.nombre} · ${s.label}`, desc, lugar: LOCAL.nombre };
}

// ---------- Estructura con navegación ----------

function shell(contenido, activo) {
  const s = st.db.sesion;
  const admin = s.rol === 'admin';
  const u = admin ? null : st.usuario(s.userId);
  const items = admin
    ? [['local', 'Agenda', ico.cal], ['local-mascotas', 'Mascotas', ico.paw, st.pendientes().length]]
    : [['inicio', 'Inicio', ico.home], ['turno', 'Sacar turno', ico.plus, 0, true], ['turnos', 'Mis turnos', ico.cal]];
  return `
  <div class="shell">
    <nav class="nav" aria-label="Secciones">
      <a class="brand nav-brand" href="#/">${logo()}<span>${LOCAL.nombre}</span></a>
      ${items.map(([r, label, icono, badge, cta]) => `
        <a href="#/${r}" class="nav-it ${activo === r ? 'is-on' : ''} ${cta ? 'nav-it--cta' : ''}" ${activo === r ? 'aria-current="page"' : ''}>
          <span class="nav-ico">${icono}${badge ? `<b class="badge">${badge}</b>` : ''}</span><span class="nav-lb">${label}</span>
        </a>`).join('')}
    </nav>
    <div class="main">
      <header class="top">
        <a class="brand top-brand" href="#/">${logo()}<span>${LOCAL.nombre}</span></a>
        <span class="top-rol">${admin ? 'Vista del local' : 'Demo'}</span>
        <button class="avatar" data-act="menu" aria-label="Abrir menú">${admin ? '✂️' : esc(u.nombre[0])}</button>
      </header>
      <main class="page">${contenido}</main>
    </div>
  </div>`;
}

// ---------- Portada ----------

function vLanding() {
  const s = st.db.sesion;
  const cta = s ? `#/${home()}` : '#/ingresar';
  return `
  <div class="land">
    <header class="land-top">
      <a class="brand" href="#/">${logo()}<span>${LOCAL.nombre}</span></a>
      <a class="btn btn--soft btn--sm" href="${cta}">${s ? 'Mi cuenta' : 'Ingresar'}</a>
    </header>

    <section class="hero">
      <div class="hero-txt">
        <span class="eyebrow">🐾 ${LOCAL.bajada}</span>
        <h1>Baño y corte con <em>mucho mimo</em>. Turnos sin vueltas.</h1>
        <p>Registrá a tu mascota una sola vez y reservá desde el celular el día y el horario que te quede cómodo.</p>
        <div class="hero-cta">
          <a class="btn btn--primary btn--lg" href="${cta}">Sacar turno</a>
          <button class="btn btn--ghost btn--lg" data-act="scroll" data-to="servicios">Ver servicios</button>
        </div>
      </div>
      <div class="hero-art">${perroEnBanera}</div>
    </section>

    <section class="sec" id="servicios">
      <h2>Qué hacemos</h2>
      <div class="serv-grid">
        ${Object.entries(SERVICIOS).map(([k, v]) => `
          <button class="serv serv--${k}" data-act="reservar-servicio" data-s="${k}">
            <span class="serv-ico">${v.icon}</span>
            <h3>${v.label}</h3>
            <p>${v.desc}</p>
            <em>Reservar ${ico.der}</em>
          </button>`).join('')}
      </div>
    </section>

    <section class="sec">
      <h2>Cómo funciona</h2>
      <ol class="pasos-land">
        <li><b>1</b><div><h3>Entrás con Google o Apple</h3><p>Sin formularios largos ni contraseñas nuevas.</p></div></li>
        <li><b>2</b><div><h3>Sumás a tus mascotas</h3><p>Raza, tamaño y peso. Con eso calculamos cuánto lleva su turno.</p></div></li>
        <li><b>3</b><div><h3>Elegís día y horario</h3><p>Ves solo los horarios libres y confirmás en un toque.</p></div></li>
      </ol>
    </section>

    <section class="sec">
      <div class="info">
        <div><h3>Horarios</h3>${LOCAL.horarioTexto.map(t => `<p>${t}</p>`).join('')}</div>
        <div><h3>Dónde estamos</h3><p>${LOCAL.direccion}</p><p><a class="tel" href="tel:${LOCAL.telefono.replace(/[^\d+]/g, '')}">Tel. ${LOCAL.telefono}</a></p></div>
        <a class="btn btn--primary" href="${cta}">Sacar turno</a>
      </div>
    </section>

    <footer class="foot">
      <span>${LOCAL.nombre} · ${LOCAL.bajada}</span>
      <button class="link" data-act="login-local">Acceso del local</button>
    </footer>
  </div>`;
}

function vIngresar() {
  return `
  <div class="login">
    <a class="brand" href="#/">${logo()}<span>${LOCAL.nombre}</span></a>
    <div class="card login-card">
      <div class="login-emoji">🐶</div>
      <h1>Ingresá para sacar turno</h1>
      <p class="muted">Usá tu cuenta de siempre. No hace falta crear otra contraseña.</p>
      <button class="btn btn--oauth" data-act="login">${logoGoogle}<span>Continuar con Google</span></button>
      <button class="btn btn--oauth btn--apple" data-act="login">${logoApple}<span>Continuar con Apple</span></button>
      <p class="demo-note">Esto es una demo: no se pide ningún dato real. Vas a entrar como <b>Lucía</b>, una clienta de ejemplo.</p>
    </div>
    <button class="link" data-act="login-local">Soy del local · entrar a la agenda</button>
  </div>`;
}

// ---------- Cliente ----------

const proximosDe = userId => st.db.turnos.filter(t => t.duenoId === userId && t.estado !== 'cancelado' && st.esFuturo(t)).sort(st.cmpTurno);

function cardTurno(t) {
  const m = st.mascota(t.petId), d = parseYmd(t.fecha), s = SERVICIOS[t.servicio];
  const cancelado = t.estado === 'cancelado';
  const vigente = !cancelado && st.esFuturo(t);
  return `
  <article class="turno ${cancelado ? 'is-cancel' : ''} ${vigente ? '' : 'is-past'}">
    <div class="turno-fecha"><i>${DIA_C[d.getDay()]}</i><b>${d.getDate()}</b><span>${MES_C[d.getMonth()]}</span></div>
    <div class="turno-body">
      <h3>${s.icon} ${s.label}</h3>
      <p>${emoji(m)} ${esc(m.nombre)} · ${hhmm(t.start)} a ${hhmm(t.end)} h</p>
      ${cancelado ? '<span class="chip chip--gris">Cancelado</span>' : !vigente ? '<span class="chip chip--gris">Realizado</span>' : t.estimado ? '<span class="chip chip--sun">Duración estimada</span>' : ''}
      ${vigente ? `
      <div class="turno-acc">
        <button class="btn btn--soft btn--sm" data-act="ics-turno" data-id="${t.id}">${ico.cal} Al calendario</button>
        <button class="btn btn--text btn--sm" data-act="pedir-cancelar" data-id="${t.id}">Cancelar</button>
      </div>` : ''}
    </div>
  </article>`;
}

function cardMascota(m) {
  return `
  <article class="pet">
    <button class="pet-main" data-act="ver-mascota" data-id="${m.id}" aria-label="Ver la ficha de ${esc(m.nombre)}">
    ${avatarPet(m)}
    <div class="pet-body">
      <h3>${esc(m.nombre)}</h3>
      <p>${fichaPet(m)}</p>
      ${m.revisado ? '<span class="chip chip--teal">✓ Ficha revisada</span>' : '<span class="chip chip--sun">⏳ En revisión del local</span>'}
    </div>
    </button>
    <button class="btn btn--soft btn--sm" data-act="turno-para" data-id="${m.id}">Turno</button>
  </article>`;
}

function vInicio() {
  const u = st.usuario(st.db.sesion.userId);
  const pets = st.mascotasDe(u.id);
  const prox = proximosDe(u.id)[0];
  return shell(`
    <div class="ph">
      <h1>¡Hola, ${esc(u.nombre.split(' ')[0])}! 👋</h1>
      <p>${pets.length ? 'Acá tenés tus mascotas y tus turnos.' : 'Empecemos por conocer a tu mascota.'}</p>
    </div>

    ${prox ? `
    <section class="bloque">
      <h2>Tu próximo turno</h2>
      ${cardTurno(prox)}
    </section>` : pets.length ? `
    <section class="cta-card">
      <div><h2>¿Le toca baño?</h2><p>Elegí día y horario en menos de un minuto.</p></div>
      <a class="btn btn--primary" href="#/turno">Sacar turno</a>
    </section>` : ''}

    <section class="bloque">
      <div class="bloque-h"><h2>Mis mascotas</h2>${pets.length ? `<a class="btn btn--text btn--sm" href="#/mascota-nueva">＋ Agregar</a>` : ''}</div>
      ${pets.length ? `<div class="lista">${pets.map(cardMascota).join('')}</div>` : `
      <div class="vacio">
        <span class="vacio-ico">🐾</span>
        <p>Todavía no registraste ninguna mascota.</p>
        <a class="btn btn--primary" href="#/mascota-nueva">Registrar mi mascota</a>
      </div>`}
    </section>
  `, 'inicio');
}

function vMascotaNueva() {
  return shell(`
    <div class="ph">
      <a class="volver" href="#/inicio">${ico.izq} Volver</a>
      <h1>Nueva mascota</h1>
      <p>Son pocos datos y se cargan una sola vez.</p>
    </div>
    <form class="card form" data-form="mascota">
      <label class="campo"><span>Nombre</span>
        <input name="nombre" required maxlength="30" autocomplete="off" placeholder="Ej.: Mora">
      </label>

      <fieldset class="campo"><legend>¿Qué es?</legend>
        <div class="segm">
          <label><input type="radio" name="especie" value="perro" checked><span>🐶 Perro</span></label>
          <label><input type="radio" name="especie" value="gato"><span>🐱 Gato</span></label>
        </div>
      </fieldset>

      <label class="campo"><span>Raza</span>
        <input name="raza" required maxlength="40" list="razas" autocomplete="off" placeholder="Ej.: Caniche, Mestizo…">
        <datalist id="razas">${RAZAS.map(r => `<option value="${r}">`).join('')}</datalist>
      </label>

      <fieldset class="campo"><legend>Tamaño</legend>
        <div class="segm segm--3">
          ${Object.entries(TAMANOS).map(([k, v], i) => `
            <label><input type="radio" name="tamano" value="${k}" ${i === 0 ? 'checked' : ''}><span><b>${v.label}</b><i>${v.hint}</i></span></label>`).join('')}
        </div>
      </fieldset>

      <label class="campo"><span>Peso aproximado</span>
        <div class="con-sufijo"><input name="peso" type="number" inputmode="decimal" min="0.5" max="100" step="0.1" required placeholder="Ej.: 8"><b>kg</b></div>
      </label>

      <label class="campo"><span>Algo que debamos saber <i>(opcional)</i></span>
        <textarea name="notas" rows="2" maxlength="160" placeholder="Ej.: le da miedo el secador, corte osito…"></textarea>
      </label>

      <p class="aviso">La primera vez, el local revisa la ficha para calcular cuánto lleva su baño y su corte. Mientras tanto ya podés sacar turno con una duración estimada.</p>
      <button class="btn btn--primary btn--lg btn--block">Guardar mascota</button>
    </form>
  `, 'inicio');
}

const paso = (n, titulo, cuerpo, on = true) => `
  <section class="paso ${on ? '' : 'is-off'}" id="paso-${n}">
    <h2><span class="paso-n">${n}</span>${titulo}</h2>
    ${on ? cuerpo : ''}
  </section>`;

function diasAbiertos() {
  const out = [];
  for (let i = 0; i < LOCAL.diasAdelante; i++) {
    const f = addDays(hoy(), i);
    if (abierto(f)) out.push(f);
  }
  return out;
}

function vTurno() {
  const u = st.usuario(st.db.sesion.userId);
  const pets = st.mascotasDe(u.id);
  const T = ui.turno;

  if (ui.exito) return shell(vExito(), 'turno');
  if (!pets.length) {
    return shell(`
      <div class="ph"><h1>Sacar turno</h1></div>
      <div class="vacio">
        <span class="vacio-ico">🐾</span>
        <p>Primero registrá a tu mascota, así calculamos cuánto lleva su turno.</p>
        <a class="btn btn--primary" href="#/mascota-nueva">Registrar mi mascota</a>
      </div>`, 'turno');
  }

  if (!pets.some(p => p.id === T.petId)) T.petId = pets.length === 1 ? pets[0].id : null;
  const m = T.petId ? st.mascota(T.petId) : null;
  const dias = diasAbiertos();
  const libresDe = f => turnosLibres(st.db.turnos, f, T.servicio, st.duraciones(m));
  const listo = m && T.servicio;
  const porDia = listo ? new Map(dias.map(f => [f, libresDe(f)])) : new Map();
  if (listo && (!T.fecha || !porDia.has(T.fecha))) T.fecha = dias.find(f => porDia.get(f).length) || dias[0];
  const libres = listo ? porDia.get(T.fecha) : [];
  if (!libres.some(l => l.start === T.inicio)) T.inicio = null;
  const plan = libres.find(l => l.start === T.inicio);
  const manana = libres.filter(l => l.start < 780), tarde = libres.filter(l => l.start >= 780);
  const botones = l => l.map(x => `<button class="hora ${T.inicio === x.start ? 'is-sel' : ''}" data-act="t-hora" data-h="${x.start}" aria-pressed="${T.inicio === x.start}">${hhmm(x.start)}</button>`).join('');

  return shell(`
    <div class="ph"><h1>Sacar turno</h1><p>Cuatro pasos y listo.</p></div>

    ${paso(1, '¿Para quién es?', `
      <div class="opts opts--pets">
        ${pets.map(p => `
          <button class="opt opt--pet ${T.petId === p.id ? 'is-sel' : ''}" data-act="t-pet" data-id="${p.id}" aria-pressed="${T.petId === p.id}">
            ${avatarPet(p)}<span><b>${esc(p.nombre)}</b><i>${esc(p.raza)}</i></span>
          </button>`).join('')}
        <a class="opt opt--add" href="#/mascota-nueva">＋ Otra mascota</a>
      </div>`)}

    ${paso(2, '¿Qué le hacemos?', m ? `
      <div class="opts">
        ${Object.entries(SERVICIOS).map(([k, v]) => `
          <button class="opt opt--serv ${T.servicio === k ? 'is-sel' : ''}" data-act="t-serv" data-s="${k}" aria-pressed="${T.servicio === k}">
            <span class="opt-ico">${v.icon}</span>
            <span><b>${v.label}</b><i>${v.desc}</i></span>
            <em>${m.revisado ? '' : 'aprox. '}${durTxt(st.duracionServicio(m, k))}</em>
          </button>`).join('')}
      </div>` : '', !!m)}

    ${paso(3, '¿Qué día?', listo ? `
      <div class="dias">
        ${dias.map(f => {
          const d = parseYmd(f), lleno = !porDia.get(f).length;
          return `<button class="dia ${T.fecha === f ? 'is-sel' : ''}" data-act="t-fecha" data-f="${f}" ${lleno ? 'disabled' : ''} aria-pressed="${T.fecha === f}">
            <i>${f === hoy() ? 'hoy' : DIA_C[d.getDay()]}</i><b>${d.getDate()}</b><span>${lleno ? 'completo' : MES_C[d.getMonth()]}</span>
          </button>`;
        }).join('')}
      </div>` : '', !!listo)}

    ${paso(4, '¿A qué hora?', listo ? (libres.length ? `
      ${manana.length ? `<h3 class="franja">Mañana</h3><div class="horas">${botones(manana)}</div>` : ''}
      ${tarde.length ? `<h3 class="franja">Tarde</h3><div class="horas">${botones(tarde)}</div>` : ''}` : `
      <p class="muted">No quedan horarios libres ese día. Probá con otro.</p>`) : '', !!listo)}

    ${plan ? `
    <section class="card resumen" id="resumen">
      <h2>Tu turno</h2>
      <ul>
        <li><span>${emoji(m)}</span>${esc(m.nombre)}</li>
        <li><span>${SERVICIOS[T.servicio].icon}</span>${SERVICIOS[T.servicio].label}</li>
        <li><span>📅</span>${cap(fechaLarga(T.fecha))}</li>
        <li><span>🕙</span>${hhmm(plan.start)} a ${hhmm(plan.end)} h</li>
      </ul>
      ${m.revisado ? '' : `<p class="aviso">La duración es estimada: el local la ajusta cuando revise la ficha de ${esc(m.nombre)}.</p>`}
      <button class="btn btn--primary btn--lg btn--block" data-act="t-confirmar">Confirmar turno</button>
    </section>` : ''}
  `, 'turno');
}

function vExito() {
  const t = st.db.turnos.find(x => x.id === ui.exito);
  const m = st.mascota(t.petId);
  return `
    <div class="exito">
      <span class="exito-ico">${ico.check}</span>
      <h1>¡Turno confirmado!</h1>
      <p>Esperamos a <b>${esc(m.nombre)}</b> el <b>${fechaLarga(t.fecha)}</b> a las <b>${hhmm(t.start)} h</b>.</p>
      <div class="card exito-det">
        <p>${SERVICIOS[t.servicio].icon} ${SERVICIOS[t.servicio].label}</p>
        <p>🕙 ${hhmm(t.start)} a ${hhmm(t.end)} h${t.estimado ? ' (estimado)' : ''}</p>
        <p>📍 ${LOCAL.direccion}</p>
      </div>
      <button class="btn btn--primary btn--block" data-act="ics-turno" data-id="${t.id}">${ico.cal} Agregar a mi calendario</button>
      <a class="btn btn--soft btn--block" href="#/turnos" data-act="t-fin">Ver mis turnos</a>
      <button class="btn btn--text btn--block" data-act="t-otro">Sacar otro turno</button>
    </div>`;
}

function vTurnos() {
  const u = st.usuario(st.db.sesion.userId);
  const mios = st.db.turnos.filter(t => t.duenoId === u.id);
  const prox = mios.filter(t => t.estado !== 'cancelado' && st.esFuturo(t)).sort(st.cmpTurno);
  const antes = mios.filter(t => !prox.includes(t)).sort((a, b) => st.cmpTurno(b, a));
  return shell(`
    <div class="ph"><h1>Mis turnos</h1></div>
    <section class="bloque">
      <h2>Próximos</h2>
      ${prox.length ? `<div class="lista">${prox.map(cardTurno).join('')}</div>` : `
      <div class="vacio">
        <span class="vacio-ico">📅</span>
        <p>No tenés turnos reservados.</p>
        <a class="btn btn--primary" href="#/turno">Sacar turno</a>
      </div>`}
    </section>
    ${antes.length ? `
    <section class="bloque">
      <h2>Anteriores</h2>
      <div class="lista">${antes.map(cardTurno).join('')}</div>
    </section>` : ''}
  `, 'turnos');
}

// ---------- Local ----------

const turnosDelDia = f => st.db.turnos.filter(t => t.fecha === f && t.estado !== 'cancelado').sort(st.cmpTurno);

function itemAgenda(t) {
  const m = st.mascota(t.petId), u = st.usuario(t.duenoId);
  return `
  <button class="ag-item" data-act="ver-turno" data-id="${t.id}">
    <div class="ag-hora"><b>${hhmm(t.start)}</b><span>${hhmm(t.end)}</span></div>
    <div class="ag-body">
      <div class="ag-tit">${avatarPet(m)}<div><h3>${esc(m.nombre)}</h3><p>${fichaPet(m)} · de ${esc(u.nombre.split(' ')[0])}</p></div></div>
      <div class="pills">${t.segs.map(pill).join('')}</div>
      ${t.conflicto ? '<span class="chip chip--rojo">⚠ No entra con los tiempos nuevos</span>' : t.estimado ? '<span class="chip chip--sun">⏳ Tiempo estimado</span>' : ''}
    </div>
  </button>`;
}

const PX = 1.6; // píxeles por minuto en la vista de puestos
const PUESTOS = [
  { titulo: 'Bañera 1', quien: 'ayudante', tipo: 'bano' },
  { titulo: 'Bañera 2', quien: 'tio', tipo: 'bano' },
  { titulo: 'Mesa de corte', quien: 'tio', tipo: 'corte' },
];

function vistaPuestos(ts, horario, fecha) {
  const [ini, fin] = horario;
  const horas = [];
  for (let t = ini; t <= fin; t += 60) horas.push(t);
  const ahora = ahoraMin();
  const bloques = p => ts.flatMap(t => t.segs.filter(s => s.tipo === p.tipo && s.quien === p.quien).map(s => {
    const m = st.mascota(t.petId);
    const alto = (s.end - s.start) * PX;
    return `<button class="tl-b tl-b--${s.tipo} ${t.estimado ? 'is-est' : ''} ${t.conflicto ? 'is-conf' : ''}" style="top:${(s.start - ini) * PX}px;height:${alto - 3}px" data-act="ver-turno" data-id="${t.id}">
      <b>${emoji(m)} ${esc(m.nombre)}</b>${alto >= 44 ? `<span>${hhmm(s.start)}–${hhmm(s.end)}</span>` : ''}
    </button>`;
  })).join('');
  return `
  <div class="tl">
    <div class="tl-head">
      <span></span>
      ${PUESTOS.map(p => `<div class="tl-h tl-h--${p.tipo}"><b>${p.titulo}</b><i>${QUIEN[p.quien]}</i></div>`).join('')}
    </div>
    <div class="tl-body" style="height:${(fin - ini) * PX}px;--hora:${60 * PX}px">
      <div class="tl-gut">${horas.map(t => `<span style="top:${(t - ini) * PX}px">${hhmm(t)}</span>`).join('')}</div>
      ${PUESTOS.map(p => `<div class="tl-col">${bloques(p)}</div>`).join('')}
      ${fecha === hoy() && ahora > ini && ahora < fin ? `<div class="tl-now" style="top:${(ahora - ini) * PX}px"></div>` : ''}
    </div>
  </div>`;
}

function vAgenda() {
  const A = ui.agenda;
  if (!A.fecha) {
    A.fecha = hoy();
    while (!abierto(A.fecha)) A.fecha = addDays(A.fecha, 1);
  }
  if (!A.vista) A.vista = window.innerWidth >= 900 ? 'puestos' : 'lista';
  const horario = LOCAL.horarios[parseYmd(A.fecha).getDay()];
  const ts = turnosDelDia(A.fecha);
  const nBanos = ts.filter(t => t.servicio !== 'corte').length;
  const nCortes = ts.filter(t => t.servicio !== 'bano').length;
  const tira = Array.from({ length: 14 }, (_, i) => addDays(hoy(), i));
  const nPend = st.pendientes().length;

  return shell(`
    <div class="ph ph--fila">
      <div><h1>Agenda</h1><p>${A.fecha === hoy() ? 'Hoy, ' : ''}${fechaLarga(A.fecha)}</p></div>
      <button class="btn btn--soft btn--sm" data-act="exportar">${ico.bajar} Exportar</button>
    </div>

    ${nPend ? `
    <a class="alerta" href="#/local-mascotas">
      <span>🐾</span>
      <div><b>${nPend === 1 ? 'Hay 1 mascota nueva' : `Hay ${nPend} mascotas nuevas`}</b><i>Cargales los tiempos de baño y de corte.</i></div>
      ${ico.der}
    </a>` : ''}

    <div class="daynav">
      <button class="iconbtn" data-act="a-dia" data-d="-1" aria-label="Día anterior">${ico.izq}</button>
      <div class="dias dias--agenda">
        ${tira.map(f => {
          const d = parseYmd(f), n = turnosDelDia(f).length;
          return `<button class="dia ${A.fecha === f ? 'is-sel' : ''} ${abierto(f) ? '' : 'is-cerrado'}" data-act="a-fecha" data-f="${f}" aria-pressed="${A.fecha === f}">
            <i>${f === hoy() ? 'hoy' : DIA_C[d.getDay()]}</i><b>${d.getDate()}</b><span>${abierto(f) ? (n ? `${n} ${n === 1 ? 'turno' : 'turnos'}` : 'libre') : 'cerrado'}</span>
          </button>`;
        }).join('')}
      </div>
      <button class="iconbtn" data-act="a-dia" data-d="1" aria-label="Día siguiente">${ico.der}</button>
    </div>

    <div class="ag-bar">
      <div class="stats">
        <span><b>${ts.length}</b> ${ts.length === 1 ? 'turno' : 'turnos'}</span>
        <span class="st-bano"><b>${nBanos}</b> ${nBanos === 1 ? 'baño' : 'baños'}</span>
        <span class="st-corte"><b>${nCortes}</b> ${nCortes === 1 ? 'corte' : 'cortes'}</span>
      </div>
      <div class="segm segm--mini" role="group" aria-label="Tipo de vista">
        <button class="${A.vista === 'lista' ? 'is-on' : ''}" data-act="a-vista" data-v="lista">Lista</button>
        <button class="${A.vista === 'puestos' ? 'is-on' : ''}" data-act="a-vista" data-v="puestos">Puestos</button>
      </div>
    </div>

    ${!horario ? `
      <div class="vacio"><span class="vacio-ico">😴</span><p>El local está cerrado este día.</p></div>`
    : A.vista === 'puestos' ? vistaPuestos(ts, horario, A.fecha)
    : ts.length ? `<div class="lista">${ts.map(itemAgenda).join('')}</div>`
    : `<div class="vacio"><span class="vacio-ico">🛁</span><p>No hay turnos para este día.</p></div>`}
  `, 'local');
}

const stepper = (name, label, val) => `
  <div class="stepper">
    <span>${label}</span>
    <div class="stepper-c">
      <button type="button" data-act="step" data-d="-5" aria-label="Restar 5 minutos">−</button>
      <label><input name="${name}" value="${val}" readonly tabindex="-1" aria-label="${label} en minutos"><i>min</i></label>
      <button type="button" data-act="step" data-d="5" aria-label="Sumar 5 minutos">+</button>
    </div>
  </div>`;

function cardFicha(m) {
  const u = st.usuario(m.duenoId), d = st.duraciones(m);
  return `
  <form class="card ficha" data-form="tiempos">
    <input type="hidden" name="id" value="${m.id}">
    <div class="ficha-top">
      ${avatarPet(m)}
      <div>
        <h3>${esc(m.nombre)} ${m.revisado ? '' : '<span class="chip chip--sun">Nuevo</span>'}</h3>
        <p>${fichaPet(m)}</p>
        <p class="muted">De ${esc(u.nombre)} · <span class="nw">${esc(u.tel)}</span></p>
      </div>
    </div>
    ${m.notas ? `<p class="nota">“${esc(m.notas)}”</p>` : ''}
    <div class="tiempos">
      ${stepper('bano', '🛁 Baño', d.bano)}
      ${stepper('corte', '✂️ Corte', d.corte)}
    </div>
    ${m.revisado ? '' : `<p class="hint">Sugerido para tamaño ${TAMANOS[m.tamano].label.toLowerCase()}. Ajustalo según el pelo y el estilo.</p>`}
    <button class="btn ${m.revisado ? 'btn--soft' : 'btn--primary'} btn--block">${m.revisado ? 'Guardar cambios' : 'Confirmar tiempos'}</button>
  </form>`;
}

function vMascotas() {
  const nuevos = st.pendientes();
  const tab = ui.tabMascotas;
  const lista = tab === 'nuevos' ? nuevos : [...st.db.mascotas].sort((a, b) => a.nombre.localeCompare(b.nombre));
  return shell(`
    <div class="ph"><h1>Mascotas</h1><p>Los tiempos de cada una definen cuánto ocupa su turno en la agenda.</p></div>
    <div class="tabs" role="tablist">
      <button class="${tab === 'nuevos' ? 'is-on' : ''}" data-act="m-tab" data-t="nuevos" role="tab" aria-selected="${tab === 'nuevos'}">Nuevos${nuevos.length ? ` <b class="badge">${nuevos.length}</b>` : ''}</button>
      <button class="${tab === 'todos' ? 'is-on' : ''}" data-act="m-tab" data-t="todos" role="tab" aria-selected="${tab === 'todos'}">Todos <i>${st.db.mascotas.length}</i></button>
    </div>
    ${lista.length ? `<div class="grid-fichas">${lista.map(cardFicha).join('')}</div>` : `
    <div class="vacio"><span class="vacio-ico">🎉</span><p>No hay registros nuevos por revisar.</p></div>`}
  `, 'local-mascotas');
}

// ---------- Paneles (hojas) ----------

function vSheet() {
  const s = ui.sheet;
  if (!s) return '';
  const admin = st.db.sesion?.rol === 'admin';
  let c = '';

  if (s.tipo === 'menu') {
    const u = admin ? null : st.usuario(st.db.sesion.userId);
    c = `
      <div class="sh-user">
        <span class="avatar avatar--lg">${admin ? '✂️' : esc(u.nombre[0])}</span>
        <div><h2>${admin ? LOCAL.nombre : esc(u.nombre)}</h2><p>${admin ? 'Vista del local' : esc(u.email)}</p></div>
      </div>
      <div class="menu">
        <button data-act="cambiar-rol">${admin ? '🐶 Ver como cliente' : '✂️ Ver como el local'}<i>demo</i></button>
        <button data-act="reiniciar">↺ Reiniciar los datos de ejemplo<i>demo</i></button>
        <button data-act="salir">Cerrar sesión</button>
      </div>
      <p class="sh-nota">Esto es una maqueta: los datos son inventados y se guardan solo en este dispositivo.</p>`;
  }

  if (s.tipo === 'turno') {
    const t = st.db.turnos.find(x => x.id === s.id), m = st.mascota(t.petId), u = st.usuario(t.duenoId);
    c = `
      <div class="sh-pet">${avatarPet(m)}<div><h2>${esc(m.nombre)}</h2><p>${fichaPet(m)}</p></div></div>
      <p class="sh-when">${SERVICIOS[t.servicio].icon} ${SERVICIOS[t.servicio].label} · ${fechaLarga(t.fecha)}, ${hhmm(t.start)} a ${hhmm(t.end)} h</p>
      <div class="pills pills--col">${t.segs.map(pill).join('')}</div>
      ${t.conflicto ? '<p class="aviso aviso--rojo">Con los tiempos nuevos de esta mascota, el turno se pisa con otro. Conviene reprogramarlo.</p>'
        : t.estimado ? `<p class="aviso">Tiempo estimado por tamaño. <a href="#/local-mascotas" data-act="ir-nuevos">Cargar los tiempos reales</a></p>` : ''}
      ${m.notas ? `<p class="nota">“${esc(m.notas)}”</p>` : ''}
      <a class="contacto" href="tel:${esc(u.tel.replace(/[^\d+]/g, ''))}">${ico.tel}<span><b>${esc(u.nombre)}</b><i>${esc(u.tel)}</i></span></a>
      <button class="btn btn--danger btn--block" data-act="pedir-cancelar" data-id="${t.id}">Cancelar turno</button>`;
  }

  if (s.tipo === 'mascota') {
    const m = st.mascota(s.id), d = st.duraciones(m);
    const n = st.db.turnos.filter(t => t.petId === m.id && t.estado !== 'cancelado' && !st.esFuturo(t)).length;
    c = `
      <div class="sh-pet">${avatarPet(m)}<div><h2>${esc(m.nombre)}</h2><p>${fichaPet(m)}</p></div></div>
      ${m.notas ? `<p class="nota">“${esc(m.notas)}”</p>` : ''}
      <div class="datos">
        <div><i>Baño</i><b>${m.revisado ? '' : '≈ '}${durTxt(d.bano)}</b></div>
        <div><i>Corte</i><b>${m.revisado ? '' : '≈ '}${durTxt(d.corte)}</b></div>
        <div><i>Visitas</i><b>${n}</b></div>
      </div>
      ${m.revisado ? '' : '<p class="aviso">El local todavía no revisó esta ficha: los tiempos son estimados por tamaño.</p>'}
      <button class="btn btn--primary btn--block" data-act="turno-para" data-id="${m.id}">Sacar turno para ${esc(m.nombre)}</button>`;
  }

  if (s.tipo === 'cancelar') {
    const t = st.db.turnos.find(x => x.id === s.id), m = st.mascota(t.petId);
    c = `
      <h2>¿Cancelar el turno de ${esc(m.nombre)}?</h2>
      <p class="muted">${cap(fechaLarga(t.fecha))}, ${hhmm(t.start)} h · ${SERVICIOS[t.servicio].label}. El horario vuelve a quedar libre.</p>
      <button class="btn btn--danger btn--block" data-act="cancelar-turno" data-id="${t.id}">Sí, cancelar</button>
      <button class="btn btn--soft btn--block" data-act="cerrar">Volver</button>`;
  }

  if (s.tipo === 'exportar') {
    const delDia = turnosDelDia(ui.agenda.fecha);
    const prox = st.db.turnos.filter(t => t.estado !== 'cancelado' && t.fecha >= hoy());
    c = `
      <h2>Exportar al calendario</h2>
      <p class="muted">Se descarga un archivo de calendario. En el iPhone, abrilo y tocá <b>Agregar todos</b> para sumarlos a tu Calendario.</p>
      <button class="btn btn--primary btn--block" data-act="ics-agenda" data-que="dia" ${delDia.length ? '' : 'disabled'}>${ico.cal} Solo el ${fechaLarga(ui.agenda.fecha)} (${delDia.length})</button>
      <button class="btn btn--soft btn--block" data-act="ics-agenda" data-que="todos" ${prox.length ? '' : 'disabled'}>${ico.cal} Todos los próximos (${prox.length})</button>`;
  }

  return `
  <div class="overlay" data-act="cerrar">
    <div class="sheet" data-act="nada" role="dialog" aria-modal="true">
      <button class="sheet-x" data-act="cerrar" aria-label="Cerrar">×</button>
      ${c}
    </div>
  </div>`;
}

// ---------- Rutas ----------

const RUTAS = {
  '': { v: vLanding },
  ingresar: { v: vIngresar },
  inicio: { v: vInicio, rol: 'cliente' },
  'mascota-nueva': { v: vMascotaNueva, rol: 'cliente' },
  turno: { v: vTurno, rol: 'cliente' },
  turnos: { v: vTurnos, rol: 'cliente' },
  local: { v: vAgenda, rol: 'admin' },
  'local-mascotas': { v: vMascotas, rol: 'admin' },
};

const ruta = () => location.hash.replace(/^#\/?/, '');
function ir(r) {
  if (ruta() === r) render();
  else location.hash = `#/${r}`;
}

let rutaPrev = null;
function render() {
  const r = ruta();
  const def = RUTAS[r] || RUTAS[''];
  const s = st.db.sesion;
  if (def.rol && !s) return ir('ingresar');
  if (def.rol && s.rol !== def.rol) return ir(home());
  if (r === 'ingresar' && s) return ir(home());

  $app.innerHTML = def.v() + vSheet();
  document.body.classList.toggle('no-scroll', !!ui.sheet);

  if (r !== rutaPrev) {
    window.scrollTo(0, 0);
    rutaPrev = r;
  }
  // Deja a la vista el día elegido dentro de la tira de fechas.
  const tira = document.querySelector('.dias');
  const sel = tira?.querySelector('.is-sel');
  if (sel) tira.scrollLeft = sel.offsetLeft - tira.clientWidth / 2 + sel.clientWidth / 2;
  if (ui.foco) {
    const el = document.getElementById(ui.foco);
    ui.foco = null;
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

// ---------- Acciones ----------

const acciones = {
  nada() {},
  scroll(el) { document.getElementById(el.dataset.to)?.scrollIntoView({ behavior: 'smooth' }); },

  login(el) {
    if (el.classList.contains('is-loading')) return;
    el.classList.add('is-loading');
    setTimeout(() => {
      st.db.sesion = { rol: 'cliente', userId: 'u-lucia' };
      st.guardar();
      ir(ui.turno.servicio ? 'turno' : 'inicio');
      toast('¡Bienvenida, Lucía!');
    }, 650);
  },
  'login-local'() {
    st.db.sesion = { rol: 'admin' };
    st.guardar();
    ir('local');
  },
  salir() {
    st.db.sesion = null;
    ui.sheet = null;
    st.guardar();
    ir('');
  },
  'cambiar-rol'() {
    st.db.sesion = st.db.sesion.rol === 'admin' ? { rol: 'cliente', userId: 'u-lucia' } : { rol: 'admin' };
    ui.sheet = null;
    st.guardar();
    ir(home());
  },
  reiniciar() {
    const s = st.db.sesion;
    st.reiniciar();
    st.db.sesion = s;
    st.guardar();
    Object.assign(ui, { turno: { petId: null, servicio: null, fecha: null, inicio: null }, exito: null, sheet: null });
    render();
    toast('Datos de ejemplo reiniciados');
  },
  menu() { ui.sheet = { tipo: 'menu' }; render(); },
  cerrar() { ui.sheet = null; render(); },

  // Cliente: reserva
  'turno-para'(el) {
    ui.turno = { petId: el.dataset.id, servicio: null, fecha: null, inicio: null };
    ui.exito = null;
    ui.sheet = null;
    ir('turno');
  },
  'ver-mascota'(el) { ui.sheet = { tipo: 'mascota', id: el.dataset.id }; render(); },
  'reservar-servicio'(el) {
    const s = st.db.sesion;
    if (s?.rol === 'admin') return ir('local');
    ui.turno = { petId: null, servicio: el.dataset.s, fecha: null, inicio: null };
    ui.exito = null;
    ir(s ? 'turno' : 'ingresar');
  },
  't-pet'(el) { Object.assign(ui.turno, { petId: el.dataset.id, inicio: null }); ui.foco = 'paso-2'; render(); },
  't-serv'(el) { Object.assign(ui.turno, { servicio: el.dataset.s, fecha: null, inicio: null }); ui.foco = 'paso-4'; render(); },
  't-fecha'(el) { Object.assign(ui.turno, { fecha: el.dataset.f, inicio: null }); render(); },
  't-hora'(el) { ui.turno.inicio = +el.dataset.h; ui.foco = 'resumen'; render(); },
  't-confirmar'() {
    const T = ui.turno;
    const t = st.reservar(T.petId, T.servicio, T.fecha, T.inicio);
    if (!t) { toast('Ese horario se acaba de ocupar. Elegí otro.'); return render(); }
    ui.exito = t.id;
    ui.turno = { petId: null, servicio: null, fecha: null, inicio: null };
    rutaPrev = null;
    render();
  },
  't-otro'() { ui.exito = null; rutaPrev = null; render(); },
  't-fin'() { ui.exito = null; },

  'ics-turno'(el) {
    const t = st.db.turnos.find(x => x.id === el.dataset.id);
    descargarICS('turno-peluqueria.ics', [eventoICS(t, false)], LOCAL.nombre);
    toast('Listo: abrí el archivo para sumarlo a tu calendario');
  },
  'pedir-cancelar'(el) { ui.sheet = { tipo: 'cancelar', id: el.dataset.id }; render(); },
  'cancelar-turno'(el) {
    st.cancelar(el.dataset.id);
    ui.sheet = null;
    render();
    toast('Turno cancelado');
  },

  // Local
  'a-fecha'(el) { ui.agenda.fecha = el.dataset.f; render(); },
  'a-dia'(el) { ui.agenda.fecha = addDays(ui.agenda.fecha, +el.dataset.d); render(); },
  'a-vista'(el) { ui.agenda.vista = el.dataset.v; render(); },
  'ver-turno'(el) { ui.sheet = { tipo: 'turno', id: el.dataset.id }; render(); },
  'ir-nuevos'() { ui.sheet = null; ui.tabMascotas = 'nuevos'; },
  exportar() { ui.sheet = { tipo: 'exportar' }; render(); },
  'ics-agenda'(el) {
    const dia = el.dataset.que === 'dia';
    const ts = dia ? turnosDelDia(ui.agenda.fecha) : st.db.turnos.filter(t => t.estado !== 'cancelado' && t.fecha >= hoy()).sort(st.cmpTurno);
    descargarICS(dia ? `agenda-${ui.agenda.fecha}.ics` : 'agenda-proximos.ics', ts.map(t => eventoICS(t, true)), `${LOCAL.nombre} · Turnos`);
    ui.sheet = null;
    render();
    toast(`Se exportaron ${ts.length} ${ts.length === 1 ? 'turno' : 'turnos'}`);
  },
  'm-tab'(el) { ui.tabMascotas = el.dataset.t; render(); },
  step(el) {
    const inp = el.parentElement.querySelector('input');
    inp.value = Math.min(240, Math.max(10, +inp.value + +el.dataset.d));
  },
};

const formularios = {
  mascota(fd) {
    const peso = parseFloat(String(fd.get('peso')).replace(',', '.'));
    const m = st.agregarMascota(st.db.sesion.userId, {
      nombre: fd.get('nombre').trim(),
      especie: fd.get('especie'),
      raza: fd.get('raza').trim(),
      tamano: fd.get('tamano'),
      peso,
      notas: fd.get('notas').trim(),
    });
    toast(`¡Listo! Sumamos a ${m.nombre}`);
    ir('inicio');
  },
  tiempos(fd) {
    const m = st.mascota(fd.get('id'));
    const r = st.guardarTiempos(m.id, +fd.get('bano'), +fd.get('corte'));
    render();
    toast(r.conflictos
      ? `Tiempos de ${m.nombre} guardados. Hay ${r.conflictos} turno para revisar en la agenda.`
      : r.ajustados
        ? `Tiempos de ${m.nombre} guardados. Se ajustó su turno en la agenda.`
        : `Tiempos de ${m.nombre} guardados`);
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  acciones[el.dataset.act]?.(el, e);
});

document.addEventListener('submit', e => {
  const fn = formularios[e.target.dataset.form];
  if (!fn) return;
  e.preventDefault();
  fn(new FormData(e.target), e.target);
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && ui.sheet) acciones.cerrar();
});

window.addEventListener('hashchange', render);

st.cargar();
render();
