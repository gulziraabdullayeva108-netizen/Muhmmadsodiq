import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Users, UserPlus, Hash, MessageSquare, Copy, Trash2, Edit2, X, Check } from 'lucide-react';

interface Message {
  id: string;
  user: string;
  text: string;
  timestamp: number;
}

export default function ChatRoom() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [memberCount, setMemberCount] = useState(0);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    if (/^\d+$/.test(input.trim())) {
      const count = parseInt(input.trim());
      setMemberCount(prev => prev + count);
      const newMessage: Message = {
        id: Date.now().toString(),
        user: 'Tizim',
        text: `${count} ta yangi a'zo qo'shildi!`,
        timestamp: Date.now()
      };
      setMessages([...messages, newMessage]);
      setInput('');
      return;
    }

    const newMessage: Message = {
      id: Date.now().toString(),
      user: 'Siz',
      text: input,
      timestamp: Date.now()
    };
    setMessages([...messages, newMessage]);
    setInput('');
  };

  const deleteMessage = (id: string) => {
    setMessages(messages.filter(m => m.id !== id));
    setSelectedMessageId(null);
  };

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Nusxalandi!');
    setSelectedMessageId(null);
  };

  const startEdit = (m: Message) => {
    setEditingMessageId(m.id);
    setEditInput(m.text);
    setSelectedMessageId(null);
  };

  const saveEdit = () => {
    setMessages(messages.map(m => m.id === editingMessageId ? { ...m, text: editInput } : m));
    setEditingMessageId(null);
    setEditInput('');
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 h-[80vh] flex flex-col gap-4">
      <header className="flex justify-between items-center bg-black text-white p-6 border-b-8 border-rose-500 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)]">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-rose-500" />
          <h2 className="text-3xl font-black italic uppercase italic tracking-tighter">Articraft Chat</h2>
        </div>
        <div className="flex items-center gap-4 bg-zinc-800 px-4 py-2 rounded-full border-2 border-white">
          <Users size={20} className="text-lime-400" />
          <span className="font-black font-mono text-xl">{memberCount}</span>
        </div>
      </header>

      <div className="flex-1 bg-white border-4 border-black p-4 overflow-y-auto space-y-6 custom-scrollbar relative" ref={scrollRef}>
        <AnimatePresence>
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 text-center">
              <Hash size={60} />
              <p className="font-black uppercase mt-4">Xabarlar hali yo'q.<br/>Biror raqam yozing va a'zolar qo'shing!</p>
            </div>
          ) : (
            messages.map((m) => (
              <motion.div 
                key={m.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`flex flex-col group ${m.user === 'Siz' ? 'items-end' : 'items-start'}`}
              >
                <div className="relative">
                  <div 
                    onClick={() => m.user === 'Siz' && setSelectedMessageId(selectedMessageId === m.id ? null : m.id)}
                    className={`max-w-[85%] p-4 border-4 border-black font-bold text-base cursor-pointer transition-all ${
                      m.user === 'Siz' 
                        ? 'bg-lime-400 text-black rounded-l-2xl rounded-tr-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' 
                        : 'bg-zinc-100 rounded-r-2xl rounded-tl-2xl'
                    }`}
                  >
                    <span className="block text-[10px] uppercase opacity-50 mb-1 tracking-widest">{m.user}</span>
                    {editingMessageId === m.id ? (
                      <div className="flex flex-col gap-2">
                        <textarea 
                          value={editInput}
                          onChange={(e) => setEditInput(e.target.value)}
                          className="w-full bg-white border-2 border-black p-2 font-mono text-sm"
                          autoFocus
                        />
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => setEditingMessageId(null)} className="p-1 hover:bg-rose-100"><X size={16} /></button>
                          <button onClick={saveEdit} className="p-1 hover:bg-lime-100"><Check size={16} /></button>
                        </div>
                      </div>
                    ) : (
                      m.text
                    )}
                  </div>

                  {/* Context Menu Overlay */}
                  {selectedMessageId === m.id && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute bottom-full right-0 mb-2 bg-black text-white border-2 border-white flex flex-col p-1 z-50 shadow-xl min-w-[120px]"
                    >
                      <button onClick={() => copyMessage(m.text)} className="p-3 hover:bg-zinc-800 flex items-center gap-2 text-xs uppercase font-black text-left">
                        <Copy size={16} /> Nusxalash
                      </button>
                      <button onClick={() => startEdit(m)} className="p-3 hover:bg-zinc-800 flex items-center gap-2 text-xs uppercase font-black text-left text-orange-400">
                        <Edit2 size={16} /> Tahrirlash
                      </button>
                      <button onClick={() => deleteMessage(m.id)} className="p-3 hover:bg-zinc-800 flex items-center gap-2 text-xs uppercase font-black text-left text-rose-500">
                        <Trash2 size={16} /> O'chirish
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-4">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Xabar yoki raqam yozing..."
          className="flex-1 border-4 border-black p-4 font-black text-lg focus:outline-none focus:ring-4 ring-rose-200 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
        />
        <button 
          onClick={handleSend}
          className="bg-black text-white p-4 aspect-square border-4 border-black hover:bg-zinc-800 transition-colors shadow-[4px_4px_0px_0px_rgba(255,100,255,1)] active:shadow-none active:translate-x-1 active:translate-y-1"
        >
          <Send />
        </button>
      </div>
    </div>
  );
}
