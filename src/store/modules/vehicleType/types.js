export default {
  PATH: '@module/vehicleTypes',
  actions: {
    LIST_VEHICLE_TYPES: '@actions/listVehicleTypes',
    GET_VEHICLE_TYPE: '@actions/getVehicleType',
    SAVE_VEHICLE_TYPE: '@actions/saveVehicleType',
    UPDATE_VEHICLE_TYPE: '@actions/updateVehicleType',
    DELETE_VEHICLE_TYPE: '@actions/deleteVehicleType',
  },
  getters: {
  },
  mutations: {
    SET_VEHICLE_TYPES: '@mutations/setVehicleTypes',
    SET_VEHICLE_TYPE: '@mutations/setVehicleType',
    SET_STATUS: '@mutations/setStatus',
    SET_RESPONSE_MESSAGES: '@mutations/setResponseMessages',
  },
};
