import React, { useState, useEffect, useContext } from 'react';
import { CustomizationContext } from '../../contexts/CustomizationContext';

export const ClockWidget: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const { settings } = useContext(CustomizationContext);

  useEffect(() => {
    const timerId = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timerId);
  }, []);

  if (!settings.showClock) return null;

  return (
    <div className="text-center text-white" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.7)' }}>
      <h1 className="text-7xl md:text-9xl font-bold tracking-tight">
        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}
      </h1>
    </div>
  );
};