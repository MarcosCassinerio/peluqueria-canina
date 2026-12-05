// Datos del local. Todo lo que está acá es de ejemplo y se cambia en un solo lugar.
export const LOCAL = {
  nombre: 'Colita Feliz',
  bajada: 'Peluquería canina y felina',
  direccion: 'Dirección del local, Ciudad',
  telefono: '11 0000-0000',
  horarioTexto: ['Lunes a viernes · 9 a 18 h', 'Sábados · 9 a 13 h'],
  // Apertura y cierre por día de la semana (0 = domingo), en minutos desde las 00:00.
  horarios: {
    0: null,
    1: [540, 1080],
    2: [540, 1080],
    3: [540, 1080],
    4: [540, 1080],
    5: [540, 1080],
    6: [540, 780],
  },
  paso: 30,        // cada cuántos minutos se ofrece un horario
  margenHoy: 60,   // anticipación mínima para reservar en el día
  diasAdelante: 14,
};

// Tiempos sugeridos por tamaño, hasta que el local carga los reales de cada mascota.
export const TAMANOS = {
  chico: { label: 'Chico', hint: 'hasta 10 kg', bano: 30, corte: 60 },
  mediano: { label: 'Mediano', hint: '10 a 25 kg', bano: 45, corte: 75 },
  grande: { label: 'Grande', hint: 'más de 25 kg', bano: 60, corte: 90 },
};

export const SERVICIOS = {
  bano: { label: 'Baño', desc: 'Baño, secado y cepillado.', icon: '🛁' },
  bano_corte: { label: 'Baño + Peluquería', desc: 'Baño completo y corte a su estilo.', icon: '✨' },
  corte: { label: 'Solo peluquería', desc: 'Corte sin baño previo.', icon: '✂️' },
};

// Quién atiende cada puesto. El ayudante solo baña; el peluquero baña y corta.
export const QUIEN = { tio: 'Vos', ayudante: 'Ayudante' };

export const RAZAS = [
  'Mestizo', 'Caniche', 'Caniche Toy', 'Golden Retriever', 'Labrador', 'Bulldog Francés',
  'Schnauzer', 'Yorkshire', 'Cocker', 'Shih Tzu', 'Maltés', 'Beagle', 'Ovejero Alemán',
  'Border Collie', 'Pug', 'Salchicha', 'Bichón Frisé', 'Pomerania', 'Boxer',
  'Gato común', 'Persa', 'Siamés', 'Maine Coon',
];
