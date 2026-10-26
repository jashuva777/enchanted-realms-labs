import { queryOptions } from '@tanstack/react-query';
import { listExperiments } from './experiments.functions';
export const experimentCatalogQuery = queryOptions({ queryKey: ['experiment-catalog'], queryFn: () => listExperiments() });