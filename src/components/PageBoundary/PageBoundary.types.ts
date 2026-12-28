import type { ReactNode } from 'react';

export interface PageBoundaryProps {
  children: ReactNode;
}

export interface PageBoundaryState {
  hasError: boolean;
  errorMessage: string;
}
