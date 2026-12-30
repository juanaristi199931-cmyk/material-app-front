import types from './types';
import authApi from '../../../api/auth/authApi';

const setSession = (commit, {
  user, permissions, menu, roles,
}) => {
  commit(types.mutations.SET_PERMISSIONS, permissions);
  commit(types.mutations.SET_MENU, menu);
  commit(types.mutations.SET_YARDS, user.yards);
  commit(types.mutations.SET_CHANGE_YARD, user.changeYard);
  commit(types.mutations.SET_CURRENT_YARD, user.currentYard);
  commit(types.mutations.SET_LIST_YARDS, user.listYards);
  commit(types.mutations.SET_USER, user.user);
  commit(types.mutations.SET_DOCUMENT, user.document);
  commit(types.mutations.SET_NAME, user.name);
  commit(types.mutations.SET_ROLES, roles);
};

export default {
  async [types.actions.SIGN_IN]({ commit }, payload) {
    try {
      const response = await authApi.signin(payload);
      commit(types.mutations.SET_STATUS_SIGN, true);
      setSession(commit, response.data);
      commit(types.mutations.SET_TOKEN, response.data.token);
    } catch (error) {
      if (error.message !== 'Network Error') {
        commit(types.mutations.SET_STATUS_SIGN, false);
        commit(types.mutations.SET_RESPONSE_MESSAGES, error.response.data.message);
      } else {
        commit(types.mutations.SET_RESPONSE_MESSAGES, [
          {
            text: 'Error de red',
            detail: 'Intente conectarse a otra red de internet',
          },
        ]);
      }
    }
  },
  // Trae el menú y los permisos vigentes. Sin conexión se sigue con lo guardado.
  // Devuelve false solo si la sesión ya no existe.
  async [types.actions.REFRESH_SESSION]({ commit }) {
    try {
      setSession(commit, (await authApi.session()).data);
      return true;
    } catch (error) {
      return !(error.response && error.response.status === 401);
    }
  },
  async [types.actions.SIGN_OUT]({ commit }) {
    try {
      await authApi.signout();
      commit(types.mutations.SET_STATUS_SIGN, true);
      commit(types.mutations.SET_PERMISSIONS, []);
      commit(types.mutations.SET_MENU, []);
      commit(types.mutations.SET_YARDS, []);
      commit(types.mutations.SET_CHANGE_YARD, []);
      commit(types.mutations.SET_USER, '');
      commit(types.mutations.SET_DOCUMENT, '');
      commit(types.mutations.SET_NAME, '');
      commit(types.mutations.SET_TOKEN, '');
      commit(types.mutations.SET_ROLES, []);
    } catch (error) {
      if (error.message !== 'Network Error') {
        if (error.response.status && error.response.status === 401) {
          commit(types.mutations.SET_STATUS_SIGN, true);
          commit(types.mutations.SET_PERMISSIONS, []);
          commit(types.mutations.SET_MENU, []);
          commit(types.mutations.SET_YARDS, []);
          commit(types.mutations.SET_USER, '');
          commit(types.mutations.SET_DOCUMENT, '');
          commit(types.mutations.SET_NAME, '');
          commit(types.mutations.SET_TOKEN, '');
          commit(types.mutations.SET_ROLES, []);
        } else {
          commit(types.mutations.SET_STATUS_SIGN, false);
          commit(types.mutations.SET_RESPONSE_MESSAGES, error.response.data.message);
        }
      } else {
        commit(types.mutations.SET_RESPONSE_MESSAGES, [
          {
            text: 'Error de red',
            detail: 'Intente conectarse a otra red de internet',
          },
        ]);
      }
    }
  },
};
