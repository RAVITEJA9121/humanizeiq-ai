import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Folder } from '@/types';

interface FolderHistoryState {
  history: Folder[];
  currentPath: Folder[];
  addToHistory: (folder: Folder) => void;
  updateCurrentPath: (folders: Folder[]) => void;
  clearHistory: () => void;
}

export const useFolderHistory = create<FolderHistoryState>()(
  persist(
    (set) => ({
      history: [],
      currentPath: [],
      addToHistory: (folder: Folder) =>
        set((state) => ({
          history: [...new Set([...state.history, folder].map(f => f.id))]
            .map(id => state.history.find(f => f.id === id) || folder)
            .slice(-10), // Keep last 10 folders
        })),
      updateCurrentPath: (folders: Folder[]) =>
        set(() => ({
          currentPath: folders,
        })),
      clearHistory: () =>
        set(() => ({
          history: [],
          currentPath: [],
        })),
    }),
    {
      name: 'folder-history',
      partialize: (state) => ({
        history: state.history,
        currentPath: state.currentPath,
      }),
    }
  )
);
