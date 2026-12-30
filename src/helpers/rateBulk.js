import { removeAccents } from './removeAccents';

// Qué pide cada tipo de tarifa: R obligatorio, O opcional, N no aplica, A se calcula solo.
const field = (key, label, type, T, C, V, width) => ({
  key, label, type, use: { T, C, V }, width,
});

export const columns = [
  field('movement', 'Tipo', 'movement', 'R', 'R', 'R', 112),
  {
    ...field('origin', 'Patio de origen / Proveedor', 'party', 'R', 'R', 'R', 210),
    source: { T: 'originYard', C: 'supplier', V: 'originYard' },
  },
  {
    ...field('destiny', 'Patio de destino / Cliente', 'party', 'R', 'R', 'R', 210),
    source: { T: 'destinyYard', C: 'destinyYard', V: 'customer' },
  },
  field('startDate', 'Fecha de inicio', 'date', 'R', 'R', 'R', 134),
  field('finalDate', 'Fecha final', 'date', 'O', 'O', 'O', 134),
  field('material', 'Material', 'material', 'O', 'R', 'R', 180),
  field('conveyorCompany', 'Transportadora', 'conveyorCompany', 'O', 'N', 'N', 200),
  field('materialPrice', 'Precio del material', 'amount', 'N', 'R', 'N', 120),
  field('freightPrice', 'Flete', 'amount', 'R', 'O', 'O', 120),
  field('totalPrice', 'Total', 'amount', 'N', 'A', 'R', 120),
  field('observation', 'Observaciones', 'text', 'O', 'O', 'O', 200),
  field('roundTrip', 'Viaje redondo', 'yesNo', 'R', 'N', 'N', 92),
];

export const movements = [
  { value: 'T', label: 'TRASLADO' },
  { value: 'C', label: 'COMPRA' },
  { value: 'V', label: 'VENTA' },
];

export const listTypes = ['originYard', 'destinyYard', 'supplier', 'customer', 'material', 'conveyorCompany'];

// El origen y el destino usan una lista u otra según el tipo de tarifa.
export const listOf = ({ type, source }, movement) => (source ? source[movement] : type);

const names = {
  originYard: 'Patio de origen', destinyYard: 'Patio de destino', supplier: 'Proveedor', customer: 'Cliente',
};
export const nameOf = (column, movement) => names[listOf(column, movement)] || column.label;

export const plain = (text) => removeAccents(String(text === null || text === undefined ? '' : text)).trim().replace(/\s+/g, ' ').toUpperCase();

// Acepta 45000, 45,000.50, 45.000,50 y $ 45.000. Devuelve null si está vacío y NaN si no es un número.
export const toNumber = (text) => {
  const value = String(text === null || text === undefined ? '' : text).replace(/[$\s]/g, '');
  if (!value) return null;
  if (!/^-?[\d.,]+$/.test(value)) return NaN;
  const decimal = Math.max(value.lastIndexOf('.'), value.lastIndexOf(','));
  if (decimal === -1) return Number(value);
  const mark = value[decimal];
  const other = mark === '.' ? ',' : '.';
  const tail = value.slice(decimal + 1);
  const grouped = !value.includes(other) && (value.split(mark).length > 2 || tail.length === 3);
  if (grouped) return /^-?\d{1,3}([.,]\d{3})+$/.test(value) ? Number(value.replace(/[.,]/g, '')) : NaN;
  const whole = value.slice(0, decimal);
  if (whole.includes(mark) || !/^\d*$/.test(tail)) return NaN;
  if (whole.includes(other) && !/^-?\d{1,3}([.,]\d{3})+$/.test(whole)) return NaN;
  return Number(`${whole.replace(/[.,]/g, '')}.${tail}`);
};

export const formatNumber = (text) => {
  const value = toNumber(text);
  if (value === null || Number.isNaN(value)) return text || '';
  return value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

// De dd/mm/aaaa o aaaa-mm-dd a aaaa-mm-dd. Vacío si no es una fecha real.
export const toDate = (text) => {
  const value = String(text || '').trim().split(' ')[0];
  const local = value.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  const iso = local ? `${local[3]}-${local[2].padStart(2, '0')}-${local[1].padStart(2, '0')}` : value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const date = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === iso ? iso : '';
};

// Lo copiado de Excel: columnas con tabulador, filas con salto y comillas si la celda tiene saltos.
export const parseClipboard = (text) => {
  const rows = [[]];
  let cell = '';
  let quoted = false;
  const clean = text.replace(/\r\n?/g, '\n').replace(/\n$/, '');
  for (let i = 0; i < clean.length; i += 1) {
    const char = clean[i];
    if (quoted) {
      if (char === '"' && clean[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char === '\n' ? ' ' : char;
    } else if (char === '"' && cell === '') quoted = true;
    else if (char === '\t' || char === '\n') {
      rows[rows.length - 1].push(cell);
      cell = '';
      if (char === '\n') rows.push([]);
    } else cell += char;
  }
  rows[rows.length - 1].push(cell);
  return rows;
};
