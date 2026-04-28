/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, RefreshCw, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface WheelOfFortuneProps {
  onBack: () => void;
}

const ITEMS = [
  "Apple 🍎", "Bear 🐻", "Cat 🐱", "Dog 🐶", 
  "Elephant 🐘", "Fish 🐟", "Giraffe 🦒", "Ice Cream 🍦"
];

export default function WheelOfFortune({ onBack }: WheelOfFortuneProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [items, setItems] = useState<string[]>(["Bilol", "Mustafo", "Muhammadso...", "Mohinur", "Ma'suma", "Muhammadali", "Abubakir"]);
  const [nextItem, setNextItem] = useState("");
  const spinRef = useRef<number>(0);

  const COLORS = [
    '#e471b0', // purple
    '#91d1c2', // teal/mint
    '#e86060', // red
    '#4cc0b0', // dark mint
    '#4db9db', // blue
    '#92c0a9', // green
    '#f1e1a5', // yellow
    '#e471b0', // repeat
  ];

  const addItem = () => {
    if (nextItem && items.length < 12) {
      setItems([...items, nextItem]);
      setNextItem("");
    }
  };

  const startSpin = () => {
    if (isSpinning || items.length === 0) return;
    
    setIsSpinning(true);
    setResult(null);
    
    const extraRotations = 8 + Math.random() * 5; 
    const totalRotation = spinRef.current + (extraRotations * 360);
    spinRef.current = totalRotation;
    
    setRotation(totalRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const actualRotation = totalRotation % 360;
      // Index calculation based on rotation
      const segmentAngle = 360 / items.length;
      // The 0 degree in my SVG is at the top (shifted by segmentAngle/2 for centering)
      const index = Math.floor(((360 - (actualRotation % 360)) / segmentAngle) % items.length);
      setResult(items[index]);
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }, 4000);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-10">
      <button onClick={onBack} className="flex items-center gap-2 mb-8 font-bold border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-all uppercase text-sm">
        <ArrowLeft size={16} /> O'yinlardan chiqish
      </button>

      <div className="flex flex-col lg:flex-row items-center justify-center gap-16">
        <div className="flex flex-col items-center">
          <div className="relative">
            {/* The Outer Shadow/Glow */}
            <div className="absolute inset-[-20px] rounded-full bg-orange-400 blur-xl opacity-30 animate-pulse" />
            
            {/* Pointer - Top centered */}
            <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 z-30 drop-shadow-lg">
              <div className="w-10 h-16 bg-gradient-to-b from-yellow-400 to-orange-500 border-2 border-orange-600" style={{ clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }} />
            </div>

            {/* The Wheel */}
            <motion.div 
              animate={{ rotate: rotation }}
              transition={{ duration: 4, ease: [0.15, 0, 0.15, 1] }} // smooth spin
              className="w-[320px] h-[320px] md:w-[500px] md:h-[500px] rounded-full border-[12px] border-orange-500 relative overflow-hidden bg-white shadow-2xl overflow-hidden"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                {items.map((item, idx) => {
                  const angle = 360 / items.length;
                  const startAngle = angle * idx;
                  const endAngle = angle * (idx + 1);
                  
                  // Helper to convert polar to cartesian
                  const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180);
                  const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180);
                  const x2 = 50 + 50 * Math.cos((Math.PI * endAngle) / 180);
                  const y2 = 50 + 50 * Math.sin((Math.PI * endAngle) / 180);
                  const largeArc = angle > 180 ? 1 : 0;

                  return (
                    <g key={idx}>
                      <path 
                        d={`M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArc} 1 ${x2} ${y2} Z`}
                        fill={COLORS[idx % COLORS.length]}
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="0.5"
                      />
                      {/* Text label */}
                      <g transform={`rotate(${startAngle + angle / 2}, 50, 50)`}>
                        <text 
                          x="75" 
                          y="50" 
                          fill="black" 
                          fontSize="4" 
                          fontWeight="900"
                          textAnchor="middle" 
                          transform="rotate(90, 75, 50)"
                          className="font-sans uppercase tracking-tighter"
                        >
                          {item}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            </motion.div>

            {/* Center Button */}
            <button 
              onClick={startSpin}
              disabled={isSpinning}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 md:w-48 md:h-48 z-20 rounded-full border-8 border-white bg-gradient-to-br from-yellow-300 via-orange-400 to-orange-600 shadow-2xl flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform group cursor-pointer"
            >
              <RefreshCw className={`text-black w-8 h-8 md:w-12 md:h-12 ${isSpinning ? 'animate-spin' : 'group-hover:rotate-180 transition-transform'}`} />
              <span className="text-black font-black text-xs md:text-xl uppercase tracking-tighter">AYLANTIR!</span>
            </button>
          </div>

          {result && (
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-12 text-center bg-black text-white p-6 border-4 border-orange-500 shadow-xl"
            >
              <p className="text-sm font-bold uppercase mb-1 text-zinc-400 tracking-widest">G'olib:</p>
              <h3 className="text-5xl font-black italic uppercase text-yellow-400 mb-6">{result}</h3>
              
              <div className="flex flex-col gap-3">
                <p className="text-xs font-bold uppercase tracking-tight">Bu ismni ro'yxatdan o'chiramizmi?</p>
                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                      setItems(items.filter(it => it !== result));
                      setResult(null);
                    }}
                    className="flex-1 bg-rose-600 hover:bg-rose-700 py-2 font-black uppercase text-xs transition-colors"
                  >
                    Ha, o'chirish
                  </button>
                  <button 
                    onClick={() => setResult(null)}
                    className="flex-1 bg-zinc-700 hover:bg-zinc-600 py-2 font-black uppercase text-xs transition-colors"
                  >
                    Yo'q, davom etish
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Editor Sidebar */}
        <div className="w-full max-w-[300px] bg-white border-4 border-black p-6 space-y-6 shadow-[10px_10px_0px_0px_rgba(0,0,0,1)]">
          <div className="flex items-center gap-2 border-b-4 border-black pb-4">
            <div className="p-2 bg-yellow-400 border-2 border-black">
              <Star size={20} fill="black" />
            </div>
            <h3 className="font-black uppercase text-xl">Tahrirlash</h3>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-black uppercase">Yangi qo'shish</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={nextItem}
                onChange={(e) => setNextItem(e.target.value)}
                placeholder="Ism kiriting..."
                className="flex-1 border-4 border-black p-3 text-sm focus:outline-none bg-zinc-50 font-bold"
                onKeyDown={(e) => e.key === 'Enter' && addItem()}
              />
              <button onClick={addItem} className="bg-black text-white px-4 font-black text-2xl hover:bg-zinc-800 transition-colors">+</button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase">Hozirgi ro'yxat ({items.length}/12)</label>
            <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {items.map((it, i) => (
                <div key={i} className="bg-zinc-100 border-2 border-black px-3 py-2 text-sm font-bold flex items-center justify-between group hover:bg-zinc-200 transition-colors">
                  <span className="truncate">{it}</span>
                  <button onClick={() => setItems(items.filter((_, idx) => idx !== i))} className="text-red-500 hover:scale-125 transition-transform">×</button>
                </div>
              ))}
            </div>
          </div>
          
          <p className="text-[10px] text-zinc-400 font-bold italic">Ma'lumot: Wheel ko'rinishi chiroyli chiqishi uchun 12 tadan oshirmaslik tavsiya etiladi.</p>
        </div>
      </div>
    </div>
  );
}
