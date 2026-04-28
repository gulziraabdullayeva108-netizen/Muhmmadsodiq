import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Users, Hash, MessageSquare, Copy, Trash2, Edit2, X, Check, Loader2 } from 'lucide-react';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp, 
  deleteDoc, 
  doc, 
  updateDoc,
  limit 
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface Message {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: any;
}

export default function ChatRoom() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userProfiles, setUserProfiles] = useState<Record<string, any>>({});
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
    const errInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
      },
      operationType,
      path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    alert("Xatolik yuz berdi. Iltimos, tizimga kirganingizni va ruxsatingiz borligini tekshiring.");
  };

  useEffect(() => {
    const q = query(collection(db, 'chat_messages'), orderBy('timestamp', 'asc'), limit(50));
    
    // Fetch users profiles to get latest names/colors
    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const profiles: Record<string, any> = {};
      snapshot.forEach(doc => {
        profiles[doc.id] = doc.data();
      });
      setUserProfiles(profiles);
    });

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chat_messages');
      setLoading(false);
    });

    return () => { unsubscribe(); unsubUsers(); };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    if (!auth.currentUser) {
      alert("Xabar yozish uchun tizimga kiring!");
      return;
    }

    const path = 'chat_messages';
    try {
      await addDoc(collection(db, path), {
        text: input,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonim',
        timestamp: serverTimestamp()
      });
      setInput('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const deleteMessage = async (id: string) => {
    const path = `chat_messages/${id}`;
    try {
      await deleteDoc(doc(db, 'chat_messages', id));
      setSelectedMessageId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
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

  const saveEdit = async () => {
    if (!editingMessageId) return;
    const path = `chat_messages/${editingMessageId}`;
    try {
      await updateDoc(doc(db, 'chat_messages', editingMessageId), {
        text: editInput
      });
      setEditingMessageId(null);
      setEditInput('');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const isMyMessage = (userId: string) => auth.currentUser?.uid === userId;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 h-[80vh] flex flex-col gap-4">
      <header className="flex justify-between items-center bg-black text-white p-6 border-b-8 border-rose-500 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)]">
        <div className="flex items-center gap-3">
          <MessageSquare className="text-rose-500" />
          <h2 className="text-3xl font-black italic uppercase italic tracking-tighter">Articraft Chat</h2>
        </div>
        <div className="flex items-center gap-4 bg-zinc-800 px-4 py-2 rounded-full border-2 border-white">
          <Users size={20} className="text-lime-400" />
          <span className="font-black font-mono text-xl">{messages.length}</span>
        </div>
      </header>

      <div className="flex-1 bg-white border-4 border-black p-4 overflow-y-auto space-y-6 custom-scrollbar relative" ref={scrollRef}>
        <AnimatePresence>
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center">
              <Loader2 className="animate-spin text-rose-500" size={40} />
              <p className="font-black uppercase mt-4 text-xs">Yuklanmoqda...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 text-center">
              <Hash size={60} />
              <p className="font-black uppercase mt-4">Xabarlar hali yo'q.<br/>Birinchi bo'lib yozing!</p>
            </div>
          ) : (
            messages.map((m) => (
              <motion.div 
                key={m.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`flex flex-col group ${isMyMessage(m.userId) ? 'items-end' : 'items-start'}`}
              >
                <div className="relative">
                  <div 
                    onClick={() => isMyMessage(m.userId) && setSelectedMessageId(selectedMessageId === m.id ? null : m.id)}
                    className={`max-w-[85%] p-4 border-4 border-black font-bold text-base cursor-pointer transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
                      userProfiles[m.userId]?.profileColor || (isMyMessage(m.userId) ? 'bg-lime-400' : 'bg-zinc-100')
                    } ${isMyMessage(m.userId) ? 'rounded-l-2xl rounded-tr-2xl' : 'rounded-r-2xl rounded-tl-2xl'}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {userProfiles[m.userId]?.photoURL && (
                        <img 
                          src={userProfiles[m.userId].photoURL} 
                          alt="" 
                          className="w-5 h-5 border-2 border-black rounded-none object-cover"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <span className="block text-[10px] uppercase opacity-50 tracking-widest">
                        {userProfiles[m.userId]?.displayName || m.userName}
                      </span>
                    </div>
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
        {!auth.currentUser ? (
          <div className="flex-1 bg-zinc-100 border-4 border-black p-4 flex items-center justify-center gap-2">
            <span className="font-bold text-sm uppercase">Xabar yozish uchun tizimga kiring</span>
          </div>
        ) : (
          <>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Xabar yozing..."
              className="flex-1 border-4 border-black p-4 font-black text-lg focus:outline-none focus:ring-4 ring-rose-200 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
            />
            <button 
              onClick={handleSend}
              className="bg-black text-white p-4 aspect-square border-4 border-black hover:bg-zinc-800 transition-colors shadow-[4px_4px_0px_0px_rgba(255,100,255,1)] active:shadow-none active:translate-x-1 active:translate-y-1"
            >
              <Send />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
