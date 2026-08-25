export const setCookie = (name, value, days = 7) => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
  window.dispatchEvent(new CustomEvent('cookie:changed', { detail: { name, value } }));
};

export const getCookie = (name) => {
  return document.cookie.split('; ').reduce((r, v) => {
    const parts = v.split('=');
    return parts[0].trim() === name ? decodeURIComponent(parts[1] || '') : r;
  }, '');
};

export const initCookies = () => {
  if (!getCookie('currency')) {
    setCookie('currency', 'USD');
  }
  if (!getCookie('cartSessionId')) {
    const randomId = 'SESSION_' + Math.random().toString(36).substring(2, 9).toUpperCase();
    setCookie('cartSessionId', randomId);
  }
};

export const formatCurrency = (amount, currencyCode) => {
  const code = currencyCode || getCookie('currency') || 'USD';
  const num = Number(amount) || 0;
  switch (code) {
    case 'EUR':
      return `€${(num * 0.92).toFixed(2)}`;
    case 'GBP':
      return `£${(num * 0.78).toFixed(2)}`;
    case 'USD':
    default:
      return `$${num.toFixed(2)}`;
  }
};
