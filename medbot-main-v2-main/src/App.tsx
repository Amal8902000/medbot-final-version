import { useEffect, useMemo, useRef, useState } from 'react';
import { franc } from 'franc';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import type { Conversation, Message } from './types';
import { MedicalBot } from './lib/medicalBot';

function buildTitle(content: string) {
  const words = content.trim().split(/\s+/).slice(0, 5).join(' ');
  return words || 'Nouvelle conversation';
}

function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Initialisation du modele...');
  const [bot] = useState(() => new MedicalBot());
  const hasLoaded = useRef(false);

  const activeConversation = useMemo(
    () => conversations.find(c => c.id === activeId) ?? null,
    [activeId, conversations]
  );

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter(conv => {
      const titleMatch = conv.title.toLowerCase().includes(q);
      const messageMatch = conv.messages.some(m => m.content.toLowerCase().includes(q));
      return titleMatch || messageMatch;
    });
  }, [conversations, searchQuery]);

  // ================== INITIALIZE BOT + FETCH DB ==================
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/conversations');
        const data: Conversation[] = await res.json();
        setConversations(
          data.map(conv => ({
            ...conv,
            createdAt: new Date(conv.createdAt),
            updatedAt: new Date(conv.updatedAt),
            messages: conv.messages.map(m => ({
              ...m,
              timestamp: new Date(m.timestamp)
            }))
          }))
        );
      } catch (err) {
        console.error('Erreur fetching conversations:', err);
      }
    };

    fetchConversations();

    bot.initialize(text => setLoadingText(text))
      .then(() => setInitialized(true))
      .catch(err => console.error('Erreur init:', err));

    hasLoaded.current = true;
  }, [bot]);

  // ================== HANDLERS ==================
  const handleNewChat = async () => {
    const newConversation: Conversation = {
      id: `c_${Date.now()}`,
      title: 'Nouvelle conversation',
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: []
    };

    setConversations(prev => [newConversation, ...prev]);
    setActiveId(newConversation.id);

    await fetch('http://localhost:3001/api/conversations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newConversation)
    });
  };

  const handleDeleteActive = async () => {
    if (!activeId) return;
    await fetch(`http://localhost:3001/api/conversations/${activeId}`, { method: 'DELETE' });

    setConversations(prev => {
      const remaining = prev.filter(c => c.id !== activeId);
      setActiveId(remaining[0]?.id ?? null);
      return remaining;
    });
  };

  const handleUpdateTitle = async (convId: string, newTitle: string) => {
    setConversations(prev => prev.map(c => c.id === convId ? { ...c, title: newTitle } : c));

    await fetch(`http://localhost:3001/api/conversations/${convId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle })
    });
  };

  const handleSend = async (content: string) => {
    if (!content.trim() || !initialized || loading) return;

    let conversation = activeConversation;
    if (!conversation) {
      const newConversation: Conversation = {
        id: `c_${Date.now()}`,
        title: buildTitle(content),
        createdAt: new Date(),
        updatedAt: new Date(),
        messages: []
      };
      setConversations(prev => [newConversation, ...prev]);
      setActiveId(newConversation.id);
      conversation = newConversation;

      await fetch('http://localhost:3001/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(conversation)
      });
    }

    const langCode = franc(content);
    let lang = 'francais';
    if (langCode === 'eng') lang = 'anglais';
    else if (langCode === 'ara') lang = 'arabe';

    const userMessage: Message = {
      id: `m_${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date()
    };

    setLoading(true);

    setConversations(prev => prev.map(conv => {
      if (conv.id !== conversation!.id) return conv;
      return { ...conv, messages: [...conv.messages, userMessage], updatedAt: new Date() };
    }));

    await fetch(`http://localhost:3001/api/conversations/${conversation.id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage })
    });

    try {
      const safetyPrefix =
        'Tu es un assistant d information medicale. Pas de diagnostic. Donne des informations generales et recommande de consulter un professionnel de sante. Si les symptomes semblent urgents, recommande d appeler les services d urgence locaux.';
      const prompt = `${safetyPrefix}\nReponds en ${lang} : ${content}`;
      const response = await bot.ask(prompt);

      const assistantMessage: Message = {
        id: `m_${Date.now() + 1}`,
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setConversations(prev => prev.map(conv => {
        if (conv.id !== conversation!.id) return conv;
        return { ...conv, messages: [...conv.messages, assistantMessage], updatedAt: new Date() };
      }));

      await fetch(`http://localhost:3001/api/conversations/${conversation.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: assistantMessage })
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const exportConversationTxt = (conversation: Conversation) => {
    const content = conversation.messages
      .map(msg => `[${new Date(msg.timestamp).toLocaleString()}] ${msg.role}: ${msg.content}`)
      .join('\n\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medbot-conversation-${conversation.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className='min-h-screen bg-[#f5f7ff] text-slate-900'>
      <div className='flex flex-col lg:flex-row min-h-screen'>
        <Sidebar
          conversations={filteredConversations}
          activeId={activeId}
          onSelectConversation={setActiveId}
          onNewChat={handleNewChat}
          onToggleSearch={() => setSearchOpen(prev => !prev)}
          onToggleExport={() => setExportOpen(prev => !prev)}
          onDeleteActive={handleDeleteActive}
          onUpdateTitle={handleUpdateTitle}
          searchOpen={searchOpen}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          exportOpen={exportOpen}
          onExportConversation={exportConversationTxt}
        />

        <main className='flex-1 lg:ml-80 p-4 sm:p-6 lg:p-8'>
          <div className='max-w-5xl mx-auto h-[calc(100vh-2rem)] sm:h-[calc(100vh-3rem)] lg:h-[calc(100vh-4rem)]'>
            <ChatWindow
              conversation={activeConversation ?? undefined}
              onSend={handleSend}
              loading={loading}
              initialized={initialized}
              loadingText={loadingText}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
