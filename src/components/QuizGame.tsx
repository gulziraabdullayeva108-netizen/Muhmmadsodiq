/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Clock, CheckCircle2, XCircle, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

interface QuizGameProps {
  onBack: () => void;
}

interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const ALL_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "Which of these is a 'synonym' for 'Gigantic'?",
    options: ["Tiny", "Huge", "Smart", "Brave"],
    correctAnswer: 1,
    explanation: "Gigantic and Huge both mean very large!"
  },
  {
    id: 2,
    text: "Choose the correct past tense: 'He ______ to the park yesterday.'",
    options: ["go", "goes", "went", "gone"],
    correctAnswer: 2,
    explanation: "The past tense of 'go' is 'went'."
  },
  {
    id: 3,
    text: "What is the plural form of 'Cactus'?",
    options: ["Cactuses", "Cactis", "Cacti", "Cacties"],
    correctAnswer: 2,
    explanation: "In English, many Latin words ending in -us become -i in plural."
  },
  {
    id: 4,
    text: "Identify the adjective: 'The beautiful rainbow appeared after the rain.'",
    options: ["rainbow", "beautiful", "appeared", "rain"],
    correctAnswer: 1,
    explanation: "Adjectives describe nouns. 'Beautiful' describes the rainbow."
  },
  {
    id: 5,
    text: "Complete the idiom: 'Break a ____!'",
    options: ["hand", "leg", "heart", "rule"],
    correctAnswer: 1,
    explanation: "'Break a leg' means good luck in theatre slang."
  },
  {
    id: 6,
    text: "Which sentence is correct?",
    options: [
      "She don't like pizza",
      "She doesn't likes pizza",
      "She doesn't like pizza",
      "She not likes pizza"
    ],
    correctAnswer: 2,
    explanation: "With 'she/he/it', we use 'doesn't' + base verb form."
  },
  {
    id: 7,
    text: "What is an 'Antonym' of 'Ancient'?",
    options: ["Old", "Modern", "Historic", "Broken"],
    correctAnswer: 1,
    explanation: "Antonyms are opposites. Modern is the opposite of Ancient."
  },
  {
    id: 8,
    text: "Which word is a noun?",
    options: ["Running", "Fast", "Happiness", "Quickly"],
    correctAnswer: 2,
    explanation: "Happiness is an abstract noun. Running is a verb form, Fast is an adjective, and Quickly is an adverb."
  },
  {
    id: 9,
    text: "Pick the correct spelling:",
    options: ["Recieve", "Receive", "Receve", "Riceive"],
    correctAnswer: 1,
    explanation: "Remember the rule: 'I before E except after C'."
  },
  {
    id: 10,
    text: "What is the capital of England?",
    options: ["Paris", "Berlin", "London", "Madrid"],
    correctAnswer: 2,
    explanation: "London is the capital and largest city of England and the UK."
  }
];

export default function QuizGame({ onBack }: QuizGameProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [gameState, setGameState] = useState<'playing' | 'result' | 'finished'>('playing');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  // Initialize and shuffle questions
  useEffect(() => {
    const shuffled = [...ALL_QUESTIONS].sort(() => Math.random() - 0.5);
    setQuestions(shuffled.slice(0, 5)); // Pick 5 random questions per session
  }, []);

  const nextQuestion = useCallback(() => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setTimeLeft(10);
      setGameState('playing');
      setSelectedIdx(null);
    } else {
      setGameState('finished');
      confetti({
        particleCount: 200,
        spread: 120,
        origin: { y: 0.6 }
      });
    }
  }, [currentIdx, questions.length]);

  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0 && questions.length > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && gameState === 'playing' && questions.length > 0) {
      handleAnswer(-1); // Timeout
    }
  }, [timeLeft, gameState, questions.length]);

  const handleAnswer = (idx: number) => {
    if (gameState !== 'playing' || questions.length === 0) return;
    
    setSelectedIdx(idx);
    setGameState('result');
    
    if (idx === questions[currentIdx].correctAnswer) {
      setScore(prev => prev + 1);
    }

    setTimeout(() => {
      nextQuestion();
    }, 2000);
  };

  if (questions.length === 0) return <div className="p-12 text-center font-black">Loading Questions...</div>;

  if (gameState === 'finished') {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <div className="bg-black text-white p-12 border-8 border-white shadow-[0_0_20px_rgba(0,0,0,0.2)]">
          <Trophy size={100} className="mx-auto mb-6 text-yellow-400" />
          <h2 className="text-5xl font-black italic uppercase mb-4 text-lime-400">Vazifa bajarildi!</h2>
          <p className="text-2xl mb-8">Sizning natijangiz: <span className="text-4xl font-black">{score} / {questions.length}</span></p>
          <div className="flex flex-col gap-4">
            <button 
              onClick={() => {
                const reshuffled = [...ALL_QUESTIONS].sort(() => Math.random() - 0.5);
                setQuestions(reshuffled.slice(0, 5));
                setCurrentIdx(0);
                setScore(0);
                setTimeLeft(10);
                setGameState('playing');
                setSelectedIdx(null);
              }}
              className="bg-white text-black px-8 py-4 font-bold uppercase transition-colors hover:bg-zinc-200"
            >
              Qaytadan urinish
            </button>
            <button onClick={onBack} className="text-zinc-400 hover:text-white underline">Asosiy menyu</button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx];

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <button onClick={onBack} className="flex items-center gap-2 font-bold border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-all uppercase text-sm">
          <ArrowLeft size={16} /> Viktorinadan chiqish
        </button>
        <div className="flex items-center gap-4">
          <div className="font-bold uppercase bg-black text-white px-2 italic">Savol {currentIdx + 1}/{questions.length}</div>
          <div className="flex items-center gap-2 bg-rose-500 text-white px-4 py-1 font-black rounded-full border-2 border-black">
            <Clock size={16} /> {timeLeft}s
          </div>
        </div>
      </div>

      <div className="bg-white border-4 border-black p-8 md:p-12 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <motion.div 
          key={currentIdx}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-8"
        >
          <h3 className="text-3xl font-black leading-tight">{currentQ.text}</h3>

          <div className="grid gap-4">
            {currentQ.options.map((opt, idx) => {
              let style = "bg-white border-2 border-black text-left p-4 font-bold text-lg hover:bg-zinc-50 transition-all";
              let icon = null;

              if (gameState === 'result') {
                if (idx === currentQ.correctAnswer) {
                  style = "bg-lime-400 border-2 border-black text-left p-4 font-bold text-lg pointer-events-none";
                  icon = <CheckCircle2 className="inline ml-2" />;
                } else if (idx === selectedIdx) {
                  style = "bg-rose-400 border-2 border-black text-left p-4 font-bold text-lg pointer-events-none opacity-50";
                  icon = <XCircle className="inline ml-2" />;
                } else {
                  style = "bg-zinc-100 border-2 border-zinc-300 text-left p-4 font-bold text-lg pointer-events-none opacity-50 text-zinc-400";
                }
              }

              return (
                <button 
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className={style}
                >
                  {String.fromCharCode(65 + idx)}. {opt} {icon}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {gameState === 'result' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-indigo-50 border-l-8 border-indigo-500 italic font-medium"
              >
                {currentQ.explanation}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="mt-8 overflow-hidden h-3 bg-zinc-100 border-2 border-black rounded-full">
        <motion.div 
          className="h-full bg-black"
          initial={{ width: 0 }}
          animate={{ width: `${(currentIdx / questions.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
