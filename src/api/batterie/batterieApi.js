import { http } from '../../helpers/http';

export default {
  list: () => http({
    url: `${process.env.URL_API}/batterie/list`,
    method: 'GET',
  }),
  listId: (id) => http({
    url: `${process.env.URL_API}/batterie/list/${id}`,
    method: 'GET',
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/batterie/get/${id}`,
    method: 'GET',
  }),
  save: (data) => http({
    url: `${process.env.URL_API}/batterie/create`,
    method: 'POST',
    data,
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/batterie/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/batterie/delete/${id}`,
    method: 'DELETE',
  }),
};
