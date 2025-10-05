import React, { useState } from 'react';
import { Category, Case } from '../types';

interface CaseListProps {
  categories: Category[];
  selectedCase: Case | null;
  onSelectCase: (caseItem: Case) => void;
}

const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);


const CaseList: React.FC<CaseListProps> = ({ categories, selectedCase, onSelectCase }) => {
  const [openCategories, setOpenCategories] = useState<string[]>(categories.map(c => c.name));

  const toggleCategory = (categoryName: string) => {
    setOpenCategories(prev =>
      prev.includes(categoryName)
        ? prev.filter(name => name !== categoryName)
        : [...prev, categoryName]
    );
  };

  return (
    <aside className="bg-gray-800/50 rounded-lg p-4 flex flex-col space-y-4 overflow-y-auto max-h-[calc(100vh-120px)]">
      <h2 className="text-lg font-semibold mb-2">CASE LIST</h2>
      {categories.map(category => (
        <div key={category.name}>
          <button
            onClick={() => toggleCategory(category.name)}
            className="w-full flex justify-between items-center text-left p-3 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-white"
            aria-expanded={openCategories.includes(category.name)}
          >
            <span>{category.name}</span>
            <span className={`transform transition-transform ${openCategories.includes(category.name) ? 'rotate-180' : ''}`}>
               <ChevronDownIcon />
            </span>
          </button>
          {openCategories.includes(category.name) && (
            <ul className="mt-2 pl-2 border-l-2 border-gray-600">
              {category.cases.map(caseItem => (
                <li key={caseItem.id}>
                  <button
                    onClick={() => onSelectCase(caseItem)}
                    className={`w-full text-left p-2 rounded-md transition-all text-sm ${
                      selectedCase?.id === caseItem.id
                        ? 'bg-blue-600/30 text-blue-300 font-semibold'
                        : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    {`${caseItem.caseNumber}. ${caseItem.name}`}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </aside>
  );
};

export default CaseList;