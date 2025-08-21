
import React from 'react';
import { SpinnerIcon } from './icons';

interface SpinnerProps {
  message: string;
}

const Spinner: React.FC<SpinnerProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-gray-800/50 rounded-lg">
      <SpinnerIcon className="animate-spin h-12 w-12 text-indigo-400" />
      <p className="mt-4 text-lg font-medium text-gray-300">{message}</p>
    </div>
  );
};

export default Spinner;