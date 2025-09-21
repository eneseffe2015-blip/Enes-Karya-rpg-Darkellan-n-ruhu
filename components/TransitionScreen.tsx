
import React from 'react';

interface TransitionScreenProps {
  title: string;
  message: string;
  buttonText: string;
  onContinue: () => void;
}

const TransitionScreen: React.FC<TransitionScreenProps> = ({ title, message, buttonText, onContinue }) => {
  return (
    <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col justify-center items-center z-50 animate-fade-in">
      <div className="bg-gray-800 border-2 border-purple-500 rounded-lg p-10 text-center shadow-2xl shadow-purple-500/20">
        <h1 className="text-5xl font-bold text-purple-300 mb-4 font-cinzel">{title}</h1>
        <p className="text-xl text-gray-300 mb-8">{message}</p>
        <button
          onClick={onContinue}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105"
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
};

export default TransitionScreen;
