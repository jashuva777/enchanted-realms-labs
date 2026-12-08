import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Experiment } from '@/lib/portal-data';

const subjectSchema = z.enum(['22DS102006', '22IT102003']);
const experimentContentSchema = z.object({
  title: z.string().trim().min(1).max(180), description: z.string().max(2000),
  tag: z.string().max(120), duration: z.string().max(40), aim: z.string().max(3000),
  procedure: z.array(z.string().max(2000)).max(30), code: z.string().min(1).max(100000),
  codeOnly: z.boolean().optional(), notice: z.string().max(2000).optional(),
  videoSearch: z.string().max(300).optional(),
  variants: z.array(z.object({ label: z.string().min(1).max(180), code: z.string().max(100000) })).max(30).optional(),
  videos: z.array(z.object({ title: z.string().max(180), url: z.string().url().refine(value => value.startsWith('https://')) })).max(20).optional(),
  files: z.array(z.object({ name: z.string().max(200), url: z.string().max(2000), runtime: z.boolean() })).max(50).optional(),
});
type SubjectCode = z.infer<typeof subjectSchema>;
type Content = Omit<Experiment, 'id'>;
function fromRow(row: { id: string; subject_code: string; content: unknown }) {
  const parsedSubject = subjectSchema.parse(row.subject_code);
  return { ...(row.content as Content), id: row.id, subjectCode: parsedSubject as SubjectCode };
}

export const listPersonalExperiments = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator((input: { subjectCode: SubjectCode }) => ({ subjectCode: subjectSchema.parse(input.subjectCode) })).handler(async ({ data, context }) => {
  const { data: rows, error } = await context.supabase.from('personal_experiments').select('id,subject_code,content').eq('owner_id', context.userId).eq('subject_code', data.subjectCode).order('updated_at', { ascending: false });
  if (error) throw new Error('Your saved experiments could not be loaded.');
  return (rows ?? []).map(fromRow);
});

export const getPersonalExperiment = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator((input: { id: string }) => ({ id: z.string().uuid().parse(input.id) })).handler(async ({ data, context }) => {
  const { data: row, error } = await context.supabase.from('personal_experiments').select('id,subject_code,content').eq('id', data.id).eq('owner_id', context.userId).maybeSingle();
  if (error || !row) throw new Error('This saved experiment is unavailable in your personal library.');
  return fromRow(row);
});

export const createPersonalExperiment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: { subjectCode: SubjectCode; experiment: Content }) => ({ subjectCode: subjectSchema.parse(input.subjectCode), experiment: experimentContentSchema.parse(input.experiment) })).handler(async ({ data, context }) => {
  const { data: row, error } = await context.supabase.from('personal_experiments').insert({ owner_id: context.userId, subject_code: data.subjectCode, content: data.experiment }).select('id').single();
  if (error || !row) throw new Error('Your experiment could not be saved.');
  return { id: row.id };
});

export const savePersonalExperiment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: { id: string; subjectCode: SubjectCode; experiment: Content }) => ({ id: z.string().uuid().parse(input.id), subjectCode: subjectSchema.parse(input.subjectCode), experiment: experimentContentSchema.parse(input.experiment) })).handler(async ({ data, context }) => {
  const { data: row, error } = await context.supabase.from('personal_experiments').update({ subject_code: data.subjectCode, content: data.experiment, updated_at: new Date().toISOString() }).eq('id', data.id).eq('owner_id', context.userId).select('id').maybeSingle();
  if (error || !row) throw new Error('Your experiment could not be updated.');
  return { id: row.id };
});

export const deletePersonalExperiment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: { id: string }) => ({ id: z.string().uuid().parse(input.id) })).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from('personal_experiments').delete().eq('id', data.id).eq('owner_id', context.userId);
  if (error) throw new Error('This personal experiment could not be deleted.');
  return { id: data.id };
});