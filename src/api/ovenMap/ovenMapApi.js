import { http } from '../../helpers/http';

export default {
  list: () => http({
    url: `${process.env.URL_API}/ovenMap/list`,
    method: 'GET',
  }),
  charge: (data) => http({
    url: `${process.env.URL_API}/ovenMap/charge`,
    method: 'POST',
    data,
  }),
  discharge: (data) => http({
    url: `${process.env.URL_API}/ovenMap/discharge`,
    method: 'POST',
    data,
  }),
  state: (data) => http({
    url: `${process.env.URL_API}/ovenMap/state`,
    method: 'POST',
    data,
  }),
};
