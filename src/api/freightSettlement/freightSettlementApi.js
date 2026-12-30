import { http } from '../../helpers/http';
import { printFreightSettlement } from '../../helpers/printSettlements';

export default {
  list: (data) => http({
    url: `${process.env.URL_API}/freightSettlement/list`,
    method: 'GET',
    data,
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/freightSettlement/get/${id}`,
    method: 'GET',
  }),
  getTickets: (data) => http({
    url: `${process.env.URL_API}/freightSettlement/getTickets/${data.startDate}/${data.finalDate}/${data.third}`,
    method: 'GET',
  }),
  settleTickets: (data) => http({
    url: `${process.env.URL_API}/freightSettlement/settle`,
    method: 'POST',
    data,
  }),
  addInformation: (data) => http({
    url: `${process.env.URL_API}/freightSettlement/addInformation/${data.id}`,
    method: 'PUT',
    data,
  }),
  validateMovements: (id) => http({
    url: `${process.env.URL_API}/freightSettlement/validateMovements/${id}`,
    method: 'GET',
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/freightSettlement/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  print: (id) => http({
    url: `${process.env.URL_API}/freightSettlement/print/${id}`,
    method: 'GET',
  }),
  getSettledTickets: (id) => http({
    url: `${process.env.URL_API}/freightSettlement/getSettledTickets/${id}`,
    method: 'GET',
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/freightSettlement/delete/${id}`,
    method: 'DELETE',
  }),
  generatePrintDocument(data) {
    printFreightSettlement(data);
  },
};
