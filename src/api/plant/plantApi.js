import { http } from '../../helpers/http';

const url = `${process.env.URL_API}/plant`;
const post = (path) => (data) => http({ url: `${url}/${path}`, method: 'POST', data });
const remove = (path) => (id) => http({ url: `${url}/${path}/${id}`, method: 'DELETE' });

export default {
  list: (yard) => http({ url: `${url}/list${yard ? `/${yard}` : ''}`, method: 'GET' }),
  saveBatterie: post('batterie'),
  deleteBatterie: remove('batterie'),
  createOvens: post('ovens'),
  saveOven: post('oven'),
  deleteOven: remove('oven'),
  saveFlue: post('flue'),
  deleteFlue: remove('flue'),
  saveSettings: post('settings'),
};
