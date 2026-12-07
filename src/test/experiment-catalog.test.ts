import { describe, expect, it } from 'vitest';
import { mergeExperimentCatalog } from '@/lib/experiment-catalog';
import { experiments } from '@/lib/portal-data';

describe('shared experiment changes', () => {
  it('adds a saved experiment to the shared list', () => {
    const added = { id: 'EXP-009', title: 'Edited Python lab', description: '', tag: 'PYTHON', duration: '', aim: '', procedure: [], code: 'print(42)', codeOnly: true };
    expect(mergeExperimentCatalog([{ id: added.id, content: added, deleted: false }]).find(item => item.id === 'EXP-009')).toEqual(added);
  });
  it('uses saved code instead of the original code for an edited experiment', () => {
    const original = experiments.find(item => item.id === 'EXP-001');
    if (!original) throw new Error('Experiment 1 must exist');
    const edited = { ...original, code: 'print(777)' };
    expect(mergeExperimentCatalog([{ id: 'EXP-001', content: edited, deleted: false }]).find(item => item.id === 'EXP-001')?.code).toBe('print(777)');
  });
  it('removes a deleted experiment without removing other supplied experiments', () => {
    const result = mergeExperimentCatalog([{ id: 'EXP-001', content: null, deleted: true }]);
    expect(result.some(item => item.id === 'EXP-001')).toBe(false);
    expect(result.some(item => item.id === 'EXP-002')).toBe(true);
    expect(result).toHaveLength(experiments.length - 1);
  });
});