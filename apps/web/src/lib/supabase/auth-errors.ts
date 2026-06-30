const authErrorMessages: Record<string, string> = {
  'Invalid login credentials': 'Invalid email or password. Please try again.',
  'Email not confirmed': 'Please confirm your email address before signing in.',
  'User already registered': 'An account with this email already exists.',
  'Password should be at least 6 characters': 'Password must be at least 6 characters.',
  'Invalid email': 'Please enter a valid email address.',
  'Rate limit exceeded': 'Too many attempts. Please try again later.',
  'Unauthorized': 'You need to sign in to access this page.',
  'User not found': 'No account found with this email.',
  'Email link is invalid or has expired': 'This link is invalid or has expired. Please request a new one.',
  'Token has expired or is invalid': 'Your session has expired. Please sign in again.',
  'Invalid refresh token': 'Session expired. Please sign in again.',
  'bad code_verifier': 'Invalid verification code. Please try again.',
  'Auth session missing': 'Session not found. Please sign in again.',
  'Database error': 'A database error occurred. Please try again.',
  'new_password does not meet security requirements': 'Password must be at least 6 characters.',
};

export function getAuthErrorMessage(error: unknown): string {
  if (!error) return '';

  if (typeof error === 'string') return authErrorMessages[error] ?? error;

  if (error instanceof Error) {
    return authErrorMessages[error.message] ?? error.message;
  }

  return 'An unexpected error occurred. Please try again.';
}
