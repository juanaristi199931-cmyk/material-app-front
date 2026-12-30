const formatDecimal = (value, blur, decimalLenght, defaultValue) => {
  let returnValue;
  if (value === null || value === undefined || value.toString().trim() === '') {
    returnValue = blur === true ? defaultValue : '';
  } else {
    value = value.toString().trim();
    value = value.replace(/,/g, '');
    value = value.replace(/[^0-9.-]/g, '');
    value = value.replace(/-/g, '');
    const parts = value.split('.');
    let integerPart = parts[0] || '0';
    let decimalPart = parts.length > 1 ? parts[1] : null;
    if (integerPart === '') {
      integerPart = '0';
    }
    integerPart = integerPart.replace(/^0+(?=\d)/, '');
    if (decimalPart !== null) {
      decimalPart = decimalPart.substring(0, decimalLenght);
    }
    if (blur === true) {
      integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      decimalPart = (decimalPart || '').padEnd(decimalLenght, '0');
    }
    value = decimalPart !== null ? `${integerPart}.${decimalPart}` : integerPart;
    returnValue = value;
  }
  return returnValue;
};

/* const formatDecimal1 = (value, blur) => {
  value = normalize(value);
  if (value === '' || value === null || value === undefined) {
    value = '0';
  } else {
    value = value.toString().replaceAll(',', '');
    value = value.replace(/\.+/g, '.');
    const arrayValue = value.split('.');
    const rightValue = arrayValue[1] ? `.${arrayValue[1]}` : '';
    value = `${parseFloat(arrayValue[0])}${rightValue}`;
  }
  let returnValue = '';
  if (value === '.' || value === '0.') {
    returnValue = '0.';
  } else {
    value = value === null || value.toString().trim() === '' || value.toString().trim() === '-' ? 0 : value;
    value = value.toString().replace(/[^0-9.-]/g, '');
    value = value.toString();
    if (value === null || value === '' || parseFloat(value) === 0) {
      returnValue = 0;
    } else {
      value = value.substring(0, 2) === '0.' ? value : value.replace(/^0+/, '');
      value = value.replace(/[^0-9.-]/g, '');
      value = parseFloat(value) < 0 ? (parseFloat(value) * -1) : value;
      const [val] = value.toString().match(/^-?\d+(?:\.\d{0,2})?/);
      value = val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      returnValue = value;
    }
  }
  if (
    blur === true
    && returnValue !== ''
    && returnValue !== null
    && returnValue !== 0
    && returnValue.slice(-1) === '.'
  ) {
    returnValue += '00';
  }
  return returnValue;
}; */

export { formatDecimal };
