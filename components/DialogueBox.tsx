
import React from 'react';
import { DialogueLine } from '../types';

interface DialogueBoxProps {
  dialogue: DialogueLine[];
  onFinished: () => void;
}

const DialogueBox: React.FC<DialogueBoxProps> = ({ dialogue, onFinished }) => {
  const [currentIndex, setCurrentIndex] = React.useState(0);

  const handleNext = () => {
    if (currentIndex < dialogue.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onFinished();
    }
  };

  const currentLine = dialogue[currentIndex];

  return (
    <div className="absolute bottom-0 left-0 right-0 p-8 bg-black bg-opacity-70 animate-slide-up" onClick={handleNext}>
      <div className="max-w-4xl mx-auto border-2 border-gray-600 bg-gray-900 p-6 rounded-lg cursor-pointer">
        <p className="text-xl font-bold text-purple-400 mb-2 font-cinzel">{currentLine.speaker}</p>
        <p className="text-lg text-gray-200">{currentLine.text}</p>
        <div className="text-right text-sm text-gray-500 mt-4">Devam etmek için tıkla...</div>
      </div>
    </div>
  );
};

export default DialogueBox;
