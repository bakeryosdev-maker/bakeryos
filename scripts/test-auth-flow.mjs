// Test script to trace the auth cookie flow
// Run: node scripts/test-auth-flow.mjs

import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { CookieJar } from 'tough-cookie';
import { wrapper } from 'supertest-cookiejar';

const SUPABASE_URL = 'https://zdozlpkpzvimiarcqcgh.supabase.co';
const ANON_KEY = 'sb_publishable_DowCLpegF-6zsNLWnLupLA_OZrjyIRv';

console.log('=== Step 1: Sign in with password ===');

// Simulate browser client sign-in
const browserClient = createClient(SUPABASE_URL, ANON_KEY);

const { data, error } = await browserClient.auth.signInWithPassword({
  email: 'admin@bakeryos.com',
  password: 'admin123',
});

if (error) {
  console.error('Sign-in failed:', error.message);
  process.exit(1);
}

console.log('Sign-in successful!');
console.log('Session tokens:', {
  access_token: data.session?.access_token ? 'present (' + data.session.access_token.substring(0, 30) + '...)' : 'missing',
  refresh_token: data.session?.refresh_token ? 'present' : 'missing',
  expires_at: data.session?.expires_at,
  user_email: data.user?.email,
});

// Now simulate what createBrowserClient does - check what storage mechanism it uses
console.log('\n=== Step 2: Check storage mechanism ===');

// In @supabase/ssr v0.3.0, createBrowserClient uses cookieStorage
// Let's check if it uses document.cookie or localStorage
console.log('Storage type check:');
console.log('- localStorage available:', typeof localStorage !== 'undefined');

// Check what the supabase client stores internally
const authState = browserClient.auth.getSession();
console.log('- getSession() returned:', (await authState).data.session ? 'session present' : 'no session');

// Now simulate the server-side middleware
console.log('\n=== Step 3: Simulate server-side middleware ===');

// Create mock request cookies from what createBrowserClient would set
// In v0.3.0, createBrowserClient stores cookies via document.cookie
// The cookie name pattern is sb-<project-ref>-auth-token
const projectRef = SUPABASE_URL.split('//')[1].split('.')[0];
const cookieName = `sb-${projectRef}-auth-token`;
console.log('Expected cookie name:', cookieName);

// Create a server client and test with cookies
const mockCookies = new Map();

// Simulate what the server client expects
const serverClient = createServerClient(SUPABASE_URL, ANON_KEY, {
  cookies: {
    getAll() {
      const cookies = [];
      for (const [name, value] of mockCookies) {
        cookies.push({ name, value });
      }
      console.log('Server client getAll() cookies:', cookies.map(c => c.name));
      return cookies;
    },
    setAll(cookiesToSet) {
      for (const { name, value } of cookiesToSet) {
        mockCookies.set(name, value);
        console.log('Server client setAll() cookie:', name);
      }
    },
  },
});

// Try to get user without any cookies
const { data: { user: noUser }, error: noUserError } = await serverClient.auth.getUser();
console.log('\nWithout cookies - user:', noUser, 'error:', noUserError?.message);

// Now manually set the auth token cookie to simulate what createBrowserClient does
// In v0.3.0, the token is base64-encoded JSON
const tokenPayload = {
  access_token: data.session.access_token,
  refresh_token: data.session.refresh_token,
};
const encodedToken = btoa(JSON.stringify(tokenPayload));
mockCookies.set(cookieName, encodedToken);

console.log('\n=== Step 4: Test with simulated cookie ===');
const serverClient2 = createServerClient(SUPABASE_URL, ANON_KEY, {
  cookies: {
    getAll() {
      const cookies = [];
      for (const [name, value] of mockCookies) {
        cookies.push({ name, value });
      }
      return cookies;
    },
    setAll(cookiesToSet) {
      for (const { name, value } of cookiesToSet) {
        mockCookies.set(name, value);
      }
    },
  },
});

const { data: { user: withUser }, error: withUserError } = await serverClient2.auth.getUser();
console.log('With cookie - user:', withUser?.email, 'error:', withUserError?.message);

console.log('\n=== Summary ===');
console.log('1. Browser sign-in works:', !!data.session);
console.log('2. Cookie name expected:', cookieName);
console.log('3. Server can read cookie:', !!withUser);
