import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Code2, Loader2, Pencil, Play, Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { createPersonalExperiment, deletePersonalExperiment, listPersonalExperiments, savePersonalExperiment } from '@/lib/personal-experiments.functions';
import type { Experiment } from '@/lib/portal-data';

type SubjectCode = '22DS102006' | '22IT102003';
type PersonalExperiment = Experiment & { subjectCode: SubjectCode };
type Draft = Omit<Experiment, 'id'>;
const blankDraft = (): Draft => ({ title: '', description: '', tag: 'PYTHON', duration: 'Personal lab', aim: '', procedure: [], code: 'print("Hello, experiment!")', codeOnly: true, videoSearch: '' });

export function PersonalExperimentLibrary({ subjectCode }: { subjectCode: SubjectCode }) {
  const [opened, setOpened] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [experiments, setExperiments] = useState<PersonalExperiment[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<PersonalExperiment | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const listFn = useServerFn(listPersonalExperiments);
  const createFn = useServerFn(createPersonalExperiment);
  const saveFn = useServerFn(savePersonalExperiment);
  const deleteFn = useServerFn(deletePersonalExperiment);
  const navigate = useNavigate();
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setExperiments(await listFn({ data: { subjectCode } })); }
    catch { setError('Your saved experiments could not load. Check your connection and try again.'); }
    finally { setLoading(false); }
  }, [listFn, subjectCode]);

  useEffect(() => {
    if (!opened) return;
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) setUserId(data.user?.id ?? null); }).catch(() => { if (active) setUserId(null); });
    const { data: auth } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null));
    return () => { active = false; auth.subscription.unsubscribe(); };
  }, [opened]);
  useEffect(() => { if (opened && userId) void load(); else setExperiments([]); }, [opened, userId, load]);

  async function signIn(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setPassword('');
    if (authError) setError('Sign-in failed. Check your account details and try again.');
    else { const { data } = await supabase.auth.getUser(); setUserId(data.user?.id ?? null); }
    setBusy(false);
  }
  async function submit(event: FormEvent) {
    event.preventDefault(); if (!draft) return; setBusy(true); setError(''); setStatus('');
    try {
      if (editingId) { await saveFn({ data: { id: editingId, subjectCode, experiment: draft } }); setStatus('Changes saved to your private library.'); }
      else { const { id } = await createFn({ data: { subjectCode, experiment: draft } }); setStatus('Experiment saved to your private library.'); await navigate({ to: '/my-experiments/$experimentId', params: { experimentId: id } }); }
      setDraft(null); setEditingId(null); await load();
    } catch { setError('This experiment could not be saved. Check your connection and try again.'); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!deleting) return; setBusy(true); setError('');
    try { await deleteFn({ data: { id: deleting.id } }); setDeleting(null); setStatus('Experiment removed from your private library.'); await load(); }
    catch { setError('This experiment could not be deleted.'); }
    finally { setBusy(false); }
  }

  return <>
    <Button variant="outline" size="sm" onClick={() => { setOpened(value => !value); setError(''); }}><Code2 />{opened ? 'Close my library' : 'My experiments · Build & save'}</Button>
    {opened && <section className="personal-library mt-5 border-y border-border py-6" aria-label="My saved experiments">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4"><div><h3 className="text-lg font-medium">My {subjectCode === '22IT102003' ? 'Cloud Computing' : 'Data Science'} experiments</h3><p className="mt-1 text-sm text-muted-foreground">Private to your account · Write Python, save it and reopen the compiler any time.</p></div>{userId && !draft && <Button size="sm" onClick={() => { setEditingId(null); setDraft(blankDraft()); setError(''); }}><Plus />New experiment</Button>}</div>
      {!userId ? <div className="max-w-md"><p className="mb-4 text-sm text-muted-foreground">Sign in to save private experiments to your account. Your entries never change the shared class list.</p><form onSubmit={signIn} className="space-y-3"><Label htmlFor={`personal-email-${subjectCode}`}>Email</Label><Input id={`personal-email-${subjectCode}`} type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} /><Label htmlFor={`personal-password-${subjectCode}`}>Password</Label><Input id={`personal-password-${subjectCode}`} type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /><div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>Sign in</Button><Button asChild variant="link"><Link to="/auth">Create account / other sign-in options</Link></Button></div></form></div> : loading ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="animate-spin" size={16} />Loading your experiments…</p> : !experiments.length && !draft ? <p className="text-sm text-muted-foreground">No saved experiments yet.</p> : null}
      {userId && experiments.length > 0 && <div className="divide-y divide-border">{experiments.map(item => <article key={item.id} className="flex flex-wrap items-center gap-3 py-3"><div className="min-w-0 flex-1"><p className="font-medium">{item.title}</p><p className="truncate text-xs text-muted-foreground">{item.description || 'Personal Python experiment'}</p></div><Button asChild variant="outline" size="sm"><Link to="/my-experiments/$experimentId" params={{ experimentId: item.id }}><Play />Open compiler</Link></Button><Button variant="ghost" size="icon" aria-label={`Edit ${item.title}`} title="Edit experiment" onClick={() => { const { id: _id, subjectCode: _subject, ...content } = item; setEditingId(item.id); setDraft(content); setError(''); }}><Pencil size={16} /></Button><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${item.title}`} title="Delete experiment" onClick={() => setDeleting(item)}><Trash2 size={16} /></Button></article>)}</div>}
      {status && !draft && <p role="status" className="mt-3 text-sm text-primary">{status}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    </section>}
    {draft && <Dialog open onOpenChange={open => { if (!open && !busy) { setDraft(null); setEditingId(null); } }}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl"><DialogHeader><DialogTitle>{editingId ? 'Edit my experiment' : 'Build a personal experiment'}</DialogTitle><DialogDescription>Your code stays private to your account. Open the compiler after saving to run it and save code changes.</DialogDescription></DialogHeader><form onSubmit={submit} className="space-y-4"><div><Label htmlFor="personal-title">Experiment name</Label><Input id="personal-title" required value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /></div><div><Label htmlFor="personal-description">Description</Label><Textarea id="personal-description" value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} /></div><div><Label htmlFor="personal-code">Python code</Label><Textarea id="personal-code" className="min-h-72 font-mono text-xs" spellCheck={false} required value={draft.code} onChange={event => setDraft({ ...draft, code: event.target.value })} /></div><div><Label htmlFor="personal-video">Related video search (optional)</Label><Input id="personal-video" value={draft.videoSearch ?? ''} onChange={event => setDraft({ ...draft, videoSearch: event.target.value })} /></div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<div className="flex justify-end gap-3"><Button type="button" variant="outline" disabled={busy} onClick={() => { setDraft(null); setEditingId(null); }}>Cancel</Button><Button type="submit" disabled={busy}><Save />{busy ? 'Saving…' : 'Save to my library'}</Button></div></form></DialogContent></Dialog>}
    {deleting && <Dialog open onOpenChange={open => { if (!open && !busy) setDeleting(null); }}><DialogContent><DialogHeader><DialogTitle>Delete this experiment?</DialogTitle><DialogDescription>“{deleting.title}” will be removed only from your private library.</DialogDescription></DialogHeader><div className="flex justify-end gap-3"><Button variant="outline" disabled={busy} onClick={() => setDeleting(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={() => void remove()}><Trash2 />Delete</Button></div></DialogContent></Dialog>}
  </>;
}