const addOrSubtractDays = (date, days, operation, avoidUpperCurrentDate = false) => {
  const [day, month, year] = date.split('/');
  const result = new Date(year, month - 1, day);
  if (operation === 'A') {
    result.setDate(result.getDate() + days);
    if (avoidUpperCurrentDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      result.setHours(0, 0, 0, 0);
      if (result > today) {
        return `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
      }
    }
  }
  if (operation === 'S') {
    result.setDate(result.getDate() - days);
  }
  return `${String(result.getDate()).padStart(2, '0')}/${String(result.getMonth() + 1).padStart(2, '0')}/${result.getFullYear()}`;
};

export { addOrSubtractDays };
