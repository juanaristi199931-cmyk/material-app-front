import { http } from '../../helpers/http';

export default {
  list: (data) => http({
    url: `${process.env.URL_API}/user/list/${data.displayAll}`,
    method: 'GET',
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/user/get/${id}`,
    method: 'GET',
  }),
  save: (data) => http({
    url: `${process.env.URL_API}/user/create`,
    method: 'POST',
    data,
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/user/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/user/delete/${id}`,
    method: 'DELETE',
  }),
  updateProfile: (data) => http({
    url: `${process.env.URL_API}/user/updateProfile/${data.id}`,
    method: 'PUT',
    data,
  }),
};
