import React, { useState } from 'react';
import { ClockWidget } from './widgets/ClockWidget';
import { WeatherWidget } from './widgets/WeatherWidget';
import { ShortcutsWidget } from './widgets/ShortcutsWidget';
import { GearIcon } from '../constants';
import { CustomizationPanel } from './CustomizationPanel';

interface HomescreenViewProps {
  onNavigate: (query: string) => void;
}

export const HomescreenView: React.FC<HomescreenViewProps> = ({ onNavigate }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-8 relative text-white">
      <CustomizationPanel isOpen={isPanelOpen} onClose={() => setIsPanelOpen(false)} />
      
      <div className="absolute top-5 right-5">
        {/* Placeholder for potential future features like search bar */}
      </div>

      <main className="flex flex-col items-center justify-center flex-grow text-center">
        <ClockWidget />
        <div className="flex items-center gap-8 mt-8">
            <WeatherWidget />
        </div>
        <ShortcutsWidget onNavigate={onNavigate} />
      </main>

      <div className="absolute bottom-5 right-5">
        <button 
          onClick={() => setIsPanelOpen(true)}
          className="p-3 rounded-full bg-black/30 hover:bg-black/50 backdrop-blur-sm transition-colors"
          aria-label="Customize Homescreen"
        >
          <GearIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
