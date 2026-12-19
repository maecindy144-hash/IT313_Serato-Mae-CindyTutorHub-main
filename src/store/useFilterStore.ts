import { create } from 'zustand';
import { Category } from '@/types/tutoring';

export type FilterCategory = 'All' | Category;

type FilterState = {
  query: string;
  category: FilterCategory;
  setQuery: (query: string) => void;
  setCategory: (category: FilterCategory) => void;
  clearFilters: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  query: '',
  category: 'All',
  setQuery: (query) => set({ query }),
  setCategory: (category) => set({ category }),
  clearFilters: () => set({ query: '', category: 'All' }),
}));