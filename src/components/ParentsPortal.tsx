/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Lightbulb, Heart, BookOpen, Coffee, MessageCircle, Library, ExternalLink } from 'lucide-react';

interface ParentsPortalProps {
  onBack: () => void;
}

const TIPS = [
  {
    icon: <MessageCircle className="text-sky-500" />,
    title: "Kundalik muloqot",
    text: "Kechki ovqat paytida kamida 15 daqiqa ingliz tilida gaplashishga harakat qiling. Bu bolada o'ziga ishonchni oshiradi!"
  },
  {
    icon: <BookOpen className="text-emerald-500" />,
    title: "Ovoz chiqarib o'qish",
    text: "Uxlashdan oldin inglizcha ertak kitoblarni birga o'qing. Bolangizga ba'zi so'zlarni tarjima qilishga ruxsat bering."
  },
  {
    icon: <Heart className="text-rose-500" />,
    title: "Ijobiy rag'bat",
    text: "Kichik yutuqlarni ham nishonlang. Bitta yangi so'z o'rganish ham katta qadam!"
  },
  {
    icon: <Coffee className="text-amber-700" />,
    title: "O'rnak bo'ling",
    text: "O'zingiz ham ingliz tili yoki madaniyatiga qiziqayotganingizni ko'rsating."
  }
];

const AMERICAN_BOOKS = [
  {
    title: "The Very Hungry Caterpillar",
    author: "Eric Carle",
    desc: "A classic children's picture book that is perfect for early learners.",
    level: "Beginner",
    pdfUrl: "https://www.google.com/search?q=The+Very+Hungry+Caterpillar+PDF"
  },
  {
    title: "Where the Wild Things Are",
    author: "Maurice Sendak",
    desc: "A beloved story about imagination and adventure.",
    level: "Beginner",
    pdfUrl: "https://www.google.com/search?q=Where+the+Wild+Things+Are+PDF"
  },
  {
    title: "Charlotte's Web",
    author: "E.B. White",
    desc: "A beautiful story about friendship between a pig and a spider.",
    level: "Intermediate",
    pdfUrl: "https://www.google.com/search?q=Charlotte%27s+Web+PDF"
  },
  {
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    desc: "A powerful American novel about justice and innocence.",
    level: "Advanced",
    pdfUrl: "https://www.google.com/search?q=To+Kill+a+Mockingbird+PDF"
  }
];

export default function ParentsPortal({ onBack }: ParentsPortalProps) {
  const [activeTab, setActiveTab] = useState<'tips' | 'books'>('tips');

  const handleOpenPdf = (url: string, title: string) => {
    alert(`${title} kitobining PDF nusxasi qidirilmoqda... (Haqiqiy PDF fayllar mualliflik huquqi tufayli tashqi manbalarda ochiladi)`);
    window.open(url, '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <button onClick={onBack} className="flex items-center gap-2 mb-8 font-bold border-2 border-black px-4 py-2 hover:bg-black hover:text-white transition-all uppercase text-sm">
        <ArrowLeft size={16} /> Asosiy menyu
      </button>

      <div className="space-y-12">
        <header className="text-center md:text-left space-y-4">
          <h2 className="text-5xl font-black italic uppercase tracking-tighter">Ota-onalar markazi</h2>
          <p className="text-xl text-zinc-600 max-w-2xl">Farzandingizga ingliz tilini uyda o'rganishga yordam berish uchun amaliy maslahatlar va resurslar.</p>
        </header>

        <div className="flex gap-4 p-1 bg-black rounded-lg">
          <button 
            onClick={() => setActiveTab('tips')}
            className={`flex-1 py-3 px-6 font-black uppercase tracking-widest transition-all rounded-md ${activeTab === 'tips' ? 'bg-white text-black shadow-[4px_4px_0px_0px_rgba(255,100,255,1)]' : 'text-white hover:bg-zinc-800'}`}
          >
            Maslahatlar
          </button>
          <button 
            onClick={() => setActiveTab('books')}
            className={`flex-1 py-3 px-6 font-black uppercase tracking-widest transition-all rounded-md ${activeTab === 'books' ? 'bg-white text-black shadow-[4px_4px_0px_0px_rgba(100,255,255,1)]' : 'text-white hover:bg-zinc-800'}`}
          >
            Amerika Kitoblari
          </button>
        </div>

        {activeTab === 'tips' ? (
          <div className="space-y-12">
            <section className="grid md:grid-cols-2 gap-6">
              {TIPS.map((tip, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white border-4 border-black p-6 flex items-start gap-4 hover:translate-x-2 transition-transform shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                >
                  <div className="p-3 bg-zinc-100 border-2 border-black shrink-0">
                    {tip.icon}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold uppercase">{tip.title}</h3>
                    <p className="text-zinc-600 leading-relaxed text-sm md:text-base">{tip.text}</p>
                  </div>
                </motion.div>
              ))}
            </section>

            <section className="bg-amber-100 border-4 border-black p-10 relative overflow-hidden">
              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                  <Lightbulb className="text-yellow-600" size={32} />
                  <h3 className="text-3xl font-black uppercase">Birgalikdagi o'yin</h3>
                </div>
                <div className="space-y-4 max-w-2xl">
                  <p className="text-xl font-bold">"Stikerlarni qidirish"</p>
                  <p className="text-lg">
                    Uyning turli joylariga stikerlar yoki shirinliklarni yashiring. Ko'rsatmalarni faqat ingliz tilida bering! 
                    <br />
                    <span className="italic font-mono text-xs md:text-sm bg-white p-1 border border-zinc-200">"Look under the table!"</span> yoki <span className="italic font-mono text-xs md:text-sm bg-white p-1 border border-zinc-200">"Check behind the blue door!"</span>
                  </p>
                </div>
              </div>
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <BookOpen size={200} />
              </div>
            </section>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center gap-4 border-b-8 border-black pb-6">
              <Library size={48} className="text-sky-600" />
              <div>
                <h3 className="text-4xl font-black italic uppercase leading-none">English Library</h3>
                <p className="font-bold opacity-70">Siz va farzandingiz uchun eng yaxshi Amerika kitoblari</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {AMERICAN_BOOKS.map((book, i) => (
                <div key={i} className="bg-white border-4 border-black p-6 flex flex-col gap-3 relative hover:scale-[1.02] transition-transform shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <div className="absolute top-4 right-4 bg-black text-white px-2 py-1 text-[10px] font-black uppercase tracking-tighter">
                    {book.level}
                  </div>
                  <h4 className="text-2xl font-black uppercase leading-tight tracking-tighter">{book.title}</h4>
                  <div className="text-sm font-bold text-rose-600">by {book.author}</div>
                  <p className="text-zinc-600 font-medium italic text-sm">"{book.desc}"</p>
                  <button 
                    onClick={() => handleOpenPdf(book.pdfUrl, book.title)}
                    className="mt-4 flex items-center justify-center gap-2 bg-black text-white py-3 font-black uppercase text-xs hover:bg-zinc-800 transition-colors shadow-[4px_4px_0px_0px_rgba(255,20,147,1)] active:shadow-none active:translate-x-1 active:translate-y-1"
                  >
                    PDF ni o'qish <BookOpen size={14} />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        <footer className="pt-10 border-t-2 border-zinc-100 text-center text-zinc-400 italic">
          <p>© Articraft Ota-onalar uchun - Kelajak avlodni birgalikda tarbiyalaymiz.</p>
        </footer>
      </div>
    </div>
  );
}
