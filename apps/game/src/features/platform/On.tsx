/** Shows its children only in a module that has the feature (BRDC-PLAT-001). */
import type { ReactNode } from 'react';
import type { Feature } from '@es3/core';
import { useFeature } from './usePlayedModule.js';

export function On({ f, children }: { f: Feature; children: ReactNode }): ReactNode {
  return useFeature(f) ? children : null;
}
