import { http } from '../../helpers/http';

export default {
  list: () => http({
    url: `${process.env.URL_API}/production/list`,
    method: 'GET',
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/production/get/${id}`,
    method: 'GET',
  }),
  save: (data) => http({
    url: `${process.env.URL_API}/production/create`,
    method: 'POST',
    data,
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/production/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/production/delete/${id}`,
    method: 'DELETE',
  }),
};
