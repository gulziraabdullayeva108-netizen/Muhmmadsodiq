/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Gamepad2, 
  BookOpen, 
  Users, 
  Play, 
  Volume2, 
  VolumeX, 
  ChevronRight,
  Sparkles,
  ArrowRight,
  LogOut,
  User as UserIcon,
  Edit2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { auth, signInWithGoogle, logout } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

// --- Games ---
import TugOfWar from './components/TugOfWar';
import WheelOfFortune from './components/WheelOfFortune';
import QuizGame from './components/QuizGame';
import ParentsPortal from './components/ParentsPortal';
import ChatRoom from './components/ChatRoom';
import ProfileSettings from './components/ProfileSettings';
import { MessageSquare, LogIn, Settings, ShieldCheck } from 'lucide-react';

type AgeRange = '5-8' | '9-17';
type UserType = 'child' | 'parent';
type GameType = 'tug-of-war' | 'wheel' | 'quiz' | 'chat' | 'portal' | 'profile' | 'admin' | 'none';

export default function App() {
  const [userType, setUserType] = useState<UserType | 'none'>('none');
  const [ageRange, setAgeRange] = useState<AgeRange | 'none'>('none');
  const [game, setGame] = useState<string>('none');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const ADMIN_EMAIL = 'gulziraabdullayeva108@gmail.com';

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      // Automatically redirect to profile if no photo
      if (currentUser && !currentUser.photoURL && game === 'none') {
        setGame('profile');
      }
    });
    return () => unsubscribe();
  }, [game]);

  // Background Music Logic
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.15; 
    }
  }, []);

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isAudioPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => {
          console.log("Autoplay blocked by browser. Click anywhere to play music.", e);
        });
      }
      setIsAudioPlaying(!isAudioPlaying);
    }
  };

  const handleStart = () => {
    if (audioRef.current && !isAudioPlaying) {
      audioRef.current.play().then(() => setIsAudioPlaying(true)).catch(e => console.log("Music blocked", e));
    }
  };

  const renderContent = () => {
    if (game === 'chat') return <ChatRoom />;
    if (game === 'profile') return <ProfileSettings onBack={() => setGame('none')} />;
    if (game === 'admin') {
      return (
        <div className="max-w-4xl mx-auto p-8">
          <h2 className="text-4xl font-black uppercase mb-8">Admin Dashboard</h2>
          <div className="bg-white border-8 border-black p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-xl font-bold mb-4">Xush kelibsiz, Admin!</p>
            <p className="opacity-70">Bu yerda siz foydalanuvchilar faolligini kuzatishingiz mumkin.</p>
            <div className="mt-8 border-t-4 border-black pt-8">
              <h3 className="text-2xl font-black uppercase mb-4">Tizimga kirganlar</h3>
              <p className="italic">Hozircha faqat siz adminlik huquqiga egasiz.</p>
            </div>
          </div>
          <button onClick={() => setGame('none')} className="mt-8 underline font-bold">Asosiy menyuga qaytish</button>
        </div>
      );
    }
    if (userType === 'none') {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center min-h-[60vh] gap-8 p-6"
        >
          <div className="text-center space-y-4">
            <motion.h1 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="text-6xl md:text-8xl font-black tracking-tighter text-black uppercase italic"
            >
              Articraft
            </motion.h1>
            <p className="text-xl font-medium text-zinc-600">Ingliz tilini qiziqarli o'rganamiz!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
            <button 
              onClick={() => { handleStart(); setUserType('child'); }}
              className="group relative bg-[#00FF00] border-4 border-black p-8 flex flex-col items-center gap-4 hover:-translate-y-2 hover:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
            >
              <Gamepad2 size={48} />
              <span className="text-2xl font-bold uppercase">Bolalar</span>
              <p className="text-sm opacity-70">5-17 yosh</p>
            </button>
            <button 
              onClick={() => { handleStart(); setUserType('parent'); }}
              className="group relative bg-[#FF00FF] border-4 border-black p-8 flex flex-col items-center gap-4 hover:-translate-y-2 hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer text-white"
            >
              <Users size={48} />
              <span className="text-2xl font-bold uppercase">Ota-onalar</span>
              <p className="text-sm opacity-70">Maslahatlar</p>
            </button>
            <button 
              onClick={() => { handleStart(); setGame('chat'); }}
              className="group relative bg-[#00FFFF] border-4 border-black p-8 flex flex-col items-center gap-4 hover:-translate-y-2 hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
            >
              <MessageSquare size={48} />
              <span className="text-2xl font-bold uppercase">Jamoa Chat</span>
              <p className="text-sm opacity-70">Raqam yozib a'zo qo'shing</p>
            </button>
          </div>
        </motion.div>
      );
    }

    if (userType === 'child' && ageRange === 'none') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col items-center gap-8 py-20"
        >
          <h2 className="text-4xl font-bold uppercase italic">Yoshingizni tanlang</h2>
          <div className="flex flex-wrap justify-center gap-6">
            <button 
              onClick={() => setAgeRange('5-8')}
              className="bg-sky-400 border-4 border-black p-10 text-3xl font-black hover:bg-sky-300 transition-colors rounded-none"
            >
              5 - 8 yosh
            </button>
            <button 
              onClick={() => setAgeRange('9-17')}
              className="bg-orange-500 border-4 border-black p-10 text-3xl font-black hover:bg-orange-400 transition-colors text-white rounded-none"
            >
              9 - 17 yosh
            </button>
          </div>
          <button onClick={() => setUserType('none')} className="text-zinc-500 underline">Orqaga qaytish</button>
        </motion.div>
      );
    }

    if (userType === 'parent') {
      return <ParentsPortal onBack={() => setUserType('none')} />;
    }

    if (ageRange === '5-8') {
      if (game === 'none') {
        return (
          <div className="max-w-4xl mx-auto p-6 space-y-12">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-black uppercase italic">Kichkintoylar (5-8)</h2>
              <button onClick={() => setAgeRange('none')} className="text-sm border-2 border-black px-4 py-2">Yoshni o'zgartirish</button>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div 
                onClick={() => setGame('tug-of-war')}
                className="bg-rose-400 border-4 border-black p-8 hover:transform hover:scale-105 transition-all cursor-pointer"
              >
                <Trophy size={64} className="mb-4" />
                <h3 className="text-2xl font-bold uppercase">Arqon tortish</h3>
                <p className="mt-2 font-medium">Savollarga javob bering va botni mag'lub eting!</p>
              </div>
              <div 
                onClick={() => setGame('wheel')}
                className="bg-yellow-400 border-4 border-black p-8 hover:transform hover:scale-105 transition-all cursor-pointer"
              >
                <Sparkles size={64} className="mb-4" />
                <h3 className="text-2xl font-bold uppercase">Charxpalak</h3>
                <p className="mt-2 font-medium">Bugun qaysi so'zni o'rganamiz?</p>
              </div>
            </div>
          </div>
        );
      }
      if (game === 'tug-of-war') return <TugOfWar onBack={() => setGame('none')} />;
      if (game === 'wheel') return <WheelOfFortune onBack={() => setGame('none')} />;
    }

    if (ageRange === '9-17') {
      if (game === 'none') {
        return (
          <div className="max-w-4xl mx-auto p-6 space-y-12">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-black uppercase italic">Bilimdonlar (9-17)</h2>
              <button onClick={() => setAgeRange('none')} className="text-sm border-2 border-black px-4 py-2">Yoshni o'zgartirish</button>
            </div>
            <div 
              onClick={() => setGame('quiz')}
              className="bg-indigo-600 text-white border-4 border-black p-12 hover:shadow-[15px_15px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-center mb-6">
                <BookOpen size={80} />
                <div className="bg-white text-black p-2 font-bold px-4">10 SONIYA CHALLENGE</div>
              </div>
              <h3 className="text-4xl font-black uppercase italic mb-4">Qiyin Viktorina</h3>
              <p className="text-xl opacity-90 mb-8">Tezkor viktorina! Har bir savolga bor yo'g'i 10 soniya vaqtingiz bor. Bilimingizni sinab ko'ring!</p>
              <div className="flex items-center gap-2 font-bold text-xl">
                BOSHLASH <ArrowRight className="group-hover:translate-x-2 transition-transform" />
              </div>
            </div>
          </div>
        );
      }
      if (game === 'quiz') return <QuizGame onBack={() => setGame('none')} />;
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-[#FDFCF0] font-sans selection:bg-black selection:text-white pb-20">
      {/* Header */}
      <header className="border-b-4 border-black p-4 sticky top-0 bg-[#FDFCF0] z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center relative">
          {/* Left: Exit/Reset Button */}
          <button 
            onClick={() => { setUserType('none'); setAgeRange('none'); setGame('none'); }}
            className="flex items-center gap-2 border-4 border-black px-4 py-2 font-black uppercase text-xs hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-1 active:translate-y-1 bg-white"
          >
            Chiqish ❌
          </button>

          {/* Center: Title */}
          <div 
            className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 cursor-pointer pb-2 md:pb-0" 
            onClick={() => { setUserType('none'); setAgeRange('none'); setGame('none'); }}
          >
            <div className="bg-black text-white px-6 py-2 border-4 border-black shadow-[4px_4px_0px_0px_rgba(255,0,255,1)] transform -rotate-1">
              <h1 className="text-2xl md:text-4xl font-black italic tracking-tighter uppercase whitespace-nowrap">Articraft</h1>
            </div>
          </div>
          
          {/* Right: Music & Login */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2">
                {user.email === ADMIN_EMAIL && (
                  <button 
                    onClick={() => setGame('admin')}
                    className="p-2 border-4 border-black bg-yellow-400 hover:bg-yellow-300 transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-1 active:translate-y-1"
                    title="Admin Panel"
                  >
                    <ShieldCheck size={20} />
                  </button>
                )}
                <div className="hidden sm:flex flex-col items-end mr-2">
                  <span className="text-[10px] font-black uppercase opacity-50">Profile</span>
                  <span className="text-xs font-bold truncate max-w-[100px]">{user.displayName}</span>
                </div>
                <button 
                  onClick={() => setGame('profile')}
                  className="relative group w-10 h-10 border-4 border-black"
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full rounded-none object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-white flex items-center justify-center">
                      <UserIcon size={20} />
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 bg-black text-white p-0.5 border-2 border-white rounded-none">
                    <Edit2 size={8} />
                  </div>
                </button>
                <button 
                  onClick={() => logout()}
                  className="p-2 border-4 border-black bg-white hover:bg-rose-500 hover:text-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-1 active:translate-y-1"
                  title="Chiqish"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => signInWithGoogle()}
                className="hidden md:flex items-center gap-2 border-4 border-black px-4 py-2 font-black uppercase text-xs bg-white hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-1 active:translate-y-1"
              >
                <LogIn size={16} /> Kirish
              </button>
            )}
            <button 
              onClick={toggleAudio}
              className="w-12 h-12 border-4 border-black flex items-center justify-center bg-white hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-1 active:translate-y-1"
            >
              {isAudioPlaying ? <Volume2 size={24} /> : <VolumeX size={24} />}
            </button>
          </div>
        </div>
      </header>

      <main className="mt-8">
        {renderContent()}
      </main>

      {/* Hidden Audio */}
      <audio 
        ref={audioRef} 
        loop 
        src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" 
      />
      
      {/* Visual background elements */}
      <div className="fixed bottom-10 left-10 -z-10 opacity-10 pointer-events-none hidden lg:block">
        <h1 className="text-[200px] font-black italic leading-none select-none">CREATIVE</h1>
      </div>
    </div>
  );
}
