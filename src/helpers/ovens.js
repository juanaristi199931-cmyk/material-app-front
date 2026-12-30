// Las fechas del servidor y las de los formularios son hora de Colombia: se comparan como texto, sin zona.
const toMs = (date, time) => new Date(`${date}T${(time || '00:00:00').slice(0, 8)}Z`).getTime();

const round = (value) => Math.round(value * 100) / 100;

const errorText = (error, fallback) => {
  if (!error.response) return `${fallback} Revise la conexión.`;
  const { message } = error.response.data || {};
  return Array.isArray(message) && message[0] ? message[0].detail || message[0].text : fallback;
};

export { toMs, round, errorText };
