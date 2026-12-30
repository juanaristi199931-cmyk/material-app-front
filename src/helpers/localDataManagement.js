import {
  createTables,
  deleteDatabase,
  // abortTransactions,
} from './commonQueries';
import { CustomError } from './CustomError';

const dbName = 'material_control_db';
const dbVersion = 1;

const setData = async (data) => {
  let db;
  try {
    db = await createTables(dbName, dbVersion);
    const stores = [
      'thirds',
      'materials',
      'yards',
      'vehicleTypes',
      'tickets',
    ];

    const tx = db.transaction(stores, 'readwrite');

    try {
      const materialStore = tx.objectStore('materials');
      const yardStore = tx.objectStore('yards');
      const thirdStore = tx.objectStore('thirds');
      const ticketStore = tx.objectStore('tickets');
      const vehicleTypeStore = tx.objectStore('vehicleTypes');
      const operations = [];

      data.materials.forEach((element) => {
        operations.push(materialStore.add(element));
      });

      data.yards.forEach((element) => {
        operations.push(yardStore.add(element));
      });

      data.thirds.forEach((element) => {
        operations.push(thirdStore.add(element));
      });

      data.vehicleTypes.forEach((element) => {
        operations.push(vehicleTypeStore.add(element));
      });

      data.tickets.forEach((element) => {
        operations.push(
          ticketStore.add({
            ...element,
            modified: 0,
            deleted: 0,
            synchronized: 1,
          }),
        );
      });

      await tx.done;

      return {
        data: {
          message: [
            {
              text: 'Datos locales almacenados con éxito',
              detail: null,
            },
          ],
        },
      };
    } catch {
      tx.abort();
      throw new CustomError({
        text: 'No se ha completado la transacción de datos locales',
        detail: 'Contacte con un administrador',
      });
    }
  } catch (error) {
    if (error instanceof CustomError) {
      throw error;
    } else {
      throw new CustomError({
        text: 'Se ha presentado un problema al registrar los datos',
        detail: 'Contacte con un administrador',
      });
    }
  } finally {
    if (db) {
      db.close();
    }
  }
};

// TODO: liminar esta funcion luego de probar
/* const setData = async (data) => {
  let connection;
  let tx;
  try {
    if (!data || Object.keys(data).length === 0) {
      throw new CustomError({
        text: 'Error al guardar datos locales',
        detail: 'No se ha proporcionado data',
      });
    }

    connection = await createTables(dbName, dbVersion);

    tx = connection.transaction(
      [
        'materials',
        'yards',
        'thirds',
        'tickets',
        'vehicleTypes',
      ],
      'readwrite',
    );

    const materialStore = tx.objectStore('materials');
    const yardStore = tx.objectStore('yards');
    const thirdStore = tx.objectStore('thirds');
    const ticketStore = tx.objectStore('tickets');
    const vehicleTypeStore = tx.objectStore('vehicleTypes');

    const operations = [];

    data.materials.forEach((element) => {
      operations.push(materialStore.add(element));
    });

    data.yards.forEach((element) => {
      operations.push(yardStore.add(element));
    });

    data.thirds.forEach((element) => {
      operations.push(thirdStore.add(element));
    });

    data.vehicleTypes.forEach((element) => {
      operations.push(vehicleTypeStore.add(element));
    });

    data.tickets.forEach((element) => {
      operations.push(
        ticketStore.add({
          ...element,
          modified: 0,
          deleted: 0,
          synchronized: 1,
        }),
      );
    });

    await Promise.all(operations);
    await tx.done;

    return {
      data: {
        message: [
          {
            text: 'Datos locales almacenados con éxito',
            detail: null,
          },
        ],
      },
    };
  } catch {
    abortTransactions(tx);
    throw new CustomError({
      text: 'No se ha completado la transacción de datos locales',
      detail: 'Contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
}; */

