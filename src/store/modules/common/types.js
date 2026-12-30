export default {
  PATH: '@module/common',
  actions: {
    SIGN_IN: '@actions/signin',
    REFRESH_SESSION: '@actions/refreshSession',
    SIGN_OUT: '@actions/signout',
  },
  getters: {
  },
  mutations: {
    SET_STATUS_SIGN: '@mutations/SetStatusSign',
    SET_RESPONSE_MESSAGES: '@mutations/setResponseMessages',
    SET_PERMISSIONS: '@mutations/setPermissions',
    SET_MENU: '@mutations/setMenu',
    SET_YARDS: '@mutations/setYards',
    SET_CHANGE_YARD: '@mutations/setChangeYard',
    SET_CURRENT_YARD: '@mutations/setCurrentYard',
    SET_LIST_YARDS: '@mutations/setListYards',
    SET_NAME: '@mutations/setName',
    SET_DOCUMENT: '@mutations/setDocument',
    SET_TOKEN: '@mutations/setToken',
    SET_ROLES: '@mutations/setRoles',
    SET_USER: '@mutations/setUser',
  },
};
