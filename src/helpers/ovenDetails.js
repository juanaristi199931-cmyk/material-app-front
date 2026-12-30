// Datos opcionales del cargue y del descargue. Las claves son las columnas de productions.
const time = (key, label) => ({ key, label, type: 'time' });
const temperature = (key, label) => ({
  key, label, type: 'number', suffix: '°C', step: 0.1, max: 2000,
});
const height = (key, label) => ({
  key, label, type: 'number', step: 0.01, max: 100,
});

export const chargeDetails = [
  time('fill1_start', 'Llenado 1 inicio'),
  time('fill1_end', 'Llenado 1 fin'),
  time('fill2_start', 'Llenado 2 inicio'),
  time('fill2_end', 'Llenado 2 fin'),
  height('level_height_1', 'Alt. paleteo 1'),
  height('level_height_2', 'Alt. paleteo 2'),
  temperature('dome_temperature', 'Temp. cúpula'),
  { key: 'observation', label: 'Observaciones', type: 'text' },
];

export const dischargeDetails = [
  time('quench_start', 'Apagado inicio'),
  time('quench_end', 'Apagado fin'),
  time('pull_start', 'Deshorne inicio'),
  time('pull_end', 'Deshorne fin'),
  temperature('temperature_before_open', 'Temp. antes de abrir'),
  temperature('temperature_at_open', 'Temp. al abrir'),
  temperature('floor_temperature', 'Temp. piso'),
];

// Toma solo los campos de la lista; lo vacío viaja como null y las horas como HH:mm.
export const pickDetails = (fields, source = {}) => fields.reduce((all, { key, type }) => {
  let value = source[key];
  if (value === undefined || value === '') value = null;
  if (type === 'time' && value) value = value.slice(0, 5);
  return { ...all, [key]: value };
}, {});
