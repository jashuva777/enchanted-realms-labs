import { describe, it, expect } from 'vitest';
import { cloudModules, cloudQuestions, cloudExperiments, cloudTools, cloudResources } from '@/lib/cloud-computing';
import { modules, experiments } from '@/lib/portal-data';

describe('Cloud Computing subject catalog', () => {
  it('preserves the five handout module allocations and 45 periods', () => {
    expect(cloudModules.map(module => module.periods)).toEqual([10, 8, 9, 10, 8]);
    expect(cloudModules.reduce((total, module) => total + module.periods, 0)).toBe(45);
  });
  it('provides all twelve document exercises without mixing Data Science IDs', () => {
    expect(cloudExperiments).toHaveLength(12);
    expect(cloudExperiments.map(item => item.id)).toEqual(Array.from({ length: 12 }, (_, i) => `CC-${String(i + 1).padStart(3, '0')}`));
    expect(experiments.every(item => item.id.startsWith('EXP-'))).toBe(true);
    expect(cloudExperiments[0]?.code).toContain('"ram_gb": 2');
    expect(cloudExperiments[0]?.code).toContain('"disk_gb": 200');
    expect(cloudExperiments[11]?.code).toContain('len(team) <= 3');
  });
  it('covers every Cloud Computing topic with short and long practice questions', () => {
    expect(cloudQuestions.length).toBe(cloudModules.reduce((total, module) => total + module.pages.length, 0));
    for (const module of cloudModules) for (const topic of module.pages) {
      const question = cloudQuestions.find(item => item.module === module.number && item.topic === topic.title);
      expect(question?.answer).toBe(topic.summary);
      expect(question?.question.length).toBeGreaterThan(10);
      expect(question?.longQuestion).not.toBe(question?.question);
    }
  });
  it('preserves Data Science topics while keeping cloud resources distinct', () => {
    expect(modules[0]?.title).toBe('Introduction');
    expect(cloudModules[0]?.title).toBe('Fundamental Cloud Computing and Virtualization');
    expect(cloudTools.some(tool => tool.name === 'VirtualBox')).toBe(true);
    expect(cloudResources.some(resource => resource.type === 'pdf')).toBe(true);
  });
});