import type { Conversation } from '../types';
import { useState } from 'react';


interface SidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onToggleSearch: () => void;
  onToggleExport: () => void;
  onDeleteActive: () => void;
  searchOpen: boolean;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  exportOpen: boolean;
  onExportConversation: (conversation: Conversation) => void;

  // 🆕
  onUpdateTitle: (convId: string, newTitle: string) => void;
}



const formatDate = (date: Date) =>
  new Date(date).toLocaleDateString([], { day: '2-digit', month: 'short' });

export default function Sidebar({
  conversations,
  activeId,
  onSelectConversation,
  onNewChat,
  onToggleSearch,
  onToggleExport,
  onDeleteActive,
  onUpdateTitle, // ✅
  searchOpen,
  searchQuery,
  onSearchQueryChange,
  exportOpen,
  onExportConversation
}: SidebarProps) {
 const [editingId, setEditingId] = useState<string | null>(null);
  const [titleValue, setTitleValue] = useState('');

  return (
    <aside className='lg:fixed lg:left-0 lg:top-0 lg:bottom-0 lg:w-80 w-full border-b lg:border-b-0 lg:border-r border-white/20 bg-[#84A7E0] text-white'>
      <div className='h-full flex flex-col'>
        <div className='p-6 border-b border-white/20'>
          <p className='text-xs uppercase tracking-[0.3em] text-white/80'>MedBot</p>
          <h1 className='mt-2 text-2xl font-semibold'>Local Chat</h1>
          <p className='mt-1 text-xs text-white/80'>Interface moderne et responsive</p>
        </div>

        <div className='p-5 space-y-3 border-b border-white/20'>
          <button
            onClick={onNewChat}
            className='w-full rounded-2xl bg-white/20 px-4 py-3 text-left text-sm font-semibold transition hover:bg-white/30'
          >
            Nouveau chat
          </button>
          <button
            onClick={onToggleSearch}
            className='w-full rounded-2xl bg-white/20 px-4 py-3 text-left text-sm font-semibold transition hover:bg-white/30'
          >
            Rechercher un chat
          </button>
          <button
            onClick={onToggleExport}
            className='w-full rounded-2xl bg-white/20 px-4 py-3 text-left text-sm font-semibold transition hover:bg-white/30'
          >
            Exporter un chat
          </button>
          <button
            onClick={onDeleteActive}
            className='w-full rounded-2xl bg-white/20 px-4 py-3 text-left text-sm font-semibold transition hover:bg-white/30'
          >
            Supprimer la conversation
          </button>

          {searchOpen && (
            <input
              value={searchQuery}
              onChange={(event) => onSearchQueryChange(event.target.value)}
              placeholder='Rechercher dans les messages...'
              className='w-full rounded-2xl bg-white/15 px-4 py-3 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/40'
            />
          )}

          {exportOpen && (
          <div className='mt-2 space-y-2 rounded-2xl bg-white/15 p-3'>
            <p className='text-xs uppercase tracking-[0.2em] text-white/70'>Choisir un chat</p>
            {conversations.length === 0 && (
              <p className='text-xs text-white/70'>Aucune conversation.</p>
            )}
            {conversations.map(conversation => (
              <button
                key={conversation.id}
                onClick={() => onExportConversation(conversation)}
                className='w-full rounded-xl bg-white/20 px-3 py-2 text-left text-xs font-semibold transition hover:bg-white/30'
                >
                 {conversation.title} - Exporter TXT
                </button>
            ))}
          </div>
          )}
         </div>

        <div className='flex-1 overflow-y-auto px-5 py-4 space-y-3'>
          {conversations.map(conversation => {
            const isActive = conversation.id === activeId;
            return (
              <button
                key={conversation.id}
                onClick={() => onSelectConversation(conversation.id)}
                className={`w-full rounded-2xl px-4 py-3 text-left transition ${
                  isActive ? 'bg-white text-slate-900 shadow-lg shadow-white/20' : 'bg-white/10 text-white/90 hover:bg-white/20'
                }`}
              >
                <div className='flex items-center justify-between'>
                  {editingId === conversation.id ? (
                      <input
                        autoFocus
                        value={titleValue}
                        onChange={e => setTitleValue(e.target.value)}
                        onBlur={() => {
                          if (titleValue.trim()) {
                            onUpdateTitle(conversation.id, titleValue.trim());
                          }
                          setEditingId(null);
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (titleValue.trim()) {
                              onUpdateTitle(conversation.id, titleValue.trim());
                            }
                            setEditingId(null);
                          }
                        }}
                        className='w-full bg-transparent border-b border-slate-400 outline-none text-sm font-semibold'
                      />
                    ) : (
                      <span
                        className='text-sm font-semibold'
                        onDoubleClick={() => {
                          setEditingId(conversation.id);
                          setTitleValue(conversation.title);
                        }}
                      >
                        {conversation.title}
                      </span>
                    )}

                  <span className={`text-[11px] uppercase tracking-[0.2em] ${isActive ? 'text-slate-500' : 'text-white/70'}`}>
                    {formatDate(conversation.updatedAt)}
                  </span>
                </div>
                <p className={`mt-2 text-xs ${isActive ? 'text-slate-500' : 'text-white/70'}`}>
                  {conversation.messages.length} messages
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
