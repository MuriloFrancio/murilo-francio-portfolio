export function mediaSrc(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return value;
  return `${import.meta.env.BASE_URL}${value.slice(1).split('/').map(encodeURIComponent).join('/')}`;
}

export function formatDate(date) {
  return date ? date.split('-').reverse().join('/') : 'Sem data';
}
