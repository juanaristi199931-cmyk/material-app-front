import { openDB, deleteDB } from 'idb';
import { CustomError } from './CustomError';

const deleteDatabase = async (dbName) => {
  if (!('indexedDB' in window)) {
    throw new CustomError({
      text: 'Error en conexión con base dedatos local',
      detail: 'El navegador no soporta IndexedDB',
    });
  }

  try {
    await deleteDB(dbName, {
      blocked() {
        throw new CustomError({
          text: 'No se ha podido limpiar la base de datos local',
          detail: 'Por favor, cierre todas las demas ventanas que tengan la aplicación y actualice la ventanas actual',
        });
      },
    });

    return {
      data: {
        message: [
          {
            text: 'Base de datos local limpiada con éxito',
            detail: null,
          },
        ],
      },
    };
  } catch (error) {
    throw new CustomError({
      text: 'No se ha posido limpiar la base de datos local',
      detail: 'Hubo un problema en la operación',
    });
  }
};

const createTables = async (dbName, dbVersion) => {
  if (!('indexedDB' in window)) {
    throw new CustomError({
      text: 'Error en conexión con base dedatos local',
      detail: 'El navegador no soporta IndexedDB',
    });
  }

  try {
    const db = await openDB(dbName, dbVersion, {
      upgrade(upgradeDB) {
        const thirdsStore = upgradeDB.createObjectStore('thirds', { keyPath: 'id', autoIncrement: true });
        thirdsStore.createIndex('nit', 'nit', { unique: true });
        thirdsStore.createIndex('name', 'name', { unique: false });
        thirdsStore.createIndex('customer', 'customer', { unique: false });
        thirdsStore.createIndex('associated', 'associated', { unique: false });
        thirdsStore.createIndex('contractor', 'contractor', { unique: false });
        thirdsStore.createIndex('active', 'active', { unique: false });

        const materialsStore = upgradeDB.createObjectStore('materials', { keyPath: 'id', autoIncrement: true });
        materialsStore.createIndex('code', 'code', { unique: true });
        materialsStore.createIndex('name', 'name', { unique: true });
        materialsStore.createIndex('active', 'active', { unique: false });

        const yardsStore = upgradeDB.createObjectStore('yards', { keyPath: 'id', autoIncrement: true });
        yardsStore.createIndex('code', 'code', { unique: true });
        yardsStore.createIndex('name', 'name', { unique: true });
        yardsStore.createIndex('active', 'active', { unique: false });

        const vehicleTypeStore = upgradeDB.createObjectStore('vehicleTypes', { keyPath: 'id', autoIncrement: true });
        vehicleTypeStore.createIndex('code', 'code', { unique: true });
        vehicleTypeStore.createIndex('name', 'name', { unique: true });
        vehicleTypeStore.createIndex('active', 'active', { unique: false });

        const ticketsStore = upgradeDB.createObjectStore('tickets', { keyPath: 'id', autoIncrement: true });
        ticketsStore.createIndex('type', 'type', { unique: false });
        ticketsStore.createIndex('user', 'user', { unique: false });
        ticketsStore.createIndex('originYard', 'originYard', { unique: false });
        ticketsStore.createIndex('destinyYard', 'destinyYard', { unique: false });
        ticketsStore.createIndex('supplier', 'supplier', { unique: false });
        ticketsStore.createIndex('customer', 'customer', { unique: false });
        ticketsStore.createIndex('material', 'material', { unique: false });
        ticketsStore.createIndex('ashPercentage', 'ashPercentage', { unique: false });
        ticketsStore.createIndex('referralNumber', 'referralNumber', { unique: false });
        ticketsStore.createIndex('receiptNumber', 'receiptNumber', { unique: false });
        ticketsStore.createIndex('date', 'date', { unique: false });
        ticketsStore.createIndex('time', 'time', { unique: false });
        ticketsStore.createIndex('licensePlate', 'licensePlate', { unique: false });
        ticketsStore.createIndex('trailerNumber', 'trailerNumber', { unique: false });
        ticketsStore.createIndex('vehicleType', 'vehicleType', { unique: false });
        ticketsStore.createIndex('driverDocument', 'driverDocument', { unique: false });
        ticketsStore.createIndex('driverName', 'driverName', { unique: false });
        ticketsStore.createIndex('grossWeight', 'grossWeight', { unique: false });
        ticketsStore.createIndex('tareWeight', 'tareWeight', { unique: false });
        ticketsStore.createIndex('netWeight', 'netWeight', { unique: false });
        ticketsStore.createIndex('conveyorCompany', 'conveyorCompany', { unique: false });
        ticketsStore.createIndex('observation', 'observation', { unique: false });
        ticketsStore.createIndex('seals', 'seals', { unique: false });
        ticketsStore.createIndex('roundTrip', 'roundTrip', { unique: false });
        ticketsStore.createIndex('localCreatedAt', 'localCreatedAt', { unique: false });
        ticketsStore.createIndex('consecutive', 'consecutive', { unique: false });
        ticketsStore.createIndex('modified', 'modified', { unique: false });
        ticketsStore.createIndex('deleted', 'deleted', { unique: false });
        ticketsStore.createIndex('synchronized', 'synchronized', { unique: false });
      },
      blocking(currentDb) {
        console.log('Cediendo conexión: cerrando DB porque otra pestaña solicitó actualización/eliminación.');
        currentDb.close();
      },
      blocked() {
        console.warn('Creación en espera: Otra pestaña está bloqueando el proceso.');
      },
    });
    return db;
  } catch {
    throw new CustomError({
      text: 'No se pudo generar la base de datos local',
      detail: 'Por favor, actualice la ventana e intente nuevamente',
    });
  }
};

