import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Check, Camera, Palette, User, Save } from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { updateProfile } from 'firebase/auth';

interface ProfileSettingsProps {
  onBack: () => void;
}

const COLORS = [
  { name: 'Red', class: 'bg-rose-500' },
  { name: 'Blue', class: 'bg-blue-500' },
  { name: 'Black', class: 'bg-black text-white' },
  { name: 'White', class: 'bg-white border-4 border-black text-black' },
  { name: 'Yellow', class: 'bg-yellow-400' },
];

export default function ProfileSettings({ onBack }: ProfileSettingsProps) {
  const [name, setName] = useState(auth.currentUser?.displayName || '');
  const [photoUrl, setPhotoUrl] = useState(auth.currentUser?.photoURL || '');
  const [selectedColor, setSelectedColor] = useState('bg-white border-4 border-black text-black');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      if (auth.currentUser) {
        const docRef = doc(db, 'users', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setSelectedColor(data.profileColor || 'bg-white border-4 border-black text-black');
        }
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    setMessage('');

    try {
      // 1. Update Firebase Auth Profile
      await updateProfile(auth.currentUser, {
        displayName: name,
        photoURL: photoUrl
      });

      // 2. Update Firestore User Document
      const userRef = doc(db, 'users', auth.currentUser.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        await updateDoc(userRef, {
          displayName: name,
          photoURL: photoUrl,
          profileColor: selectedColor
        });
      } else {
        await setDoc(userRef, {
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          displayName: name,
          photoURL: photoUrl,
          profileColor: selectedColor,
          createdAt: new Date().toISOString()
        });
      }

      setMessage('Profil muvaffaqiyatli saqlandi!');
      setTimeout(() => onBack(), 1500);
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage('Xatolik yuz berdi. Qaytadan urinib ko\'ring.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 md:p-12 overflow-y-auto">
      <header className="flex justify-between items-center mb-12">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter">Profilni Sozlash</h2>
        <button onClick={onBack} className="p-2 border-4 border-black hover:bg-black hover:text-white transition-all">
          <X size={24} />
        </button>
      </header>

      <div className="space-y-10">
        {/* Profile Image Section */}
        <div className="flex flex-col items-center gap-4">
          <div className="relative group">
            {photoUrl ? (
              <img 
                src={photoUrl} 
                alt="Profile" 
                className={`w-32 h-32 border-8 border-black ${selectedColor} object-cover shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]`}
              />
            ) : (
              <div className={`w-32 h-32 border-8 border-black ${selectedColor} flex flex-col items-center justify-center shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]`}>
                <User size={48} />
                {!photoUrl && <span className="text-[10px] font-black uppercase mt-1">Rasm yo'q</span>}
              </div>
            )}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
              <Camera className="text-white" size={32} />
              <input 
                type="text" 
                placeholder="Rasm URL..."
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={(e) => setPhotoUrl(e.target.value)}
              />
            </div>
          </div>
          {!photoUrl && (
            <p className="text-rose-500 font-bold text-xs uppercase animate-pulse">Iltimos, rasm yuklang (URL orqali)</p>
          )}
        </div>

        {/* Name Input */}
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest">To'liq ismingiz</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border-4 border-black p-4 text-xl font-bold focus:outline-none focus:ring-4 ring-lime-200"
            placeholder="Ismingizni yozing..."
          />
        </div>

        {/* Color Palette */}
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-xs font-black uppercase tracking-widest">
            <Palette size={16} /> Profil Rangini tanlang
          </label>
          <div className="flex flex-wrap gap-4">
            {COLORS.map((c) => (
              <button 
                key={c.name}
                onClick={() => setSelectedColor(c.class)}
                className={`w-12 h-12 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-transform active:translate-x-1 active:translate-y-1 ${c.class} ${selectedColor === c.class ? 'ring-4 ring-lime-400 scale-110' : ''}`}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-8">
          {message && (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`mb-4 p-4 border-4 border-black font-bold text-center ${message.includes('muvaffaqiyatli') ? 'bg-lime-400' : 'bg-rose-400'}`}
            >
              {message}
            </motion.div>
          )}
          <button 
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-black text-white p-6 font-black uppercase text-xl shadow-[8px_8px_0px_0px_rgba(0,255,0,1)] hover:bg-zinc-800 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {loading ? <X className="animate-spin" /> : <Save />}
            Saqlash
          </button>
        </div>
      </div>
    </div>
  );
}
