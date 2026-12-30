import { http } from '../../helpers/http';

export default {
  list: (data) => http({
    url: `${process.env.URL_API}/adjustment/list/${data.origin}`,
    method: 'GET',
    data,
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/adjustment/get/${id}`,
    method: 'GET',
  }),
  save: (data) => http({
    url: `${process.env.URL_API}/adjustment/create`,
    method: 'POST',
    data,
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/adjustment/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/adjustment/delete/${id}`,
    method: 'DELETE',
  }),
  saveMixOrRiddle: (data) => http({
    url: `${process.env.URL_API}/adjustment/createFromProccess`,
    method: 'POST',
    data,
  }),
  listMixOrRiddle: (data) => http({
    url: `${process.env.URL_API}/adjustment/listProccess/${data.startDate}/${data.endDate}/${data.origin}/${data.yard}`,
    method: 'GET',
    data,
  }),
  deleteMixOrRiddle: (uuid) => http({
    url: `${process.env.URL_API}/adjustment/deleteProccess/${uuid}`,
    method: 'DELETE',
  }),
};
