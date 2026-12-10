import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Loader2 } from 'lucide-react';
import { LabPage } from '@/components/portal/LabPage';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { getPersonalExperiment, savePersonalExperiment } from '@/lib/personal-experiments.functions';
import { pageMeta } from '@/lib/portal-data';
import type { Experiment } from '@/lib/portal-data';

type PersonalExperiment = Experiment & { subjectCode: '22DS102006' | '22IT102003' };

export const Route = createFileRoute('/my-experiments/$experimentId')({
  head: () => pageMeta('My Python Experiment — MBU Learning Portal', 'Open your private saved Python experiment, run it in the browser compiler, and save code changes to your account.'),
  component: PersonalExperimentPage,
});

function PersonalExperimentPage() {
  const { experimentId } = Route.useParams();
  const getPersonal = useServerFn(getPersonalExperiment);
  const savePersonal = useServerFn(savePersonalExperiment);
  const [experiment, setExperiment] = useState<PersonalExperiment | null>(null);
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [message, setMessage] = useState('');
  const cloud = experiment?.subjectCode === '22IT102003';

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const { data: session } = await supabase.auth.getUser();
      if (!active) return;
      if (!session.user) { setSignedIn(false); setLoading(false); return; }
      setSignedIn(true);
      try {
        const saved = await getPersonal({ data: { id: experimentId } });
        if (active) { setExperiment(saved); setMessage(''); }
      } catch {
        if (active) setMessage('This experiment is not available in your private library.');
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [experimentId, getPersonal]);

  async function saveCode(code: string) {
    if (!experiment) return;
    const { id, subjectCode, ...content } = experiment;
    await savePersonal({ data: { id, subjectCode, experiment: { ...content, code } } });
    setExperiment({ ...experiment, code });
  }

  if (loading) return <main className="portal-container flex min-h-96 items-center justify-center gap-3 text-muted-foreground"><Loader2 className="animate-spin" />Loading your saved experiment…</main>;
  if (!signedIn) return <main className="portal-container py-20"><h1 className="text-3xl font-medium">Sign in to open your private experiment</h1><p className="mt-3 text-muted-foreground">Only the account that saved this experiment can open it.</p><Button asChild className="mt-6"><Link to="/auth">Sign in</Link></Button></main>;
  if (!experiment || message) return <main className="portal-container py-20"><h1 className="text-3xl font-medium">Saved experiment unavailable</h1><p role="status" className="mt-3 text-muted-foreground">{message || 'This experiment is not available in your private library.'}</p><Button asChild className="mt-6"><Link to="/" search={{ subject: cloud ? 'cloud-computing' : 'data-science' }} hash="experiments">Return to experiments</Link></Button></main>;
  return <LabPage experiment={experiment} onSaveCode={saveCode} />;
}