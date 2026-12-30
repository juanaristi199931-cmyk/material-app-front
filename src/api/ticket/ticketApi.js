import { http } from '../../helpers/http';

export default {
  fetchForTable: (data) => http({
    url: `${process.env.URL_API}/ticket/fetchForTable/${data.type}/${data.startDate}/${data.finalDate}/${data.originYard}/${data.destinyYard}/${data.supplier}/${data.customer}/${data.material}/${data.number}`,
    method: 'GET',
    data,
  }),
  list: (data) => http({
    url: `${process.env.URL_API}/ticket/list`,
    method: 'GET',
    data,
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/ticket/get/${id}`,
    method: 'GET',
  }),
  save: (data) => http({
    url: `${process.env.URL_API}/ticket/create`,
    method: 'POST',
    data,
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/ticket/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/ticket/delete/${id}`,
    method: 'DELETE',
  }),
  getDataByReferralNumber: (referralNumber) => http({
    url: `${process.env.URL_API}/ticket/getDataByReferralNumber/${referralNumber}`,
    method: 'GET',
  }),
};
