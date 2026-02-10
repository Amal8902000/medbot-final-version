import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`animate-message w-fit max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm transition-all ${
          isUser
            ? 'bg-[#84A7E0] text-white shadow-[#84A7E0]/30'
            : 'bg-slate-100 text-slate-700'
        }`}
      >
        <p className='whitespace-pre-wrap leading-relaxed'>{message.content}</p>
        <span className={`mt-2 block text-[10px] uppercase tracking-[0.2em] ${isUser ? 'text-white/70' : 'text-slate-400'}`}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}
