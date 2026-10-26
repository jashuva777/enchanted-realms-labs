import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { pageMeta } from '@/lib/portal-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
export const Route = createFileRoute('/reset-password')({ head: () => pageMeta('Reset password — MBU Data Science', 'Choose a new password for your MBU Data Science editor account.'), component: ResetPassword });
function ResetPassword() { const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); async function submit(event: FormEvent) { event.preventDefault(); const { error } = await supabase.auth.updateUser({ password }); setPassword(''); setMessage(error ? 'The password could not be changed. Request a new reset link.' : 'Password updated.'); } return <main className="portal-container py-20"><form onSubmit={submit} className="mx-auto max-w-md space-y-5"><h1 className="text-3xl">Reset password</h1><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" minLength={8} required value={password} onChange={event => setPassword(event.target.value)} autoComplete="new-password" /><Button type="submit">Update password</Button>{message && <p role="status">{message}</p>}<Button variant="link" asChild><Link to="/auth">Return to sign-in</Link></Button></form></main>; }