export const ADMIN_EMAILS = [
  'fetanetdarioglu@gmail.com',
  'resenlegal@gmail.com'
];

export const isAdminEmail = (email: string | null | undefined): boolean => {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
};

const ADMIN_SESSION_HINT_KEY = 'resen_admin_session';

export const hasAdminSessionHint = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const pathname = window.location.pathname || '';
    const search = window.location.search || '';
    return (
      pathname.startsWith('/resen-gate') ||
      search.includes('admin=true') ||
      window.localStorage.getItem(ADMIN_SESSION_HINT_KEY) === '1'
    );
  } catch {
    return false;
  }
};

export const setAdminSessionHint = (active: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    if (active) {
      window.localStorage.setItem(ADMIN_SESSION_HINT_KEY, '1');
    } else {
      window.localStorage.removeItem(ADMIN_SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage access restrictions
  }
};
