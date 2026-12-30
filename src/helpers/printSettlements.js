import JsPDF from 'jspdf';
import 'jspdf-autotable';
import branding from '../config/branding';

const getStandardTest = (number) => {
  if (branding.isTestEnv) {
    return `Documento generado en ambiente de pruebas. Liquidación N° ${number}. No tiene validez comercial.${'\n'}`;
  }
  return `Al facturar, por favor citar la liquidación N° ${number}; \
  si tiene alguna duda u objeción, por favor comunicarla antes de emitir la factura. \
  La factura debe ser enviada al correo facturas@flamecolombia.com, este debe contener el \
  xml de validación de la factura electrónica.${'\n'}`;
};

/** Números de las tarifas aplicadas. Sin número: se liquidó antes de exigir tarifa aprobada. */
const appliedRates = (tickets) => {
  const rates = [...new Set(tickets.map((ticket) => ticket.rateId).filter(Boolean))].sort((a, b) => a - b);
  return rates.length ? `Tarifas aplicadas: ${rates.join(', ')}` : '';
};

const addPrintHeader = (doc, currentDate, title) => {
  if (branding.isTestEnv) {
    doc.setDrawColor(46, 125, 50);
    doc.setLineWidth(0.02);
    doc.rect(0.72, 0.60, 1.88976, 0.629921);
    doc.setFontSize(12);
    doc.setFont('Helvetica', 'bold');
    doc.setTextColor(46, 125, 50);
    doc.text('PRUEBAS YPS', 1.665, 0.96, { align: 'center' });
    doc.setTextColor(0, 0, 0);
  } else if (branding.printLogo) {
    const img = new Image();
    img.src = branding.printLogo;
    doc.addImage(img, 'png', 0.72, 0.60, 1.88976, 0.629921);
  }
  doc.setFontSize(10.40);
  doc.setTextColor(0, 0, 0);
  doc.setFont('Helvetica', 'bold');
  doc.text(2.7, 0.71, branding.companyName);
  doc.setFontSize(6.40);
  if (branding.companyNit) {
    doc.text(2.7, 0.86, branding.companyNit);
  }
  doc.text(8.65, 1.04, 'Fecha de impresión:');
  doc.text(9.59, 1.04, currentDate);
  doc.text(4.63, 1.29, title);
};

