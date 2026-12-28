import { useEffect, useState } from 'react';
import { fetchRooms, sendChatMessage } from '../utils/api';

export function ConciergeWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [liveStatus, setLiveStatus] = useState<string>('Checking availability...');
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    {
      role: 'bot',
      text: 'Welcome to Eesha Elite Stay in Sholinganallur! Ask about room availability, check-in timings, or directions.',
    },
  ]);

  useEffect(() => {
    fetchRooms()
      .then((data) => {
        const rooms = data?.rooms || [];
        const availableRooms = rooms.filter((r: any) => r.available);
        if (rooms.length === 0) {
          setLiveStatus('Direct Booking Open');
        } else if (availableRooms.length === 0) {
          setLiveStatus('Limited Availability — Call Desk');
        } else {
          setLiveStatus('AC Rooms Available Today');
        }
      })
      .catch(() => {
        setLiveStatus('Direct Booking Open');
      });
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || loading) return;

    const currentHistory = [...messages];
    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setMessage('');
    setLoading(true);

    try {
      const data = await sendChatMessage(trimmed, currentHistory);
      setMessages((prev) => [...prev, { role: 'bot', text: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Our instant assistant is briefly unavailable. Please call or WhatsApp +91 95003 30712 for immediate assistance.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 md:bottom-6 md:right-6">
      {isOpen ? (
        <div className="w-80 overflow-hidden rounded-2xl border border-[#171614]/15 bg-[#FAF9F6] shadow-2xl sm:w-96">
          <div className="flex items-center justify-between bg-[#171614] px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">Eesha Elite Concierge</p>
              <p className="text-[11px] text-emerald-400">● {liveStatus}</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg px-2 py-1 text-xs text-white/80 hover:bg-white/10 hover:text-white"
              aria-label="Close concierge chat"
            >
              ✕
            </button>
          </div>

          <div className="max-h-72 space-y-2.5 overflow-y-auto p-3.5 text-sm">
            {messages.map((item, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-3 py-2 leading-relaxed ${
                  item.role === 'user'
                    ? 'ml-8 bg-[#8A641E] text-white'
                    : 'mr-6 border border-[#171614]/10 bg-white text-[#171614]'
                }`}
              >
                {item.text}
              </div>
            ))}
            {loading && (
              <div className="mr-6 rounded-xl border border-[#171614]/10 bg-white px-3 py-2 text-xs text-[#171614]/60">
                Typing...
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="flex border-t border-[#171614]/10 bg-white p-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about rooms, Wi-Fi, check-in..."
              className="flex-1 bg-transparent px-2.5 py-1.5 text-sm text-[#171614] outline-none placeholder:text-[#171614]/40"
            />
            <button
              type="submit"
              disabled={loading || !message.trim()}
              className="rounded-lg bg-[#171614] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#171614]/90 disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-full bg-[#171614] px-4 py-3 text-xs font-medium text-white shadow-lg transition hover:bg-[#8A641E] md:text-sm"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span>Ask Front Desk</span>
        </button>
      )}
    </div>
  );
}
