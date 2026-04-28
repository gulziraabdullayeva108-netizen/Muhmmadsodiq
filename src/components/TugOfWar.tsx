/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, User, Bot, AlertTriangle, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TugOfWarProps {
  onBack: () => void;
}

const QUESTIONS = [
  { q: "Apple", a: "Olma", options: ["Olma", "Anor", "Behi"] },
  { q: "Dog", a: "It", options: ["Mushuk", "It", "Ot"] },
  { q: "Sun", a: "Quyosh", options: ["Oy", "Yulduz", "Quyosh"] },
  { q: "Book", a: "Kitob", options: ["Daftar", "Kitob", "Qalam"] },
  { q: "Blue", a: "Ko'k", options: ["Sariq", "Qizil", "Ko'k"] },
  { q: "Water", a: "Suv", options: ["Suv", "Sut", "Sharbat"] },
  { q: "Jump", a: "Sakrash", options: ["Yugurish", "Sakrash", "Uxlash"] },
  { q: "Moon", a: "Oy", options: ["Quyosh", "Yulduz", "Oy"] },
  { q: "Green", a: "Yashil", options: ["Ko'k", "Yashil", "Sariq"] },
  { q: "School", a: "Maktab", options: ["Uy", "Bog'cha", "Maktab"] },
  { q: "Bird", a: "Qush", options: ["Baliq", "Qush", "It"] },
  { q: "Bread", a: "Non", options: ["Sut", "Non", "Suv"] },
];

export default function TugOfWar({ onBack }: TugOfWarProps) {
  const [position, setPosition] = useState(50); 
  const [gameStarted, setGameStarted] = useState(false);
  const [winner, setWinner] = useState<'user' | 'bot' | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [stars, setStars] = useState(0);
  const [difficulty, setDifficulty] = useState(0.4); // Bot pull strength

  // Bot logic
  useEffect(() => {
    if (gameStarted && !winner) {
      const interval = setInterval(() => {
        setPosition((prev) => {
          const next = prev - difficulty; 
          if (next <= 0) {
            setWinner('bot');
            return 0;
          }
          return next;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [gameStarted, winner, difficulty]);

  const handleAnswer = (answer: string) => {
    if (!gameStarted) setGameStarted(true);
    if (winner) return;

    if (answer === QUESTIONS[currentQ].a) {
      setStars(s => s + 1);
      setPosition((prev) => {
        const next = prev + 15; // Stronger pull
        if (next >= 100) {
          setWinner('user');
          confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
          return 100;
        }
        return next;
      });
      // Increase difficulty as player pulls more
      setDifficulty(d => d + 0.1); 
      
      // Select a random next question
      setCurrentQ(Math.floor(Math.random() * QUESTIONS.length));
    } else {
      setPosition((prev) => Math.max(0, prev - 10)); // Steeper penalty
      // Shake effect or feedback can be added here
    }
  };

  const resetGame = () => {
    setPosition(50);
    setWinner(null);
    setGameStarted(false);
    setStars(0);
    setDifficulty(0.4);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <button onClick={onBack} className="flex items-center gap-2 mb-8 font-bold border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-all uppercase text-sm">
        <ArrowLeft size={16} /> O'yinlardan chiqish
      </button>

      <div className="bg-white border-8 border-black p-6 md:p-12 relative overflow-hidden flex flex-col items-center">
        <div className="absolute top-4 right-4 flex items-center gap-1 bg-yellow-400 border-2 border-black px-3 py-1 font-black transform rotate-3">
          <Star size={16} fill="black" /> {stars}
        </div>
        <h2 className="text-3xl md:text-4xl font-black italic uppercase mb-8 text-center">Ingliz tili Arqon tortish!</h2>
        
        <div className="w-full flex justify-between items-center px-4 mb-2">
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-zinc-200 border-4 border-black flex items-center justify-center">
              <Bot size={32} />
            </div>
            <span className="font-bold text-xs md:text-base">BOT</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-lime-400 border-4 border-black flex items-center justify-center">
              <User size={32} />
            </div>
            <span className="font-bold text-xs md:text-base">SIZ</span>
          </div>
        </div>

        {/* Rope Track */}
        <div className="w-full h-12 bg-zinc-100 border-x-4 border-black relative flex items-center mb-12">
          <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-red-500 z-10" />
          <div className="absolute left-0 right-0 h-4 bg-orange-700 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.1)_10px,rgba(0,0,0,0.1)_20px)]" />
          <motion.div 
            animate={{ left: `${position}%` }}
            className="absolute -top-4 -bottom-4 w-4 bg-black flex items-center justify-center"
          >
            <div className="h-full w-1 bg-yellow-400" />
          </motion.div>
        </div>

        {!winner ? (
          <div className="w-full flex flex-col items-center gap-8">
            <div className="bg-zinc-100 border-4 border-black p-6 w-full text-center">
              <p className="text-sm font-bold uppercase mb-2 text-zinc-500">Tarjimasini toping:</p>
              <h3 className="text-5xl font-black text-black">{QUESTIONS[currentQ].q}</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
              {QUESTIONS[currentQ].options.map((opt, i) => (
                <button 
                  key={i}
                  onClick={() => handleAnswer(opt)}
                  className="bg-white border-4 border-black p-4 text-xl font-bold hover:bg-black hover:text-white transition-all uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                >
                  {opt}
                </button>
              ))}
            </div>
            <p className="font-bold italic text-red-500">To'g'ri javob bersangiz arqonni tortasiz!</p>
          </div>
        ) : (
          <div className="text-center">
            <h3 className={`text-6xl font-black uppercase italic mb-6 ${winner === 'user' ? 'text-lime-600' : 'text-red-600'}`}>
              {winner === 'user' ? 'G\'ALABA!' : 'BOT YUTDI!'}
            </h3>
            <button 
              onClick={resetGame}
              className="bg-black text-white px-8 py-4 font-bold uppercase hover:bg-zinc-800 transition-colors"
            >
              Qaytadan o'ynash
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
