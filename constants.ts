import { Category, Case, UnnumberedCategory } from './types';
import { GPT4O_CATEGORIES } from './data/gpt4oCases';
import { NANO_BANANA_CATEGORIES } from './data/nanoBananaCases';

// Combine all categories from different sources using the shared UnnumberedCategory type
const allUnnumberedCategories: UnnumberedCategory[] = [
  ...GPT4O_CATEGORIES,
  ...NANO_BANANA_CATEGORIES,
];

let caseCounter = 1;

// Assign a unique, sequential case number to each case
export const CATEGORIZED_CASES: Category[] = allUnnumberedCategories.map(category => ({
  name: category.name,
  cases: category.cases.map((caseItem): Case => ({
    ...caseItem,
    caseNumber: caseCounter++,
  })),
}));
