import React, { useContext } from 'react';
import { CustomizationContext } from '../../contexts/CustomizationContext';
import { HubIcon, HistoryIcon, ExtensionsIcon, DownloadsIcon } from '../../constants';

interface ShortcutsWidgetProps {
  onNavigate: (url: string) => void;
}

const shortcuts = [
  { name: 'LLM Hub', icon: HubIcon, url: 'novago://hub' },
  { name: 'History', icon: HistoryIcon, url: 'novago://history' },
  { name: 'Extensions', icon: ExtensionsIcon, url: 'novago://extensions' },
  { name: 'Downloads', icon: DownloadsIcon, url: 'novago://downloads' },
];

export const ShortcutsWidget: React.FC<ShortcutsWidgetProps> = ({ onNavigate }) => {
  const { settings } = useContext(CustomizationContext);

  if (!settings.showShortcuts) return null;

  return (
    <div className="mt-12">
      <div className="flex items-center justify-center gap-4">
        {shortcuts.map(shortcut => (
          <button
            key={shortcut.name}
            onClick={() => onNavigate(shortcut.url)}
            className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-white/10 transition-colors w-24"
          >
            <div className="w-12 h-12 bg-black/30 rounded-full flex items-center justify-center">
              <shortcut.icon className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm text-white font-medium">{shortcut.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
