'use client';

import { useTheme } from  '../components/ThemeProvider';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

 const isActive = (value: string) =>
    theme === value ? 'active fw-bold' : '';

  return (
    <div className="settings-panel p-3 rounded shadow-sm">
      <h2 className="mb-3">Settings</h2>

      <div className="mb-4">
        <h5 className="mb-2">Theme</h5>

        <div className="btn-group-vertical w-100">
          <button
            className={`btn btn-outline-primary ${isActive('light')}`}
            onClick={() => setTheme('light')}
          >
            Light Theme
          </button>

          <button
            className={`btn btn-outline-primary ${isActive('dark')}`}
            onClick={() => setTheme('dark')}
          >
            Dark Theme
          </button>
        </div>
      </div>
    </div>
  );
}