const printMaterialSettlement = (data) => {
  const stringFullDate = (new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', hour12: false }).format(new Date())).replace(',', '');
  const arrayFullDate = stringFullDate.split(' ');
  let arrayDate = arrayFullDate[0].split('/');
  arrayDate = arrayDate.map((x) => x.padStart(2, '0'));
  const currentDate = `${arrayDate[0]}/${arrayDate[1]}/${arrayDate[2]}`;
  const doc = new JsPDF('l', 'in', [11, 8.5]);
  addPrintHeader(doc, currentDate, 'LIQUIDACIÓN DE MATERIAL');
  doc.text(0.7, 1.55, 'TERCERO');
  doc.setFont('Helvetica', 'normal');
  doc.text(1.42, 1.55, data.third.substring(0, 100), {
    maxWidth: 4,
    fillColor: [45, 2, 54],
  });
  doc.setFont('Helvetica', 'bold');
  doc.text(5.5, 1.55, 'LIQUIDACION N°');
  doc.setFont('Helvetica', 'normal');
  doc.text(6.49, 1.55, data.consecutive);
  doc.setFont('Helvetica', 'bold');
  doc.text(7.98, 1.55, 'FECHA');
  doc.setFont('Helvetica', 'normal');
  doc.text(8.58, 1.55, data.date);
  doc.setFont('Helvetica', 'bold');
  doc.text(0.7, 1.8, `MATERIALES ENTREGADOS ENTRE EL ${data.startDate} Y ${data.finalDate}`);
  const itemsToTable = data.tickets.map((item) => [
    item.date,
    item.referralNumber,
    item.receiptNumber,
    item.licensePlate,
    item.originYard,
    item.destinyYard,
    item.materialName,
    item.materialWeightSettled,
    item.unitValue,
    item.materialSettlementNetValue,
  ]);
  itemsToTable.push([...Array.from({ length: 11 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  }))]);
  itemsToTable.push([...Array.from({ length: 4 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'TOTAL VIAJES',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'right',
    },
  }, {
    content: data.tickets.length,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'center',
    },
  }, {
    content: 'SUBTOTAL',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, {
    content: data.subtotalAmount,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
    },
  }, {
    content: data.subtotalSettlement,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'right',
      textColor: [0, 0, 0],
    },
  }]);
  itemsToTable.push([...Array.from({ length: 4 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'F. CONVERSION',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'right',
    },
  }, {
    content: data.conversionFactor,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'center',
    },
  }, {
    content: 'REGALIAS',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, {
    content: data.subtotalRoyaltiesWeight,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: data.unitRoyalties,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: data.royalties,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }]);
  itemsToTable.push([...Array.from({ length: 6 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'IVA',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, {
    content: data.IVAPercentage,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: data.IVASubtotal,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }]);
  itemsToTable.push([...Array.from({ length: 6 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'RETEFUENTE',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, {
    content: data.retentionsPercentage,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: data.retentions,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }]);
  itemsToTable.push([...Array.from({ length: 6 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'RETEICA',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, {
    content: data.ICARetentionsPercentage,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: data.ICARetentions,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }]);
  itemsToTable.push([...Array.from({ length: 6 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'TOTAL',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, ...Array.from({ length: 2 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: data.totalSettle,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'right',
      textColor: [0, 0, 0],
    },
  }]);
  itemsToTable.push([...Array.from({ length: 11 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  }))]);
  doc.autoTable({
    startX: 1.5,
    startY: 2,
    theme: 'striped',
    head: [
      [
        { content: 'Fecha', styles: { halign: 'left' } },
        { content: 'N. Remisión', styles: { halign: 'left' } },
        { content: 'N. Recibo', styles: { halign: 'left' } },
        { content: 'Placa', styles: { halign: 'left' } },
        { content: 'P. Origen / Proveedor', styles: { halign: 'left' } },
        { content: 'P. Destino / Cliente', styles: { halign: 'left' } },
        { content: 'Material', styles: { halign: 'left' } },
        { content: 'Cantidad', styles: { halign: 'right' } },
        { content: 'Val. Unitario', styles: { halign: 'right' } },
        { content: 'Val. Total', styles: { halign: 'right' } },
      ],
    ],
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
    },
    bodyStyles: { halign: 'left' },
    columnStyles: {
      0: { cellWidth: 0.5 },
      1: { minCellWidth: 0.6 },
      2: { minCellWidth: 0.5 },
      3: { minCellWidth: 0.3 },
      4: { minCellWidth: 1.2 },
      5: { minCellWidth: 1.2 },
      6: { minCellWidth: 0.7 },
      7: { minCellWidth: 0.4, halign: 'right' },
      8: { minCellWidth: 0.6, halign: 'right' },
      9: { minCellWidth: 0.5, halign: 'right' },
    },
    styles: {
      font: 'helvetica',
      fontSize: 6.3,
      cellPadding: 0.02,
      overflow: 'linebreak',
    },
    body: itemsToTable,
  });
  // Add separate table to prevent column width mismatch due to colspan greater than 1
  doc.autoTable({
    startX: 1.5,
    startY: doc.lastAutoTable.finalY,
    theme: 'striped',
    showHead: 'never',
    body: [[{
      content: 'Observaciones:',
      colSpan: 2,
      styles: {
        fontStyle: 'bold',
        halign: 'left',
        cellPadding: 0.02,
        cellWidth: 'wrap',
      },
    }, {
      content: [`${getStandardTest(data.consecutive)}\n${data.observation || ''}`, appliedRates(data.tickets)].filter(Boolean).join('\n'),
      styles: {
        cellPadding: 0.02,
        overflow: 'linebreak',
      },
    }]],
    styles: {
      font: 'helvetica',
      fontSize: 6.3,
    },
  });
  doc.save(`${data.consecutive} - ${data.third.replace('/', '').substring(0, 80)}.pdf`);
};

const printFreightSettlement = (data) => {
  const stringFullDate = (new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short', hour12: false }).format(new Date())).replace(',', '');
  const arrayFullDate = stringFullDate.split(' ');
  let arrayDate = arrayFullDate[0].split('/');
  arrayDate = arrayDate.map((x) => x.padStart(2, '0'));
  const currentDate = `${arrayDate[0]}/${arrayDate[1]}/${arrayDate[2]}`;
  const doc = new JsPDF('l', 'in', [11, 8.5]);
  addPrintHeader(doc, currentDate, 'LIQUIDACIÓN DE FLETES');
  doc.text(0.7, 1.55, 'TERCERO');
  doc.setFont('Helvetica', 'normal');
  doc.text(1.42, 1.55, data.third.substring(0, 100), {
    maxWidth: 4,
  });
  doc.setFont('Helvetica', 'bold');
  doc.text(5.5, 1.55, 'LIQUIDACION N°');
  doc.setFont('Helvetica', 'normal');
  doc.text(6.49, 1.55, data.consecutive);
  doc.setFont('Helvetica', 'bold');
  doc.text(7.98, 1.55, 'FECHA');
  doc.setFont('Helvetica', 'normal');
  doc.text(8.58, 1.55, data.date);
  doc.setFont('Helvetica', 'bold');
  doc.text(0.7, 1.8, `SERVICIOS PRESTADOS ENTRE EL ${data.startDate} Y ${data.finalDate}`);
  const itemsToTable = data.tickets.map((item) => [
    item.date,
    item.referralNumber,
    item.receiptNumber,
    item.licensePlate,
    item.originYard,
    item.destinyYard,
    item.roundTrip,
    item.materialName,
    item.freightWeightSettled,
    item.unitValue,
    item.freightSettlementNetValue,
  ]);

  itemsToTable.push(
    Array.from({ length: 11 }, () => ({
      content: '',
      colSpan: 1,
      styles: {
        cellPadding: 0,
      },
    })),
  );
  itemsToTable.push([...Array.from({ length: 5 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'TOTAL VIAJES',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'right',
    },
  }, {
    content: data.tickets.length,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'center',
    },
  }, {
    content: 'SUBTOTAL',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, {
    content: data.subtotalAmount,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'left',
    },
  }, {
    content: data.subtotalSettlement,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'right',
      textColor: [0, 0, 0],
    },
  }]);
  itemsToTable.push([...Array.from({ length: 7 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'IVA',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, {
    content: data.IVAPercentage,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: '',
    colSpan: 1,
  }, {
    content: data.IVASubtotal,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }]);
  itemsToTable.push([...Array.from({ length: 7 }, () => ({
    content: '',
    styles: {
      colSpan: 1,
      cellPadding: 0,
    },
  })), {
    content: 'RETEFUENTE',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, {
    content: data.retentionsPercentage,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'left',
    },
  }, {
    content: data.retentions,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }]);
  itemsToTable.push([...Array.from({ length: 7 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'RETEICA',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, {
    content: data.ICARetentionsPercentage,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }, {
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'left',
    },
  }, {
    content: data.ICARetentions,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      halign: 'right',
    },
  }]);
  itemsToTable.push([...Array.from({ length: 7 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: 'TOTAL',
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'left',
    },
  }, ...Array.from({ length: 2 }, () => ({
    content: '',
    colSpan: 1,
    styles: {
      cellPadding: 0,
    },
  })), {
    content: data.totalSettle,
    colSpan: 1,
    styles: {
      cellPadding: 0.02,
      fontStyle: 'bold',
      halign: 'right',
      textColor: [0, 0, 0],
    },
  }]);
  itemsToTable.push(
    Array.from({ length: 11 }, () => ({
      content: '',
      colSpan: 1,
      styles: {
        cellPadding: 0,
      },
    })),
  );
  doc.autoTable({
    startX: 1.5,
    startY: 2,
    theme: 'striped',
    head: [[
      { content: 'Fecha', styles: { halign: 'left' } },
      { content: 'N. Referencia', styles: { halign: 'left' } },
      { content: 'N. Recibo', styles: { halign: 'left' } },
      { content: 'Placa', styles: { halign: 'left' } },
      { content: 'P. Origen / Proveedor', styles: { halign: 'left' } },
      { content: 'P. Destino / Cliente', styles: { halign: 'left' } },
      { content: 'V. Redondo', styles: { halign: 'center' } },
      { content: 'Material', styles: { halign: 'left' } },
      { content: 'Cantidad', styles: { halign: 'right' } },
      { content: 'Val. Unitario', styles: { halign: 'right' } },
      { content: 'Val. Total', styles: { halign: 'right' } },
    ]],
    headStyles: {
      fillColor: [255, 255, 255],
      textColor: [0, 0, 0],
    },
    bodyStyles: {
      halign: 'left',
      cellPadding: 0.02,
    },
    columnStyles: {
      0: { cellWidth: 0.5 },
      1: { minCellWidth: 0.6 },
      2: { minCellWidth: 0.5 },
      3: { minCellWidth: 0.3 },
      4: { minCellWidth: 1.2 },
      5: { minCellWidth: 1.2 },
      6: { cellWidth: 0.6, halign: 'center' },
      7: { minCellWidth: 0.7 },
      8: {
        halign: 'right',
        minCellWidth: 0.4,
      },
      9: {
        halign: 'right',
        minCellWidth: 0.6,
      },
      10: {
        halign: 'right',
        minCellWidth: 0.5,
      },
    },
    styles: {
      font: 'helvetica',
      fontSize: 6.3,
      cellPadding: 0.02,
      overflow: 'linebreak',
    },
    body: itemsToTable,
  });
  // Add separate table to prevent column width mismatch due to colspan greater than 1
  doc.autoTable({
    startX: 1.5,
    startY: doc.lastAutoTable.finalY,
    theme: 'striped',
    showHead: 'never',
    body: [[{
      content: 'Observaciones:',
      colSpan: 2,
      styles: {
        fontStyle: 'bold',
        halign: 'left',
        cellPadding: 0.02,
        cellWidth: 'wrap',
      },
    }, {
      content: [`${getStandardTest(data.consecutive)}\n${data.observation || ''}`, appliedRates(data.tickets)].filter(Boolean).join('\n'),
      styles: {
        cellPadding: 0.02,
        overflow: 'linebreak',
      },
    }]],
    styles: {
      font: 'helvetica',
      fontSize: 6.3,
    },
  });
  doc.save(`${data.consecutive} - ${data.third.replace('/', '').substring(0, 80)}.pdf`);
};

export {
  printMaterialSettlement,
  printFreightSettlement,
};
