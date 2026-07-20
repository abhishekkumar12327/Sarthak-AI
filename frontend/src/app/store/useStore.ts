import { create } from 'zustand';

interface UserInfo {
  id: string;
  name: string;
  email?: string;
}

interface AppState {
  language: 'hi' | 'en';
  setLanguage: (lang: 'hi' | 'en') => void;
  user: UserInfo | null;
  setUser: (user: UserInfo | null) => void;
  selectedDocs: string[];
  toggleDoc: (id: string) => void;
  setSelectedDocs: (docs: string[]) => void;
}

/**
 * Global store for language, auth, and selected documents state.
 */
export const useStore = create<AppState>((set) => ({
  language: 'hi',
  setLanguage: (lang) => set({ language: lang }),
  user: null,
  setUser: (user) => set({ user }),
  selectedDocs: [],
  toggleDoc: (id) =>
    set((state) => ({
      selectedDocs: state.selectedDocs.includes(id)
        ? state.selectedDocs.filter((doc) => doc !== id)
        : [...state.selectedDocs, id],
    })),
  setSelectedDocs: (docs) => set({ selectedDocs: docs }),
}));
