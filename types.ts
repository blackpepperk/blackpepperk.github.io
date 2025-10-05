export interface Case {
  id: string;
  name: string;
  caseNumber: number;
  description: string;
  prompt: string;
  requiresImage: boolean;
  isMultiModal?: boolean;
}

export interface Category {
  name: string;
  cases: Case[];
}

// A case before its final number is assigned
export type UnnumberedCase = Omit<Case, 'caseNumber'>;

// A category containing unnumbered cases
export interface UnnumberedCategory {
  name: string;
  cases: UnnumberedCase[];
}
