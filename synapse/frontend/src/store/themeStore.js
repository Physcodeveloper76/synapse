import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const applyTheme = (themeId) => {
  document.documentElement.setAttribute('data-theme', themeId);
};

const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',

      initTheme: () => {
        applyTheme(get().theme);
      },

      setTheme: (themeId) => {
        applyTheme(themeId);
        set({ theme: themeId });
      },

      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light';
        applyTheme(next);
        set({ theme: next });
      },
    }),
    { name: 'synapse-theme' }
  )
);

export default useThemeStore;
