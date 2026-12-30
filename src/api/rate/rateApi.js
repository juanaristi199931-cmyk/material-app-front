import { http } from '../../helpers/http';

export default {
  list: (data) => http({
    url: `${process.env.URL_API}/rate/list`,
    method: 'GET',
    data,
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/rate/get/${id}`,
    method: 'GET',
  }),
  save: (data) => http({
    url: `${process.env.URL_API}/rate/create`,
    method: 'POST',
    data,
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/rate/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/rate/delete/${id}`,
    method: 'DELETE',
  }),
  approve: (data) => http({
    url: `${process.env.URL_API}/rate/approve`,
    method: 'POST',
    data,
  }),
  removeApproval: (id, reason) => http({
    url: `${process.env.URL_API}/rate/removeApproval/${id}`,
    method: 'PUT',
    data: { reason },
  }),
  history: (id) => http({
    url: `${process.env.URL_API}/rate/history/${id}`,
    method: 'GET',
  }),
};
