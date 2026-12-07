import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { mergeExperimentCatalog } from '@/lib/experiment-catalog';

export const listExperiments = createServerFn({ method: 'GET' }).handler(async () => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const url = process.env['SUPABASE_URL'];
  if (!key || !url) return { experiments: mergeExperimentCatalog([]), available: false };
  const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
    headers.set('apikey', key);
    return fetch(input, { ...init, headers });
  } } });
  try {
    const { data, error } = await client.from('experiment_changes').select('id,content,deleted');
    if (error) return { experiments: mergeExperimentCatalog([]), available: false };
    return { experiments: mergeExperimentCatalog(data ?? []), available: true };
  } catch { return { experiments: mergeExperimentCatalog([]), available: false }; }
});

const secureUrl = z.string().refine(value => {
  try { const url = new URL(value); return url.protocol === 'https:'; } catch { return false; }
}, 'Use an https:// link.');
export const experimentSchema = z.object({
  id: z.string().regex(/^EXP-\d{3,6}$/),
  title: z.string().trim().min(1).max(180),
  description: z.string().max(2000), tag: z.string().max(120), duration: z.string().max(40),
  aim: z.string().max(3000), procedure: z.array(z.string().max(2000)).max(30), code: z.string().min(1).max(100000),
  codeOnly: z.boolean().optional(), notice: z.string().max(2000).optional(), videoSearch: z.string().max(300).optional(),
  variants: z.array(z.object({ label: z.string().min(1).max(180), code: z.string().max(100000) })).max(30).optional(),
  videos: z.array(z.object({ title: z.string().max(180), url: secureUrl })).max(20).optional(),
  files: z.array(z.object({ name: z.string().max(200), url: z.string().refine(value => value.startsWith('/__l5e/assets-v1/') || secureUrl.safeParse(value).success), runtime: z.boolean() })).max(50).optional(),
});

export const editorAccess = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (error) throw new Error('Editor access could not be checked.');
  return Boolean(data);
});

export const saveExperiment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => experimentSchema.parse(input)).handler(async ({ data, context }) => {
  const { data: editor, error: accessError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (accessError || !editor) throw new Error('Only approved editors can change experiments.');
  const { error } = await context.supabase.from('experiment_changes').upsert({ id: data.id, content: data, deleted: false, updated_by: context.userId, updated_at: new Date().toISOString() });
  if (error) throw new Error('The experiment could not be saved.');
  return { id: data.id };
});

export const deleteExperiment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => z.object({ id: z.string().regex(/^EXP-\d{3,6}$/) }).parse(input)).handler(async ({ data, context }) => {
  const { data: editor, error: accessError } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (accessError || !editor) throw new Error('Only approved editors can delete experiments.');
  const { error } = await context.supabase.from('experiment_changes').upsert({ id: data.id, content: null, deleted: true, updated_by: context.userId, updated_at: new Date().toISOString() });
  if (error) throw new Error('The experiment could not be deleted.');
  return { id: data.id };
});