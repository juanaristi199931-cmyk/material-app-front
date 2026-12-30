import {
  createTables,
  getType,
} from './commonQueries';
import { CustomError } from './CustomError';

const dbName = 'material_control_db';
const dbVersion = 1;

const listTickets = async () => {
  let connection;
  try {
    connection = await createTables(dbName, dbVersion);
    const stores = ['tickets', 'materials', 'yards', 'thirds', 'vehicleTypes'];
    const tx = connection.transaction(stores, 'readonly');
    const ticketStore = tx.objectStore('tickets');
    const allTickets = await ticketStore.getAll();
    const tickets = allTickets.filter((element) => element.deleted === 0);

    if (tickets.length === 0) {
      throw new CustomError({
        text: 'No hay tiquetes locales para mostrar',
        detail: 'Si ya ha realizado registros el dia de hoy, sincronize la aplicación',
      });
    }

    const neededMaterials = new Set();
    const neededYards = new Set();
    const neededThirds = new Set();
    const neededVehicles = new Set();

    tickets.forEach((ticket) => {
      if (ticket.material !== undefined && ticket.material !== null) {
        neededMaterials.add(ticket.material);
      }
      if (ticket.vehicleType !== undefined && ticket.vehicleType !== null) {
        neededVehicles.add(ticket.vehicleType);
      }
      if (ticket.type === 'C' && ticket.supplier !== undefined && ticket.supplier !== null) {
        neededThirds.add(ticket.supplier);
      } else if (ticket.originYard !== undefined && ticket.originYard !== null) {
        neededYards.add(ticket.originYard);
      }
      if (ticket.type === 'V' && ticket.customer !== undefined && ticket.customer !== null) {
        neededThirds.add(ticket.customer);
      } else if (ticket.destinyYard !== undefined && ticket.destinyYard !== null) {
        neededYards.add(ticket.destinyYard);
      }
    });

    const fetchDictionary = async (storeName, idsSet) => {
      const store = tx.objectStore(storeName);
      const dictionary = {};
      const promises = [];

      idsSet.forEach((id) => {
        promises.push(
          store.get(id).then((record) => {
            if (record && record.name) {
              dictionary[id] = record.name;
            }
          }),
        );
      });
      await Promise.all(promises);
      return dictionary;
    };

    const [materialsDict, yardsDict, thirdsDict, vehiclesDict] = await Promise.all([
      fetchDictionary('materials', neededMaterials),
      fetchDictionary('yards', neededYards),
      fetchDictionary('thirds', neededThirds),
      fetchDictionary('vehicleTypes', neededVehicles),
    ]);

    const data = tickets.map((ticket) => {
      let originName = '';
      if (ticket.type === 'C') {
        originName = thirdsDict[ticket.supplier] || '';
      } else {
        originName = yardsDict[ticket.originYard] || '';
      }

      let destinyName = '';
      if (ticket.type === 'V') {
        destinyName = thirdsDict[ticket.customer] || '';
      } else {
        destinyName = yardsDict[ticket.destinyYard] || '';
      }

      return {
        ...ticket,
        type: getType(ticket.type),
        date: (ticket.date !== undefined && ticket.date !== null) ? ticket.date.split('-').reverse().join('/') : '',
        material: materialsDict[ticket.material] || '',
        originYard: originName,
        destinyYard: destinyName,
        vehicleTypes: vehiclesDict[ticket.vehicleType] || '',
      };
    });

    await tx.done;

    return {
      data: { data },
    };
  } catch (error) {
    if (error instanceof CustomError) {
      throw error;
    }
    throw new CustomError({
      text: 'No se han logrado cargar los tiquetes locales',
      detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

// TODO: elimianr
/* const listTickets = async () => new Promise((resolve, reject) => {
  createTables(dbName, dbVersion).then((connection) => {
    const tx = connection.transaction(['tickets', 'materials', 'yards', 'thirds', 'vehicleTypes'], 'readonly');
    const ticketStore = tx.objectStore('tickets');
    const materialStore = tx.objectStore('materials');
    const yardStore = tx.objectStore('yards');
    const thirdStore = tx.objectStore('thirds');
    const vehicleTypeStore = tx.objectStore('vehicleTypes');
    Promise.all([
      materialStore.getAll(),
      yardStore.getAll(),
      thirdStore.getAll(),
      ticketStore.getAll(),
      vehicleTypeStore.getAll(),
    ]).then((responses) => {
      const materials = responses[0];
      const yards = responses[1];
      const thirds = responses[2];
      const tickets = responses[3].filter((element) => element.deleted === 0);
      const vehicleTypes = responses[4];
      if (tickets.length === 0) {
        const response = {
          response: {
            data: {
              message: [
                {
                  text: 'No hay tiquetes para mostrar',
                  detail: 'Aún no ha registrado ningún tiquete',
                },
              ],
            },
          },
        };
        reject(response);
      } else {
        const data = tickets.map((ticket) => ({
          ...ticket,
          type: getType(ticket.type),
          date: ticket.date.split('-').reverse().join('/'),
          material: getMaterialName(materials, ticket.material),
          originYard: ticket.type === 'C' ? getThirdName(thirds, ticket.supplier) : getYardName(yards, ticket.originYard),
          destinyYard: ticket.type === 'V' ? getThirdName(thirds, ticket.customer) : getYardName(yards, ticket.destinyYard),
        }));
        const response = {
          data: {
            data,
          },
        };
        resolve(response);
      }
    }).catch(() => {
      const response = {
        response: {
          data: {
            message: [
              {
                text: 'Se ha presentado un error al cargar los tiquetes locales',
                detail: 'Se ha presentado un problema en la transacción con la base de datos',
              },
            ],
          },
        },
      };
      reject(response);
    }).finally(() => {
      connection.close();
    });
  }).catch(() => {
    const response = {
      response: {
        data: {
          message: [
            {
              text: 'Se ha presentado un error al cargar los tiquetes locales',
              detail: 'No se ha podido completar la operación',
            },
          ],
        },
      },
    };
    reject(response);
  });
}); */

const getTicket = async (id) => {
  let connection;

  try {
    connection = await createTables(dbName, dbVersion);
    const tx = connection.transaction(['tickets'], 'readonly');
    const ticketStore = tx.objectStore('tickets');
    const data = await ticketStore.get(id);

    await tx.done;

    if (!(data && data.deleted !== 1)) {
      throw new CustomError({
        text: 'El tiquete no existe',
        detail: 'Por favor recargue la página',
      });
    } else {
      const dateStr = (data.date !== undefined && data.date !== null)
        ? data.date.split('-').reverse().join('/')
        : '';
      const timeStr = (data.time !== undefined && data.time !== null) ? data.time : '';

      const formattedData = {
        ...data,
        dateTime: `${dateStr} ${timeStr}`.trim(),
      };
      return {
        data: {
          data: formattedData,
        },
      };
    }
  } catch (error) {
    if (error instanceof CustomError) {
      throw error;
    }
    throw new CustomError({
      text: 'No se ha podido obtener el tiquete local',
      detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

// TODO: eliminar
/* const getTicket = async (id) => new Promise((resolve, reject) => {
  createTables(dbName, dbVersion).then((connection) => {
    const tx = connection.transaction(['tickets'], 'readonly');
    const ticketStore = tx.objectStore('tickets');
    ticketStore.get(id).then((data) => {
      if (data && data.deleted !== 1) {
        data.dateTime = `${data.date.split('-').reverse().join('/')} ${data.time}`;
        const response = {
          data: {
            data,
          },
        };
        resolve(response);
      } else {
        const response = {
          response: {
            data: {
              message: [
                {
                  text: 'El tiquete no existe',
                  detail: 'Por favor recargue la página',
                },
              ],
            },
          },
        };
        reject(response);
      }
    }).catch(() => {
      const response = {
        response: {
          data: {
            message: [
              {
                text: 'Se ha presentado un inconveniente al obtener tiquete local',
                detail: 'Se ha presentado un error en la transacción con la base de datos',
              },
            ],
          },
        },
      };
      reject(response);
    }).finally(() => {
      connection.close();
    });
  }).catch(() => {
    const response = {
      response: {
        data: {
          message: [
            {
              text: 'Se ha presentado un inconveniente al obtener tiquete local',
              detail: 'No se ha podido completar la operación',
            },
          ],
        },
      },
    };
    reject(response);
  });
}); */

const saveTicket = async (ticketData) => {
  let connection;

  const ticket = { ...ticketData };

  try {
    connection = await createTables(dbName, dbVersion);
    const tx = connection.transaction(['tickets'], 'readwrite');
    const ticketStore = tx.objectStore('tickets');
    const isReferral = ticket.type === 'D' || ticket.type === 'V';
    const indexName = isReferral ? 'referralNumber' : 'receiptNumber';
    const targetValue = isReferral ? ticket.referralNumber : ticket.receiptNumber;
    let duplicate = null;
    if (targetValue !== undefined && targetValue !== null) {
      const ticketIndex = ticketStore.index(indexName);
      duplicate = await ticketIndex.get(targetValue);
    }
    if (duplicate) {
      tx.abort();
      const typeText = getType(duplicate.type).toLowerCase();
      const labelText = duplicate.type === 'D' || duplicate.type === 'V' ? 'remisión' : 'recibo';
      throw new CustomError({
        text: 'No se ha podido crear el tiquete local',
        detail: `Ya existe un tiquete de ${typeText} con el número de ${labelText} "${targetValue}"`,
      });
    } else {
      if ('id' in ticket) {
        delete ticket.id;
      }
      await ticketStore.add({
        ...ticket,
        deleted: 0,
        synchronized: 0,
        modified: 1,
      });

      await tx.done;

      return {
        data: {
          message: [
            {
              text: 'Tiquete registrado con éxito',
              detail: null,
            },
          ],
        },
      };
    }
  } catch (error) {
    if (error instanceof CustomError) {
      throw error;
    }
    throw new CustomError({
      text: 'Error al registrar el tiquete',
      detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

// TODO: delete
/* const saveTicket = async (ticket) => new Promise((resolve, reject) => {
  createTables(dbName, dbVersion).then((connection) => {
    const tx = connection.transaction(['tickets'], 'readwrite');
    const ticketStore = tx.objectStore('tickets');
    ticketStore.getAll().then((results) => {
      const exists = results.filter((result) => ((ticket.type === 'D' || ticket.type === 'V' ? ticket.referralNumber : ticket.receiptNumber) === (ticket.type === 'D' || ticket.type === 'V' ? result.referralNumber : result.receiptNumber)));
      if (exists.length === 0) {
        delete ticket.id;
        ticketStore.add({
          ...ticket,
          deleted: 0,
          synchronized: 0,
          modified: 1,
        });
        tx.done.then(() => {
          const response = {
            data: {
              message: [
                {
                  text: 'Tiquete registrado con éxito',
                  detail: null,
                },
              ],
            },
          };
          resolve(response);
        }).catch(() => {
          const response = {
            response: {
              data: {
                message: [
                  {
                    text: 'Error al registrar el tiquete',
                    detail: 'Se ha presentado un error en la transacción con la base de datos',
                  },
                ],
              },
            },
          };
          reject(response);
        }).finally(() => {
          connection.close();
        });
      } else {
        const response = {
          response: {
            data: {
              message: [
                {
                  text: 'Error al registrar el tiquete',
                  detail: `Ya existe un tiquete de ${ticket.type === 'D'
                    ? 'despacho' : (ticket.type === 'R'
                      ? 'recepción' : (ticket.type === 'C'
                        ? 'compra' : 'venta'
                      )
                    )
                  } con el número de ${ticket.type === 'D' || ticket.type === 'V' ? 'remisión' : 'recibo'} "${ticket.type === 'D' || ticket.type === 'V' ? ticket.referralNumber : ticket.receiptNumber}"`,
                },
              ],
            },
          },
        };
        reject(response);
      }
    }).catch(() => {
      const response = {
        response: {
          data: {
            message: [
              {
                text: 'Error al validar tiquetes para registro',
                detail: 'Se ha presentado un error en la transacción con la base de datos',
              },
            ],
          },
        },
      };
      reject(response);
    }).finally(() => {
      connection.close();
    });
  }).catch((e) => {
    reject(e);
  });
}); */

const updateTicket = async (ticketData) => {
  let connection;
  const ticket = { ...ticketData };
  try {
    connection = await createTables(dbName, dbVersion);
    const tx = connection.transaction(['tickets'], 'readwrite');
    const ticketStore = tx.objectStore('tickets');
    const existingData = await ticketStore.get(ticket.id);

    if (!existingData || existingData.deleted === 1) {
      throw new CustomError({
        text: 'No se ha podido actualizar el tiquete',
        detail: 'El tiquete no existe',
      });
    }

    const isReferral = ticket.type === 'D' || ticket.type === 'V';
    const indexName = isReferral ? 'referralNumber' : 'receiptNumber';
    const targetValue = isReferral ? ticket.referralNumber : ticket.receiptNumber;

    let duplicate = null;
    if (targetValue !== undefined && targetValue !== null) {
      const ticketIndex = ticketStore.index(indexName);
      duplicate = await ticketIndex.get(targetValue);
    }

    if (duplicate && duplicate.id !== ticket.id && duplicate.deleted !== 1) {
      tx.abort();
      const typeText = getType(duplicate.type).toLowerCase();
      const labelText = duplicate.type === 'D' || duplicate.type === 'V' ? 'remisión' : 'recibo';
      throw new CustomError({
        text: 'No se ha podido actualizar el tiquete',
        detail: `Ya existe un tiquete de ${typeText} con el número de ${labelText} "${targetValue}"`,
      });
    }

    const updatedData = {
      ...existingData,
      ...ticket,
      modified: 1,
    };

    await ticketStore.put(updatedData);
    await tx.done;

    return {
      data: {
        message: [
          {
            text: 'Tiquete actualizado con éxito',
            detail: '',
          },
        ],
      },
    };
  } catch (error) {
    if (error instanceof CustomError) {
      throw error;
    }
    throw new CustomError({
      text: 'No se ha podido obtener el tiquete',
      detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

// TODO: ELIMINAR
/* const updateTicket = async (ticket) => new Promise((resolve, reject) => {
  createTables(dbName, dbVersion).then((connection) => {
    const tx = connection.transaction(['tickets'], 'readwrite');
    const ticketStore = tx.objectStore('tickets');
    ticketStore.get(ticket.id).then((data) => {
      if (data && data.deleted !== 1) {
        ticketStore.getAll().then((results) => {
          const exists = results.filter((result) => (((ticket.type === 'D' || ticket.type === 'V' ? ticket.referralNumber : ticket.receiptNumber) === (ticket.type === 'D' || ticket.type === 'V' ? result.referralNumber : result.receiptNumber)) && result.id !== ticket.id && result.deleted !== 1));
          if (exists.length === 0) {
            data.type = ticket.type;
            data.originYard = ticket.originYard;
            data.destinyYard = ticket.destinyYard;
            data.supplier = ticket.supplier;
            data.customer = ticket.customer;
            data.material = ticket.material;
            data.ashPercentage = ticket.ashPercentage;
            data.receiptNumber = ticket.receiptNumber;
            data.referralNumber = ticket.referralNumber;
            data.date = ticket.date;
            data.time = ticket.time;
            data.licensePlate = ticket.licensePlate;
            data.trailerNumber = ticket.trailerNumber;
            data.vehicleType = ticket.vehicleType;
            data.driverName = ticket.driverName;
            data.driverDocument = ticket.driverDocument;
            data.grossWeight = ticket.grossWeight;
            data.tareWeight = ticket.tareWeight;
            data.netWeight = ticket.netWeight;
            data.conveyorCompany = ticket.conveyorCompany;
            data.observation = ticket.observation;
            data.seals = ticket.seals;
            data.roundTrip = ticket.roundTrip;
            data.modified = 1;
            ticketStore.put(data);
            tx.done.then(() => {
              const response = {
                data: {
                  message: [
                    {
                      text: 'Tiquete actualizado con éxito',
                      detail: '',
                    },
                  ],
                },
              };
              resolve(response);
            }).catch(() => {
              const response = {
                response: {
                  data: {
                    message: [
                      {
                        text: 'Error al actualizar el tiquete',
                        detail: 'Se ha presentado un error en la transacción con la base de datos',
                      },
                    ],
                  },
                },
              };
              reject(response);
            }).finally(() => {
              connection.close();
            });
          } else {
            const response = {
              response: {
                data: {
                  message: [
                    {
                      text: 'Error al actualizar el tiquete',
                      detail: `Ya existe un tiquete de ${ticket.type === 'D'
                        ? 'despacho' : (ticket.type === 'R'
                          ? 'recepción' : (ticket.type === 'C'
                            ? 'compra' : 'venta'
                          )
                        )
                      } con el número de ${ticket.type === 'D' || ticket.type === 'V' ? 'remisión' : 'recibo'} "${ticket.type === 'D' || ticket.type === 'V' ? ticket.referralNumber : ticket.receiptNumber}"`,
                    },
                  ],
                },
              },
            };
            reject(response);
          }
        }).catch(() => {
          const response = {
            response: {
              data: {
                message: [
                  {
                    text: 'Error al registrar validar tiquetes para registro',
                    detail: 'Se ha presentado un error en la transacción con la base de datos',
                  },
                ],
              },
            },
          };
          reject(response);
        }).finally(() => {
          connection.close();
        });
      } else {
        const response = {
          response: {
            data: {
              message: [
                {
                  text: 'Advertencia al actualizar el tiquete',
                  detail: 'El tiquete no existe',
                },
              ],
            },
          },
        };
        reject(response);
      }
    }).catch(() => {
      const response = {
        response: {
          data: {
            message: [
              {
                text: 'Se ha presentado un inconveniente al obtener tiquete local',
                detail: 'Se ha presentado un error en la transacción con la base de datos',
              },
            ],
          },
        },
      };
      reject(response);
    }).finally(() => {
      connection.close();
    });
  }).catch(() => {
    const response = {
      response: {
        data: {
          message: [
            {
              text: 'Se ha presentado un inconveniente al obtener tiquete local',
              detail: 'No se ha podido completar la operación',
            },
          ],
        },
      },
    };
    reject(response);
  });
}); */

const deleteTicket = async (id) => {
  let connection;

  try {
    connection = await createTables(dbName, dbVersion);
    const tx = connection.transaction(['tickets'], 'readwrite');
    const ticketStore = tx.objectStore('tickets');
    const existingData = await ticketStore.get(id);

    if (!existingData) {
      throw new CustomError({
        text: 'No se ha podido eliminar el tiquete',
        detail: 'El tiquete no existe',
      });
    } else {
      const updatedData = {
        ...existingData,
        deleted: 1,
        modified: 1,
      };

      await ticketStore.put(updatedData);
      await tx.done;

      return {
        data: {
          message: [
            {
              text: 'Tiquete eliminado con éxito',
              detail: null,
            },
          ],
        },
      };
    }
  } catch (error) {
    if (error instanceof CustomError) {
      throw error;
    }
    throw new CustomError({
      text: 'No se ha podido elimianr el tiquete',
      detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

// TODO: delete
/* const deleteTicket = async (id) => new Promise((resolve, reject) => {
  createTables(dbName, dbVersion).then((connection) => {
    try {
      const tx = connection.transaction(['tickets'], 'readwrite');
      const ticketStore = tx.objectStore('tickets');
      ticketStore.get(id).then((data) => {
        if (data) {
          data.deleted = 1;
          data.modified = 1;
          ticketStore.put(data);
          const response = {
            data: {
              message: [
                {
                  text: 'Tiquete eliminado con éxito',
                  detail: null,
                },
              ],
            },
          };
          resolve(response);
        } else {
          const response = {
            response: {
              data: {
                message: [
                  {
                    text: 'Advertencia al eliminar el tiquete',
                    detail: 'El tiquete no existe',
                  },
                ],
              },
            },
          };
          reject(response);
        }
      }).catch(() => {
        const response = {
          response: {
            data: {
              message: [
                {
                  text: 'Se ha presentado un inconveniente al obtener tiquete local',
                  detail: 'Se ha presentado un error en la transacción con la base de datos',
                },
              ],
            },
          },
        };
        reject(response);
      });
    } catch (e) {
      const response = {
        response: {
          data: {
            message: [
              {
                text: 'Se ha presentado un inconveniente al obtener tiquete local',
                detail: 'No se ha podido completar la operación',
              },
            ],
          },
        },
      };
      reject(response);
    }
  }).catch((e) => {
    reject(e);
  });
}); */

export {
  listTickets,
  saveTicket,
  getTicket,
  updateTicket,
  deleteTicket,
};
