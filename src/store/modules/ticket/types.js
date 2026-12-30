export default {
  PATH: '@module/ticket',
  actions: {
    FETCH_TICKETS_FOR_TABLE: '@actions/fetchTicketsForTable',
    LIST_TICKETS: '@actions/listTickets',
    GET_TICKET: '@actions/getTicket',
    SAVE_TICKET: '@actions/saveTicket',
    UPDATE_TICKET: '@actions/updateTicket',
    DELETE_TICKET: '@actions/deleteTicket',
    GET_DATA_BY_REFERRAL_NUMBER: '@actions/getDataByReferralNumber',
  },
  getters: {
  },
  mutations: {
    SET_TICKETS: '@mutations/setTickets',
    SET_TICKET: '@mutations/setTicket',
    SET_STATUS: '@mutations/setStatus',
    SET_TICKET_REFERRAL_DATA: '@mutations/setTicketReferralData',
    SET_RESPONSE_MESSAGES: '@mutations/setResponseMessages',
  },
};
