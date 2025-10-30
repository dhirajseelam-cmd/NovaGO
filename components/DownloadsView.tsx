import React from 'react';
import { DownloadsIcon } from '../constants';

export const DownloadsView: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
            <DownloadsIcon className="w-24 h-24" />
            <h2 className="text-2xl font-bold mt-4 text-gray-700 dark:text-gray-300">Downloads</h2>
            <p className="mt-1">This feature is coming soon.</p>
        </div>
    );
};