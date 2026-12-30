export default () => {
  if (process.env.APP_ENV !== 'test') {
    return;
  }

  const faviconHref = `icons-test/favicon.svg?v=${process.env.LATEST_VERSION_APP || 'test'}`;

  document.querySelectorAll('link[rel*="icon"]').forEach((node) => node.remove());

  const link = document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/svg+xml';
  link.href = faviconHref;
  document.head.appendChild(link);
};
