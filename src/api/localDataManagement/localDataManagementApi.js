import {
  setData,
  getData,
  listLocalThirds,
  listLocalMaterials,
  listLocalYards,
  listLocalVehicleTypes,
  clearLocaleDatabase,
} from '../../helpers/localDataManagement';

export default {
  setData: (data) => setData(data),
  getData: () => getData(),
  listLocalThirds: (data) => listLocalThirds(data),
  listLocalMaterials: (data) => listLocalMaterials(data),
  listLocalYards: (data) => listLocalYards(data),
  listLocalVehicleTypes: (data) => listLocalVehicleTypes(data),
  clearLocaleDatabase: (data) => clearLocaleDatabase(data),
};