const getData = async () => {
  let connection;
  try {
    connection = await createTables(dbName, dbVersion);
    const tx = connection.transaction(['tickets'], 'readonly');
    const ticketStore = tx.objectStore('tickets');
    const results = await ticketStore.getAll();
    const data = results
      .filter((result) => result.modified === 1 && !(result.synchronized === 0 && result.deleted === 1))
      .map((element) => ({
        ...element,
        id: element.synchronized !== 0 ? element.id : null,
      }));
    await tx.done;
    const response = {
      data: {
        data,
      },
    };
    return response;
  } catch {
    throw new CustomError({
      text: 'No se ha podido obtener los datos locales',
      detail: 'Por favor, intente nuevamente',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

/* const getData = async () => new Promise((resolve, reject) => {
  createTables(dbName, dbVersion).then((connection) => {
    const tx = connection.transaction(['tickets'], 'readonly');
    const ticketStore = tx.objectStore('tickets');
    ticketStore.getAll().then((results) => {
      const data = results.filter((result) => (result.modified === 1 && !(result.synchronized === 0 && result.deleted === 1)));
      data.forEach((element) => {
        element.id = element.synchronized !== 0 ? element.id : null;
      });
      const response = {
        data: {
          data,
        },
      };
      resolve(response);
    }).catch(() => {
      const response = {
        response: {
          data: {
            message: [
              {
                text: 'No se han logrado cargar los datos locales',
                detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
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
              text: 'No se han logrado cargar los datos locales',
              detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
            },
          ],
        },
      },
    };
    reject(response);
  });
}); */

const listLocalThirds = async (thirdsParam) => {
  let connection;

  const allowedThirdsIds = thirdsParam
    ? new Set(thirdsParam.toString().split(',').map((id) => id.trim()))
    : new Set();

  try {
    connection = await createTables(dbName, dbVersion);

    const tx = connection.transaction(['thirds'], 'readonly');
    const thirdStore = tx.objectStore('thirds');

    const results = await thirdStore.getAll();

    const data = results.filter((result) => {
      const isResultActive = result.active === 1;
      const idStr = (result.id !== undefined && result.id !== null) ? result.id.toString() : '';
      const isIncludedInParam = allowedThirdsIds.has(idStr);
      return isResultActive || isIncludedInParam;
    });

    await tx.done;

    if (data.length === 0) {
      throw new CustomError({
        text: 'No hay terceros locales para mostrar',
        detail: 'Por favor, sincronize la aplicación',
      });
    } else {
      return {
        data: { data },
      };
    }
  } catch (error) {
    throw new CustomError({
      text: 'No se han logrado cargar los terceros locales',
      detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

// TODO: eLIMINAR
/* const listLocalThirds = async (thirds) => new Promise((resolve, reject) => {
  thirds = thirds !== undefined && thirds !== null ? thirds.toString().split(',') : [];
  createTables(dbName, dbVersion).then((connection) => {
    const tx = connection.transaction(['thirds'], 'readonly');
    const thirdStore = tx.objectStore('thirds');
    thirdStore.getAll().then((results) => {
      const data = results.filter((result) => (result.active === 1 || thirds.includes(result.id)));
      if (data.length > 0) {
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
                  text: 'No hay terceros locales para mostrar',
                  detail: 'Por favor sincronice la aplicación',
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
                text: 'No se han logrado cargar los terceros locales',
                detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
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
              text: 'No se han logrado cargar los terceros locales',
              detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
            },
          ],
        },
      },
    };
    reject(response);
  });
}); */

const listLocalMaterials = async (materialsParam) => {
  let connection;

  const allowedMaterialsIds = materialsParam
    ? new Set(materialsParam.toString().split(',').map((id) => id.trim()))
    : new Set();

  try {
    connection = await createTables(dbName, dbVersion);
    const tx = connection.transaction(['materials'], 'readonly');
    const materialStore = tx.objectStore('materials');
    const results = await materialStore.getAll();
    const data = results.filter((result) => {
      const isResultActive = result.active === 1;
      const idStr = (result.id !== undefined && result.id !== null) ? result.id.toString() : '';
      const isIncludedInParam = allowedMaterialsIds.has(idStr);
      return isResultActive || isIncludedInParam;
    });

    await tx.done;

    if (data.length === 0) {
      throw new CustomError({
        text: 'No hay materiales locales para mostrar',
        detail: 'Por favor, sincronize la aplicación',
      });
    } else {
      return {
        data: { data },
      };
    }
  } catch {
    throw new CustomError({
      text: 'No se han logrado cargar los materiales locales',
      detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

// TODO: ELIMINAR
/* const listLocalMaterials = async (materials) => new Promise((resolve, reject) => {
  materials = materials !== undefined && materials !== null ? materials.toString().split(',') : [];
  createTables(dbName, dbVersion).then((connection) => {
    const tx = connection.transaction(['materials'], 'readonly');
    const materialStore = tx.objectStore('materials');
    materialStore.getAll().then((results) => {
      const data = results.filter((result) => result.active === 1 || materials.includes(result.id));
      if (data.length > 0) {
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
                  text: 'No hay materiales locales para mostrar',
                  detail: 'Por favor sincronice la aplicación',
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
                text: 'No se han logrado cargar los materiales locales',
                detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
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
              text: 'No se han logrado cargar los materiales locales',
              detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
            },
          ],
        },
      },
    };
    reject(response);
  });
}); */

const listLocalYards = async (yardsParam) => {
  let connection;

  const allowedYardsIds = yardsParam
    ? new Set(yardsParam.toString().split(',').map((id) => id.trim()))
    : new Set();
  console.log(allowedYardsIds);
  try {
    connection = await createTables(dbName, dbVersion);
    const tx = connection.transaction(['yards'], 'readonly');
    const yardStore = tx.objectStore('yards');
    const results = await yardStore.getAll();
    const data = results.filter((result) => {
      const isResultActive = result.active === 1;
      const idStr = (result.id !== undefined && result.id !== null) ? result.id.toString() : '';
      const isIncludedInParam = allowedYardsIds.has(idStr);
      return isResultActive || isIncludedInParam;
    });

    await tx.done;

    if (data.length === 0) {
      throw new CustomError({
        text: 'No hay terceros patios locales para mostrar',
        detail: 'Por favor, sincronize la aplicación',
      });
    } else {
      return {
        data: { data },
      };
    }
  } catch {
    throw new CustomError({
      text: 'No se han logrado cargar los patios locales',
      detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

// TODO: eliminar
/* const listLocalYards = async (yards) => new Promise((resolve, reject) => {
  yards = yards !== undefined && yards !== null ? yards.toString().split(',') : [];
  createTables(dbName, dbVersion).then((connection) => {
    const tx = connection.transaction(['yards'], 'readonly');
    const yardStore = tx.objectStore('yards');
    yardStore.getAll().then((results) => {
      const data = results.filter((result) => result.active === 1 || yards.includes(result.id));
      if (data.length > 0) {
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
                  text: 'No hay patios locales para mostrar',
                  detail: 'Por favor sincronice la aplicación',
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
                text: 'No se han logrado cargar los patios locales',
                detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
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
              text: 'Se ha presentado un inconveniente al cargar los patios locales',
              detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
            },
          ],
        },
      },
    };
    reject(response);
  });
}); */

const listLocalVehicleTypes = async (vehicleTypesParam) => {
  let connection;

  const allowedVehicleTypesIds = vehicleTypesParam
    ? new Set(vehicleTypesParam.toString().split(',').map((id) => id.trim()))
    : new Set();

  try {
    connection = await createTables(dbName, dbVersion);

    const tx = connection.transaction(['vehicleTypes'], 'readonly');
    const vehicleTypeStore = tx.objectStore('vehicleTypes');
    const results = await vehicleTypeStore.getAll();
    const data = results.filter((result) => {
      const isResultActive = result.active === 1;
      const idStr = (result.id !== undefined && result.id !== null) ? result.id.toString() : '';
      const isIncludedInParam = allowedVehicleTypesIds.has(idStr);
      return isResultActive || isIncludedInParam;
    });

    await tx.done;

    if (data.length === 0) {
      throw new CustomError({
        text: 'No hay tipos de vehículo locales para mostrar',
        detail: 'Por favor, sincronize la aplicación',
      });
    } else {
      return {
        data: { data },
      };
    }
  } catch (e) {
    if (e instanceof CustomError) {
      throw (e);
    }
    throw new CustomError({
      text: 'No se han logrado cargar los tipos de vehículo locales',
      detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
    });
  } finally {
    if (connection) {
      connection.close();
    }
  }
};

// TODO: eliminar
/* const listLocalVehicleTypes = async (vehicleTypes) => new Promise((resolve, reject) => {
  vehicleTypes = vehicleTypes !== undefined && vehicleTypes !== null ? vehicleTypes.toString().split(',') : [];
  createTables(dbName, dbVersion).then((connection) => {
    const tx = connection.transaction(['vehicleTypes'], 'readonly');
    const vehicleTypeStore = tx.objectStore('vehicleTypes');
    vehicleTypeStore.getAll().then((results) => {
      const data = results.filter((result) => result.active === 1 || vehicleTypes.includes(result.id));
      if (data.length > 0) {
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
                  text: 'No hay tipos de vehículo locales para mostrar',
                  detail: 'Por favor sincronice la aplicación',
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
                text: 'No se han logrado cargar los tipos de vehículo locales',
                detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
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
              text: 'Se ha presentado un inconveniente al cargar los tipos de vehículo locales',
              detail: 'Por favor, sincronice la aplicación y si el error persiste, contacte con un administrador',
            },
          ],
        },
      },
    };
    reject(response);
  });
}); */

const clearLocaleDatabase = async () => {
  try {
    const response = await deleteDatabase(dbName);
    return response;
  } catch {
    throw new CustomError({
      text: 'No se ha podido limpiar la base de datos local',
      detail: 'Se ha presentado un inconveniente en la solicitud de limpieza de base de datos locales',
    });
  }
};

export {
  setData,
  getData,
  listLocalThirds,
  listLocalMaterials,
  listLocalYards,
  listLocalVehicleTypes,
  clearLocaleDatabase,
};
