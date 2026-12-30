import types from './types';

export default {
  [types.mutations.SET_VEHICLE_TYPES](state, payload) {
    state.vehicleTypes = payload;
  },
  [types.mutations.SET_VEHICLE_TYPE](state, payload) {
    state.vehicleType = payload;
  },
  [types.mutations.SET_STATUS](state, payload) {
    state.status = payload;
  },
  [types.mutations.SET_RESPONSE_MESSAGES](state, payload) {
    state.responseMessages = payload;
  },
};
