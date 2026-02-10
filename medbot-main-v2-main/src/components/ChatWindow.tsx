import { useEffect, useRef, useState } from 'react';
import type { Conversation } from '../types';
import MessageBubble from './MessageBubble';

interface ChatWindowProps {
  conversation?: Conversation;
  onSend: (content: string) => void;
  loading: boolean;
  initialized: boolean;
  loadingText: string;
}

export default function ChatWindow({
  conversation,
  onSend,
  loading,
  initialized,
  loadingText
}: ChatWindowProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages.length, loading]);

  const handleSend = () => {
    if (!input.trim() || loading || !initialized) return;
    onSend(input.trim());
    setInput('');
  };

  return (
    <div className='h-full flex flex-col rounded-3xl border border-slate-200/70 bg-white/90 shadow-[0_20px_50px_-30px_rgba(15,23,42,0.45)]'>
      <div className='px-6 py-5 border-b border-slate-200/70 flex items-center justify-between'>
        <div>
          <p className='text-xs uppercase tracking-[0.2em] text-slate-400'>Conversation active</p>
          <h2 className='text-xl sm:text-2xl font-semibold text-slate-900'>
            {conversation?.title ?? 'Selectionnez un chat'}
          </h2>
        </div>
        <span className='text-xs text-slate-500'>
          {conversation ? `${conversation.messages.length} messages` : 'Aucun message'}
        </span>
      </div>

      <div className='flex-1 overflow-y-auto px-6 py-6 space-y-4'>
        {!initialized && (
          <div className='h-full flex flex-col items-center justify-center text-center text-slate-400'>
            <p className='text-sm font-semibold'>Chargement du modele...</p>
            <p className='text-xs mt-2'>{loadingText}</p>
          </div>
        )}

        {initialized && conversation?.messages.length ? (
          conversation.messages.map(message => (
            <MessageBubble key={message.id} message={message} />
          ))
        ) : null}

        {initialized && !conversation?.messages.length && (
          <div className='h-full flex flex-col items-center justify-center text-center text-slate-400'>
            <p className='text-sm'>Commencez une conversation pour voir les messages ici.</p>
          </div>
        )}

        {loading && (
          <div className='animate-message w-fit max-w-[75%] rounded-2xl px-4 py-3 text-sm bg-slate-100 text-slate-600'>
            Reponse en cours...
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className='p-4 sm:p-6 border-t border-slate-200/70'>
        <div className='flex flex-col sm:flex-row gap-3'>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.shiftKey)) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={
            initialized
              ? 'Ecrivez votre message... (Entrée = nouvelle ligne, Ctrl+Entrée = envoyer)'
              : 'Chargement du modele...'
          }
          rows={3}
          disabled={!initialized || loading}
          className='flex-1 resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#84A7E0]/40'
        />

          <button
            onClick={handleSend}
            disabled={!initialized || loading}
            className='rounded-2xl bg-[#84A7E0] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#84A7E0]/30 transition hover:-translate-y-0.5 hover:bg-[#6f8fcb] disabled:opacity-60 disabled:cursor-not-allowed'
          >
            Envoyer
          </button>
        </div>
      </div>
    </div>
  );
}
