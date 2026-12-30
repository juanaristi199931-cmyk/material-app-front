import { http } from '../../helpers/http';

export default {
  synchronize: (data) => http({
    url: `${process.env.URL_API}/synchronization/synchronize`,
    method: 'POST',
    data,
  }),
};
