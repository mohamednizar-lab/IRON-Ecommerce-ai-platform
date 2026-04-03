import React, { useState, useRef, useEffect } from 'react';
import { X, SendIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { sendMessage } from '../../services/chatService';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface StylistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const createGreeting = (text: string): Message => ({
  id: 'greeting',
  role: 'assistant',
  content: text,
});

export function StylistDrawer({ isOpen, onClose }: StylistDrawerProps) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const [messages, setMessages] = useState<Message[]>([createGreeting(t('chat.greeting'))]);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 0) {
        return [createGreeting(t('chat.greeting'))];
      }

      if (prev[0].id === 'greeting') {
        return [createGreeting(t('chat.greeting')), ...prev.slice(1)];
      }

      return prev;
    });
  }, [t, i18n.language]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await sendMessage(trimmed, conversationId);
      const reply = String(res?.reply || '').trim();

      if (res?.conversationId) {
        setConversationId(res.conversationId);
      }

      if (!reply) {
        throw new Error('empty_reply');
      }

      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', content: reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', content: t('chat.unavailableReply') },
      ]);
      setError(t('chat.errorMessage'));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const slideFrom = isRTL ? 'left' : 'right';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/30"
          />

          <motion.div
            initial={{ x: slideFrom === 'right' ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: slideFrom === 'right' ? '100%' : '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`fixed bottom-0 top-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl dark:bg-gray-900 ${
              isRTL ? 'left-0' : 'right-0'
            }`}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t('chat.stylistTitle')}</h2>
              <button
                onClick={onClose}
                className="rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label={t('common.close')}
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm ${
                      msg.role === 'user'
                        ? 'rounded-br-sm bg-rose-600 text-white'
                        : 'rounded-bl-sm bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3 dark:bg-gray-800">
                    <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                  </div>
                </div>
              )}

              {error && <p className="text-center text-xs text-red-500">{error}</p>}

              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-gray-200 px-5 py-4 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t('chat.inputPlaceholder')}
                  className="flex-1 rounded-full bg-gray-100 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:bg-gray-800 dark:text-white"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className="rounded-full bg-rose-600 p-3 text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={t('chat.send')}
                >
                  <SendIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
