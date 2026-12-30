import { http } from '../../helpers/http';

const url = `${process.env.URL_API}/ovenTemperature`;

export default {
  list: (yard) => http({ url: `${url}/list${yard ? `/${yard}` : ''}`, method: 'GET' }),
  saveOvens: (data) => http({ url: `${url}/ovens`, method: 'POST', data }),
  saveFlues: (data) => http({ url: `${url}/flues`, method: 'POST', data }),
  deleteReading: (type, id) => http({ url: `${url}/delete/${type}/${id}`, method: 'DELETE' }),
};
