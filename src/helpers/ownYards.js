// El servidor solo acepta registros hechos desde un patio permitido. Aquí se ofrecen los mismos.
const sides = {
  ticket: { origin: ['D', 'V'], destiny: ['R', 'C'] },
  rate: { origin: ['V'], destiny: ['C'] },
};

// true si ese lado debe ser un patio propio según el tipo de tiquete o de tarifa.
export const mustBeOwn = (kind, side, type) => sides[kind][side].includes(type);
