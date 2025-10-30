import React, { useContext } from 'react';
import { CustomizationContext } from '../../contexts/CustomizationContext';
import { SunIcon, CloudIcon } from '../../constants';

export const WeatherWidget: React.FC = () => {
    const { settings } = useContext(CustomizationContext);

    if (!settings.showWeather) return null;

    return (
        <div className="flex items-center gap-3 p-3 bg-black/30 backdrop-blur-sm rounded-full" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
            <SunIcon className="w-8 h-8 text-yellow-300" />
            <div>
                <p className="font-bold text-lg text-white">72°F</p>
                <p className="text-xs text-gray-200">Sunny, San Francisco</p>
            </div>
        </div>
    );
};