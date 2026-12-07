import { createFileRoute, notFound, Link } from '@tanstack/react-router';
import { pageMeta } from '@/lib/portal-data';
import { cloudExperiments } from '@/lib/cloud-computing';
import { experimentCatalogQuery } from '@/lib/experiment-queries';
import { LabPage } from '@/components/portal/LabPage';
import { Button } from '@/components/ui/button';
export const Route = createFileRoute('/experiments/$experimentId')({
  loader: async ({ params, context }) => { const experiments = params.experimentId.startsWith('CC-') ? cloudExperiments : (await context.queryClient.ensureQueryData(experimentCatalogQuery)).experiments; const experiment = experiments.find(e => e.id === params.experimentId); if (!experiment) throw notFound(); return experiment; },
  head: ({ loaderData }) => pageMeta(loaderData ? `${loaderData.title} — MBU ${loaderData.id.startsWith('CC-') ? 'Cloud Computing' : 'Data Science'} Lab` : 'Experiment not found — MBU', loaderData?.aim ?? 'The requested MBU experiment is unavailable.'),
  component: ExperimentRoute,
  notFoundComponent: () => <div className="portal-container py-24"><h1 className="text-3xl">Experiment not found</h1><Button asChild className="mt-6"><Link to="/" hash="subjects">Choose subject</Link></Button></div>,
});
function ExperimentRoute() { return <LabPage experiment={Route.useLoaderData()} />; }
