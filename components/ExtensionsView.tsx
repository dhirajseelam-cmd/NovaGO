import React from 'react';
import { ExtensionsIcon } from '../constants';

export const ExtensionsView: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
            <ExtensionsIcon className="w-24 h-24" />
            <h2 className="text-2xl font-bold mt-4 text-gray-700 dark:text-gray-300">Extensions</h2>
            <p className="mt-1">This feature is coming soon.</p>
        </div>
    );
};