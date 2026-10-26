import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { pageMeta } from '@/lib/portal-data';
import { PortalNav } from '@/components/portal/PortalChrome';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import '@lovable.dev/cloud-auth-js/styles.css';
export const Route = createFileRoute('/auth')({ head: () => pageMeta('Editor account — MBU Data Science', 'Sign in or create an account for secure MBU Data Science portal editor access.'), component: AuthPage });
function AuthPage() {
  const [mode, setMode] = useState('signin'); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage('');
    if (mode === 'reset') { const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` }); setMessage(error ? 'The reset email could not be sent. Try again.' : 'Check your email for a password reset link.'); }
    else if (mode === 'signup') { const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } }); setMessage(error ? 'Your account could not be created. Please try again.' : 'Check your email to confirm your account. Editor approval is required before changing experiments.'); }
    else { const { error } = await supabase.auth.signInWithPassword({ email, password }); setMessage(error ? 'Sign-in failed. Check your account details.' : 'Signed in. Return to experiments to check editor access.'); }
    setPassword(''); setBusy(false);
  }
  async function social(provider: 'google' | 'lovable') { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin }); if (result.error) setMessage('Sign-in could not be completed. Please try again.'); }
  return <><PortalNav lab /><main className="portal-container py-16"><div className="mx-auto max-w-md"><h1 className="mb-6 text-3xl font-medium">Editor account</h1><Tabs value={mode} onValueChange={setMode}><TabsList><TabsTrigger value="signin">Sign in</TabsTrigger><TabsTrigger value="signup">Create account</TabsTrigger><TabsTrigger value="reset">Reset password</TabsTrigger></TabsList></Tabs><form onSubmit={submit} className="mt-6 space-y-4"><Label htmlFor="account-email">Email</Label><Input id="account-email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} />{mode !== 'reset' && <><Label htmlFor="account-password">Password</Label><Input id="account-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={event => setPassword(event.target.value)} /></>}<Button type="submit" disabled={busy}>{mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}</Button></form>{mode !== 'reset' && <div className="mt-5 space-y-3"><Button className="w-full" variant="outline" onClick={() => void social('google')}>Continue with Google</Button><Button className="lovable-auth-button w-full" onClick={() => void social('lovable')}>Continue with Lovable</Button></div>}{message && <p role="status" className="mt-5 text-sm text-gold">{message}</p>}<Button variant="link" asChild className="mt-6 px-0"><Link to="/" hash="experiments">Return to experiments</Link></Button></div></main></>;
}