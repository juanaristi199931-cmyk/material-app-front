import { http } from '../../helpers/http';

export default {
  list: (data) => http({
    url: `${process.env.URL_API}/vehicleType/list/${data.id}/${data.displayAll}`,
    method: 'GET',
  }),
  get: (id) => http({
    url: `${process.env.URL_API}/vehicleType/get/${id}`,
    method: 'GET',
  }),
  save: (data) => http({
    url: `${process.env.URL_API}/vehicleType/create`,
    method: 'POST',
    data,
  }),
  update: (data) => http({
    url: `${process.env.URL_API}/vehicleType/update/${data.id}`,
    method: 'PUT',
    data,
  }),
  delete: (id) => http({
    url: `${process.env.URL_API}/vehicleType/delete/${id}`,
    method: 'DELETE',
  }),
};
