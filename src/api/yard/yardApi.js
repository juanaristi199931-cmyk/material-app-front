import { http } from '../../helpers/http';

export default {
  list: (data) => http({
    url: `${process.env.URL_API}/yard/list/${data.id}/${data.displayAll}/${data.getSpecific}`,
    method: 'GET',
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/yard/get/${id}`,
    method: 'GET',
  }),
  save: (data) => http({
    url: `${process.env.URL_API}/yard/create`,
    method: 'POST',
    data,
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/yard/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/yard/delete/${id}`,
    method: 'DELETE',
  }),
};
