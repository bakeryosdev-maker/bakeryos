'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient as createServerClient } from './server';

export async function signInWithPassword(formData: FormData) {
  const supabase = createServerClient();
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function signUp(formData: FormData) {
  const supabase = createServerClient();
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const name = formData.get('name') as string;

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name } },
  });
  if (error) throw error;

  revalidatePath('/', 'layout');
  redirect('/');
}

export async function signOut() {
  const supabase = createServerClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;

  revalidatePath('/', 'layout');
  redirect('/login');
}

export async function signInWithOAuth(provider: 'google' | 'github') {
  const supabase = createServerClient();
  const { data } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`,
    },
  });
  if (data.url) redirect(data.url);
}

export async function resetPassword(formData: FormData) {
  const supabase = createServerClient();
  const email = formData.get('email') as string;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback?redirect_to=/update-password`,
  });
  if (error) throw error;

  revalidatePath('/', 'layout');
  redirect('/login?message=Check your email for the reset link');
}

export async function updatePassword(formData: FormData) {
  const supabase = createServerClient();
  const password = formData.get('password') as string;

  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;

  revalidatePath('/', 'layout');
  redirect('/login?message=Password updated successfully');
}
