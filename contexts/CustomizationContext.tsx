import React, { createContext, useState, useEffect, ReactNode, useCallback, useContext } from 'react';
import type { CustomizationSettings, BackgroundOption } from '../types';
import { AuthContext } from './AuthContext';

interface CustomizationContextType {
  settings: CustomizationSettings;
  saveSettings: (newSettings: Partial<CustomizationSettings>) => void;
  addBackground: (url: string) => void;
  removeBackground: (id: string) => void;
}

const PRESET_BACKGROUNDS: BackgroundOption[] = [
  { id: 'desert', url: 'https://images.unsplash.com/photo-1542401886-65d6c61db217?q=80&w=2070&auto=format&fit=crop', name: 'Desert Wave' },
  { id: 'forest', url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=2070&auto=format&fit=crop', name: 'Misty Forest' },
  { id: 'mountain', url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=2070&auto=format&fit=crop', name: 'Starry Mountain' },
  { id: 'ocean', url: 'https://images.unsplash.com/photo-1507525428034-b723a996f6ea?q=80&w=2070&auto=format&fit=crop', name: 'Beach Sunset' },
  { id: 'city', url: 'https://images.unsplash.com/photo-1480714378408-67cf0d136b79?q=80&w=2070&auto=format&fit=crop', name: 'City Night' },
  { id: 'space', url: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=2071&auto=format&fit=crop', name: 'Galaxy' },
];

const DEFAULTS: Omit<CustomizationSettings, 'backgroundOptions'> = {
  theme: 'dark',
  background: PRESET_BACKGROUNDS[0].url,
  showClock: true,
  showWeather: true,
  showShortcuts: true,
};

export const CustomizationContext = createContext<CustomizationContextType>({
  settings: { ...DEFAULTS, backgroundOptions: PRESET_BACKGROUNDS },
  saveSettings: () => {},
  addBackground: () => {},
  removeBackground: () => {},
});

export const CustomizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useContext(AuthContext);
  const [settings, setSettings] = useState<CustomizationSettings>({ ...DEFAULTS, backgroundOptions: PRESET_BACKGROUNDS });

  const getStorageKey = useCallback(() => currentUser ? `novago-customization-${currentUser.id}` : null, [currentUser]);

  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        const storedSettings = localStorage.getItem(storageKey);
        if (storedSettings) {
          const parsed = JSON.parse(storedSettings);
          const customBackgrounds = parsed.customBackgrounds || [];
          setSettings({
            ...DEFAULTS,
            ...parsed,
            backgroundOptions: [...PRESET_BACKGROUNDS, ...customBackgrounds],
          });
        } else {
          setSettings({ ...DEFAULTS, backgroundOptions: PRESET_BACKGROUNDS });
        }
      } catch (error) {
        console.error('Could not load settings from local storage', error);
      }
    } else {
      setSettings({ ...DEFAULTS, backgroundOptions: PRESET_BACKGROUNDS });
    }
  }, [currentUser, getStorageKey]);

  const persistSettings = useCallback((updatedSettings: CustomizationSettings) => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        const customBackgrounds = updatedSettings.backgroundOptions.filter(bg => bg.isCustom);
        const storableSettings = {
          theme: updatedSettings.theme,
          background: updatedSettings.background,
          showClock: updatedSettings.showClock,
          showWeather: updatedSettings.showWeather,
          showShortcuts: updatedSettings.showShortcuts,
          customBackgrounds,
        };
        localStorage.setItem(storageKey, JSON.stringify(storableSettings));
      } catch (error) {
        console.error('Could not save settings to local storage', error);
      }
    }
  }, [getStorageKey]);

  const saveSettings = useCallback((newSettings: Partial<CustomizationSettings>) => {
    setSettings(prevSettings => {
      const updatedSettings = { ...prevSettings, ...newSettings };
      persistSettings(updatedSettings);
      return updatedSettings;
    });
  }, [persistSettings]);
  
  const addBackground = useCallback((url: string) => {
    setSettings(prevSettings => {
      const newBg: BackgroundOption = {
        id: `custom-${Date.now()}`,
        url,
        name: 'Custom Image',
        isCustom: true,
      };
      const updatedSettings = {
        ...prevSettings,
        backgroundOptions: [...prevSettings.backgroundOptions, newBg],
      };
      persistSettings(updatedSettings);
      return updatedSettings;
    });
  }, [persistSettings]);
  
  const removeBackground = useCallback((id: string) => {
    setSettings(prevSettings => {
      const updatedOptions = prevSettings.backgroundOptions.filter(bg => bg.id !== id);
      const updatedSettings = {
        ...prevSettings,
        backgroundOptions: updatedOptions,
      };
      // If the removed background was the active one, revert to default
      if (prevSettings.background === prevSettings.backgroundOptions.find(bg => bg.id === id)?.url) {
        updatedSettings.background = PRESET_BACKGROUNDS[0].url;
      }
      persistSettings(updatedSettings);
      return updatedSettings;
    });
  }, [persistSettings]);

  return (
    <CustomizationContext.Provider value={{ settings, saveSettings, addBackground, removeBackground }}>
      {children}
    </CustomizationContext.Provider>
  );
};