export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhone(phone: string): boolean {
  return /^\+?[\d\s-()]{7,15}$/.test(phone);
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function isValidPostalCode(code: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(code);
}

export function isValidPassword(password: string, minLength = 6): boolean {
  return password.length >= minLength;
}
