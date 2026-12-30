import { http } from '../../helpers/http';

const post = (action) => (rates) => http({
  url: `${process.env.URL_API}/rateBulk/${action}`,
  method: 'POST',
  data: { rates },
});

export default {
  check: post('check'),
  create: post('create'),
};
