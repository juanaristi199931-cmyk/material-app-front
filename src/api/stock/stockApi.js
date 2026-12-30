import { http } from '../../helpers/http';

export default {
  list: () => http({
    url: `${process.env.URL_API}/stock/list`,
    method: 'GET',
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/stock/get/${id}`,
    method: 'GET',
  }),
  save: (data) => http({
    url: `${process.env.URL_API}/stock/create`,
    method: 'POST',
    data,
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/stock/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/stock/delete/${id}`,
    method: 'DELETE',
  }),
};
