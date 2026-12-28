import { useEffect, useState } from 'react';
import {
  adminLogin,
  adminLogout,
  fetchAdminDashboard,
  updateRoomAvailability,
} from '../utils/api';

interface RoomStatus {
  id: number;
  name: string;
  location: string;
  available: boolean;
}

export function AdminPanel({ onClose }: { onClose: () => void }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [rooms, setRooms] = useState<RoomStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);

  const loadDashboard = async () => {
    try {
      const data = await fetchAdminDashboard();
      setRooms(data.rooms || []);
      setAuthenticated(true);
      setError('');
    } catch {
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(username, password);
      await loadDashboard();
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
      setLoading(false);
    }
  };

  const handleToggle = async (room: RoomStatus) => {
    setSavingId(room.id);
    try {
      const data = await updateRoomAvailability(room.id, !room.available);
      setRooms(data.rooms || []);
    } catch {
      setError('Could not update room status. Please try again.');
    } finally {
      setSavingId(null);
    }
  };

  const handleLogout = async () => {
    await adminLogout();
    setAuthenticated(false);
    setPassword('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#171614]/15 bg-[#FAF9F6] shadow-2xl">
        <div className="flex items-center justify-between bg-[#171614] px-5 py-4 text-white">
          <div>
            <h2 className="text-base font-semibold">Eesha Elite Stay — Admin</h2>
            <p className="text-xs text-white/70">Manage live room availability</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-xs text-white/80 hover:bg-white/10 hover:text-white"
          >
            ✕ Close
          </button>
        </div>

        <div className="p-5">
          {loading ? (
            <p className="py-6 text-center text-sm text-[#171614]/70">Checking secure session...</p>
          ) : !authenticated ? (
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-medium text-[#171614]">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-lg border border-[#171614]/20 bg-white px-3 py-2 text-sm outline-none focus:border-[#8A641E]"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#171614]">Admin Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your admin password"
                  className="w-full rounded-lg border border-[#171614]/20 bg-white px-3 py-2 text-sm outline-none focus:border-[#8A641E]"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-[#171614] py-2.5 text-sm font-medium text-white transition hover:bg-[#8A641E]"
              >
                Sign In Securely
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div className="space-y-2.5">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex items-center justify-between rounded-xl border border-[#171614]/10 bg-white p-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#171614]">{room.name}</p>
                      <p className="text-xs text-[#171614]/60">{room.location}</p>
                    </div>
                    <button
                      type="button"
                      disabled={savingId === room.id}
                      onClick={() => handleToggle(room)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                        room.available
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                      }`}
                    >
                      {savingId === room.id
                        ? 'Saving...'
                        : room.available
                        ? '● Available'
                        : '✕ Sold Out'}
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex justify-end border-t border-[#171614]/10 pt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-[#171614]/20 px-3.5 py-1.5 text-xs font-medium text-[#171614] hover:bg-[#171614]/5"
                >
                  Log Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
