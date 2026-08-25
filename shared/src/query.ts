export const getQueryParam = (key: string) => {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(key);
};

export const appendQueryParam = (url: string, key: string, value: string | number) => {
  const nextUrl = new URL(url, window.location.origin);
  nextUrl.searchParams.set(key, String(value));
  return `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`;
};
