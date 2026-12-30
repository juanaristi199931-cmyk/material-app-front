import { http } from '../../helpers/http';
import { printReport } from '../../helpers/printReport';

export default {
  movements: (data) => http({
    url: `${process.env.URL_API}/report/movements/${data.movement}/${data.startDate}/${data.finalDate}/${data.originYard}/${data.destinyYard}/${data.material}/${data.fetchAll}`,
    method: 'GET',
  }),
  productions: (data) => http({
    url: `${process.env.URL_API}/report/productions/${data.startDate}/${data.finalDate}/${data.material}`,
    method: 'GET',
  }),
  yardStock: (data) => http({
    url: `${process.env.URL_API}/report/yardStock/${data.date}`,
    method: 'GET',
  }),
  completeTransfers: (data) => http({
    url: `${process.env.URL_API}/report/completeTransfers/${data.startDate}/${data.finalDate}/${data.originYard}/${data.destinyYard}`,
    method: 'GET',
  }),
  uncompleteTransfers: (data) => http({
    url: `${process.env.URL_API}/report/uncompleteTransfers/${data.startDate}/${data.finalDate}/${data.originYard}/${data.destinyYard}`,
    method: 'GET',
  }),
  unbilledPurchases: (data) => http({
    url: `${process.env.URL_API}/report/unbilledPurchases/${data.startDate}/${data.finalDate}/${data.supplier}/${data.material}`,
    method: 'GET',
  }),
  unbilledSales: (data) => http({
    url: `${process.env.URL_API}/report/unbilledSales/${data.startDate}/${data.finalDate}/${data.customer}/${data.material}`,
    method: 'GET',
  }),
  unbilledFreights: (data) => http({
    url: `${process.env.URL_API}/report/unbilledFreights/${data.startDate}/${data.finalDate}/${data.conveyorCompany}/${data.material}`,
    method: 'GET',
  }),
  detaileds: (data) => http({
    url: `${process.env.URL_API}/report/detaileds/${data.movement}/${data.startDate}/${data.finalDate}/${data.originYard}/${data.destinyYard}/${data.material}/${data.fetchAll}`,
    method: 'GET',
  }),
  adjustmentsByDate: (data) => http({
    url: `${process.env.URL_API}/report/adjustmentsByDate/${data.startDate}/${data.finalDate}`,
    method: 'GET',
  }),
  generatePrintDocument(data, fileName) {
    printReport(data, fileName);
  },
};
