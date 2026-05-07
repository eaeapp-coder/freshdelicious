import { createClient, User } from '@supabase/supabase-js';
import { useState, useEffect } from 'react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

let isConfigured = false;
let validUrl = '';

try {
  if (supabaseUrl && supabaseAnonKey) {
    let rawUrl = supabaseUrl;
    if (!rawUrl.startsWith('http')) {
      rawUrl = 'https://' + rawUrl;
    }
    const urlObj = new URL(rawUrl);
    // Extract origin to remove trailing slashes or /rest/v1 paths that users might mistakenly paste
    validUrl = urlObj.origin;
    isConfigured = true;
  }
} catch (e) {
  console.warn('VITE_SUPABASE_URL is not a valid URL. Please check your environment variables.');
  isConfigured = false;
}

export const supabase = isConfigured 
  ? createClient(validUrl, supabaseAnonKey) 
  : null;

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, password: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your project's environment variables.");
    }
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
    } catch (error: any) {
      console.error('Error logging in:', error);
      if (error.message?.includes('Invalid path') || error.message?.includes('Failed to fetch')) {
        throw new Error("Cannot connect to Supabase. Check your VITE_SUPABASE_URL in Settings -> Environment Variables. It should look like https://xxxx.supabase.co");
      }
      throw error;
    }
  };

  const signUpWithEmail = async (email: string, password: string) => {
    if (!supabase) {
      throw new Error("Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your project's environment variables.");
    }
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password
      });
      if (error) throw error;
      await supabase.auth.signInWithPassword({ email, password });
    } catch (error: any) {
      console.error('Error signing up:', error);
      if (error.message?.includes('Invalid path') || error.message?.includes('Failed to fetch')) {
        throw new Error("Cannot connect to Supabase. Check your VITE_SUPABASE_URL in Settings -> Environment Variables. It should look like https://xxxx.supabase.co");
      }
      throw error;
    }
  };

  const logout = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Error logging out:', error);
  };

  return { user, loading, loginWithEmail, signUpWithEmail, logout };
}

export function handleSupabaseError(error: any, operation: string, table: string) {
  console.error(`Supabase Error (${operation} on ${table}):`, error);
  let message = error?.message || 'Unknown error';
  
  if (message.includes('relation') && message.includes('does not exist')) {
    message = `Table '${table}' does not exist in your Supabase database. Please copy the contents of supabase-schema.sql and run it in the SQL Editor on your Supabase dashboard to create the necessary tables.`;
  } else if (message.includes('permission denied') || error?.code === '42501') {
    message = `Permission denied on table '${table}'. Please ensure you have run the supabase-schema.sql script which enables access, or check your Row Level Security (RLS) policies in Supabase.`;
  }
  
  alert(`Error acting on ${table}: ${message}`);
}
