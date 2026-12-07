import { useEffect, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus, Pencil, Trash2, Save, LogOut, ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { editorAccess, saveExperiment, deleteExperiment } from '@/lib/experiments.functions';
import type { Experiment } from '@/lib/portal-data';
import '@lovable.dev/cloud-auth-js/styles.css';

export function ExperimentManager({ experiments, available }: { experiments: Experiment[]; available: boolean }) {
  const [opened, setOpened] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [editor, setEditor] = useState(false);
  const [checking, setChecking] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [draft, setDraft] = useState<Experiment | null>(null);
  const [remove, setRemove] = useState<Experiment | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const access = useServerFn(editorAccess);
  const save = useServerFn(saveExperiment);
  const deleteFn = useServerFn(deleteExperiment);
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!opened || !available) return;
    let active = true;
    setChecking(true);
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!active) return;
      setSignedIn(Boolean(data.user));
      if (data.user) {
        try { const allowed = await access(); if (active) setEditor(allowed); }
        catch { if (active) setAuthMessage('Editor access could not be checked. Please try again.'); }
      }
      if (active) setChecking(false);
    });
    return () => { active = false; };
  }, [opened, available, access]);
  async function signIn(event: FormEvent) {
    event.preventDefault(); setBusy(true); setAuthMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setPassword('');
    if (error) setAuthMessage('Sign-in failed. Check your account details and try again.');
    else { setSignedIn(true); try { setEditor(await access()); } catch { setAuthMessage('Editor access could not be checked.'); } }
    setBusy(false);
  }
  async function social(provider: 'google' | 'lovable') {
    setAuthMessage('');
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) { setAuthMessage('Sign-in could not be completed. Please try again.'); return; }
    if (!result.redirected) { setSignedIn(true); setEditor(await access()); }
  }
  async function submit(event: FormEvent) {
    event.preventDefault(); if (!draft) return; setBusy(true); setMessage('');
    try { await save({ data: draft }); await queryClient.invalidateQueries({ queryKey: ['experiment-catalog'] }); setDraft(null); setMessage('Experiment saved for everyone.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'The experiment could not be saved.'); }
    setBusy(false);
  }
  function create() {
    const next = Math.max(0, ...experiments.map(item => Number(item.id.slice(4)))) + 1;
    setDraft({ id: `EXP-${String(next).padStart(3, '0')}`, title: '', description: '', tag: 'PYTHON', duration: '30 min', aim: '', procedure: [], code: 'print("Hello, data science!")', codeOnly: true, videoSearch: '' });
    setMessage('');
  }
  async function confirmDelete() {
    if (!remove) return; setBusy(true); setMessage('');
    try { await deleteFn({ data: { id: remove.id } }); await queryClient.invalidateQueries({ queryKey: ['experiment-catalog'] }); setRemove(null); setMessage('Experiment deleted from the shared portal.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'The experiment could not be deleted.'); }
    setBusy(false);
  }
  return <>
    <Button variant="outline" size="sm" onClick={() => { setOpened(!opened); setMessage(''); }}><Pencil />{opened ? 'Close editing' : 'Edit experiments'}</Button>
    {opened && <div className="experiment-manager mt-6 border-y border-border py-6">
      {!available && <p role="status" className="mb-4 text-sm text-gold">Experiment editing is temporarily unavailable while the cloud connection recovers.</p>}
      {checking ? <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="animate-spin" size={16} />Checking editor access…</p> : !signedIn ? <div className="max-w-md"><h3 className="mb-4 text-lg font-medium">Editor sign-in</h3><form onSubmit={signIn} className="space-y-3"><Label htmlFor="editor-email">Email</Label><Input id="editor-email" type="email" required value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" /><Label htmlFor="editor-password">Password</Label><Input id="editor-password" type="password" required value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" /><div className="flex flex-wrap items-center gap-3"><Button type="submit" disabled={busy}>Sign in</Button><Button asChild variant="link"><Link to="/auth">Create account / Reset password</Link></Button></div></form><div className="mt-4 flex flex-wrap gap-3"><Button variant="outline" onClick={() => void social('google')}>Continue with Google</Button><Button className="lovable-auth-button" onClick={() => void social('lovable')}>Continue with Lovable</Button></div></div> : !editor ? <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">This account is not an approved editor. Your shared experiments are protected.</p><Button variant="outline" size="sm" onClick={async () => { await supabase.auth.signOut(); setSignedIn(false); setEditor(false); }}><LogOut />Sign out</Button></div> : <><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm text-primary"><ShieldCheck size={16} />Shared portal editor</span><div className="flex gap-2"><Button size="sm" onClick={create}><Plus />Add experiment</Button><Button variant="ghost" size="icon" aria-label="Sign out of editor" title="Sign out" onClick={async () => { await supabase.auth.signOut(); setSignedIn(false); setEditor(false); }}><LogOut /></Button></div></div><div className="divide-y divide-border">{experiments.map(item => <div key={item.id} className="flex items-center gap-3 py-3"><span className="font-mono text-xs text-primary">{item.id}</span><span className="min-w-0 flex-1 text-sm">{item.title}</span><Button variant="ghost" size="icon" aria-label={`Edit ${item.id}`} title="Edit experiment" onClick={() => { setDraft(structuredClone(item)); setMessage(''); }}><Pencil size={16} /></Button><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${item.id}`} title="Delete experiment" onClick={() => setRemove(item)}><Trash2 size={16} /></Button></div>)}</div></>}
      {authMessage && <p role="alert" className="mt-3 text-sm text-destructive">{authMessage}</p>}{message && !draft && <p role="status" className="mt-3 text-sm text-primary">{message}</p>}
    </div>}
    {draft && <Dialog open onOpenChange={open => { if (!open && !busy) setDraft(null); }}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl"><DialogHeader><DialogTitle>{experiments.some(item => item.id === draft.id) ? 'Edit experiment' : 'Add experiment'} · {draft.id}</DialogTitle><DialogDescription>Saved changes are visible to everyone.</DialogDescription></DialogHeader><form onSubmit={submit} className="space-y-4"><div><Label htmlFor="exp-title">Title</Label><Input id="exp-title" required value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} /></div><div><Label htmlFor="exp-description">Description</Label><Textarea id="exp-description" value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} /></div><div><Label htmlFor="exp-code">Python code</Label><Textarea id="exp-code" className="min-h-56 font-mono text-xs" required spellCheck={false} value={draft.code} onChange={event => setDraft({ ...draft, code: event.target.value })} /></div>{draft.variants?.map((variant, index) => <div key={index}><Label htmlFor={`exp-variant-${index}`}>{variant.label}</Label><Textarea id={`exp-variant-${index}`} className="min-h-40 font-mono text-xs" spellCheck={false} value={variant.code} onChange={event => setDraft({ ...draft, variants: (draft.variants ?? []).map((item, position) => position === index ? { ...item, code: event.target.value } : item) })} /></div>)}<div><Label htmlFor="exp-videos">Related video search</Label><Input id="exp-videos" value={draft.videoSearch ?? ''} onChange={event => setDraft({ ...draft, videoSearch: event.target.value })} /></div><div><Label htmlFor="exp-video-link">YouTube video link</Label><Input id="exp-video-link" type="url" placeholder="https://www.youtube.com/watch?v=…" value={draft.videos?.[0]?.url ?? ''} onChange={event => setDraft({ ...draft, videos: event.target.value ? [{ title: 'Video walkthrough', url: event.target.value }, ...(draft.videos?.slice(1) ?? [])] : (draft.videos ?? []).slice(1) })} /></div>{message && <p role="alert" className="text-sm text-destructive">{message}</p>}<div className="flex justify-end gap-3"><Button variant="outline" type="button" disabled={busy} onClick={() => setDraft(null)}>Cancel</Button><Button type="submit" disabled={busy}><Save />{busy ? 'Saving…' : 'Save experiment'}</Button></div></form></DialogContent></Dialog>}
    {remove && <Dialog open onOpenChange={open => { if (!open && !busy) setRemove(null); }}><DialogContent><DialogHeader><DialogTitle>Delete {remove.id}?</DialogTitle><DialogDescription>“{remove.title}” will be removed from the shared portal for everyone.</DialogDescription></DialogHeader><div className="flex justify-end gap-3"><Button variant="outline" disabled={busy} onClick={() => setRemove(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={() => void confirmDelete()}><Trash2 />Delete experiment</Button></div>{message && <p role="alert">{message}</p>}</DialogContent></Dialog>}
  </>;
}