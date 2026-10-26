import { experiments, type Experiment } from '@/lib/portal-data';
export type ExperimentChange = { id: string; content: unknown; deleted: boolean };
export function mergeExperimentCatalog(changes: ExperimentChange[]): Experiment[] {
  const catalog = new Map(experiments.map(item => [item.id, item]));
  for (const change of changes) {
    if (change.deleted) { catalog.delete(change.id); continue; }
    const content = change.content;
    if (content && typeof content === 'object' && 'title' in content && 'code' in content) catalog.set(change.id, content as Experiment);
  }
  return [...catalog.values()].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}