const isTestEnv = process.env.APP_ENV === 'test';

export default {
  isTestEnv,
  environmentLabel: 'ENTORNO DE PRUEBAS',
  logoCircle: isTestEnv
    ? require('../assets/logo-test-circle.svg')
    : require('../assets/logo-circle.png'),
  logoRectangle: isTestEnv
    ? require('../assets/logo-test-rectangle.svg')
    : require('../assets/logo-rectangle.png'),
  printLogo: isTestEnv
    ? null
    : require('../assets/logo-red-white16mmx18mm.png'),
  companyName: isTestEnv ? 'ENTORNO DE PRUEBAS' : 'FLAME COLOMBIA S.A.S',
  companyNit: isTestEnv ? '' : 'Nit: 901703487-9',
};