// TODO: ELIMIANAR ESTA FUNCION CUANDO TODO ESTE OK
/* const createTables1 = async (dbName, dbVersion) => new Promise((resolve, reject) => {
  if (!('indexedDB' in window)) {
    const response = {
      response: {
        data: {
          message: [
            {
              text: 'Error en conexión con bases de datos local',
              detail: 'Este navegador no soporta la generación de bases de datos locales',
            },
          ],
        },
      },
    };
    reject(response);
  } else {
    openDB(dbName, dbVersion, {
      upgrade(db) {
        const thirdsStore = db.createObjectStore('thirds', { keyPath: 'id', autoIncrement: true });
        thirdsStore.createIndex('nit', 'nit', { unique: true });
        thirdsStore.createIndex('name', 'name', { unique: false });
        thirdsStore.createIndex('customer', 'customer', { unique: false });
        thirdsStore.createIndex('associated', 'associated', { unique: false });
        thirdsStore.createIndex('contractor', 'contractor', { unique: false });
        thirdsStore.createIndex('active', 'active', { unique: false });

        const materialsStore = db.createObjectStore('materials', { keyPath: 'id', autoIncrement: true });
        materialsStore.createIndex('code', 'code', { unique: true });
        materialsStore.createIndex('name', 'name', { unique: true });
        materialsStore.createIndex('active', 'active', { unique: false });

        const yardsStore = db.createObjectStore('yards', { keyPath: 'id', autoIncrement: true });
        yardsStore.createIndex('code', 'code', { unique: true });
        yardsStore.createIndex('name', 'name', { unique: true });
        yardsStore.createIndex('active', 'active', { unique: false });

        const vehicleTypeStore = db.createObjectStore('vehicleTypes', { keyPath: 'id', autoIncrement: true });
        vehicleTypeStore.createIndex('code', 'code', { unique: true });
        vehicleTypeStore.createIndex('name', 'name', { unique: true });
        vehicleTypeStore.createIndex('active', 'active', { unique: false });

        const ticketsStore = db.createObjectStore('tickets', { keyPath: 'id', autoIncrement: true });
        ticketsStore.createIndex('type', 'type', { unique: false });
        ticketsStore.createIndex('user', 'user', { unique: false });
        ticketsStore.createIndex('originYard', 'originYard', { unique: false });
        ticketsStore.createIndex('destinyYard', 'destinyYard', { unique: false });
        ticketsStore.createIndex('supplier', 'supplier', { unique: false });
        ticketsStore.createIndex('customer', 'customer', { unique: false });
        ticketsStore.createIndex('material', 'material', { unique: false });
        ticketsStore.createIndex('ashPercentage', 'ashPercentage', { unique: false });
        ticketsStore.createIndex('referralNumber', 'referralNumber', { unique: false });
        ticketsStore.createIndex('receiptNumber', 'receiptNumber', { unique: false });
        ticketsStore.createIndex('date', 'date', { unique: false });
        ticketsStore.createIndex('time', 'time', { unique: false });
        ticketsStore.createIndex('licensePlate', 'licensePlate', { unique: false });
        ticketsStore.createIndex('trailerNumber', 'trailerNumber', { unique: false });
        ticketsStore.createIndex('vehicleType', 'vehicleType', { unique: false });
        ticketsStore.createIndex('driverDocument', 'driverDocument', { unique: false });
        ticketsStore.createIndex('driverName', 'driverName', { unique: false });
        ticketsStore.createIndex('grossWeight', 'grossWeight', { unique: false });
        ticketsStore.createIndex('tareWeight', 'tareWeight', { unique: false });
        ticketsStore.createIndex('netWeight', 'netWeight', { unique: false });
        ticketsStore.createIndex('conveyorCompany', 'conveyorCompany', { unique: false });
        ticketsStore.createIndex('observation', 'observation', { unique: false });
        ticketsStore.createIndex('seals', 'seals', { unique: false });
        ticketsStore.createIndex('roundTrip', 'roundTrip', { unique: false });
        ticketsStore.createIndex('localCreatedAt', 'localCreatedAt', { unique: false });
        ticketsStore.createIndex('consecutive', 'consecutive', { unique: false });
        ticketsStore.createIndex('modified', 'modified', { unique: false });
        ticketsStore.createIndex('deleted', 'deleted', { unique: false });
        ticketsStore.createIndex('synchronized', 'synchronized', { unique: false });
      },
    }).then((connection) => {
      resolve(connection);
    }).catch(() => {
      const response = {
        response: {
          data: {
            message: [
              {
                text: 'Error en conexión con bases de datos local',
                detail: 'No se han podido generar las tablas',
              },
            ],
          },
        },
      };
      reject(response);
    });
  }
}); */

const getType = (code) => {
  let type = '';
  switch (code) {
    case 'D':
      type = 'DESPACHO';
      break;
    case 'R':
      type = 'RECEPCIÓN';
      break;
    case 'C':
      type = 'COMPRA';
      break;
    case 'V':
      type = 'VENTA';
      break;
    default:
      type = '';
  }
  return type;
};

const abortTransactions = (tx) => {
  if (!tx) return;
  try {
    tx.abort();
  } catch (error) {
    console.error('Error aborting transaction:', error);
  }
};

export {
  deleteDatabase,
  createTables,
  getType,
  abortTransactions,
};
