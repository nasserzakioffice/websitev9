import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SessionWithCase } from '../types/database';
import { Plus, Search, Edit2, Trash2, Calendar, Clock } from 'lucide-react';
import { SessionModal } from '../components/SessionModal';

export function Sessions() {
  const { user } = useAuth();
  const { t, isRTL } = useLanguage();
  const [sessions, setSessions] = useState<SessionWithCase[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<SessionWithCase[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState<SessionWithCase | null>(null);

  useEffect(() => {
    if (user) {
      loadSessions();
    }
  }, [user]);

  useEffect(() => {
    let filtered = sessions;

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.title.toLowerCase().includes(term) ||
          s.session_type.toLowerCase().includes(term) ||
          s.cases?.title.toLowerCase().includes(term) ||
          s.cases?.clients?.name.toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((s) => s.status === statusFilter);
    }

    setFilteredSessions(filtered);
  }, [searchTerm, statusFilter, sessions]);

  const loadSessions = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('sessions')
        .select('*, cases(*, clients(*))')
        .eq('user_id', user.id)
        .order('scheduled_date', { ascending: false });

      if (error) throw error;
      setSessions(data as SessionWithCase[] || []);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('areYouSureDeleteSession'))) {
      return;
    }

    try {
      const { error } = await supabase.from('sessions').delete().eq('id', id);
      if (error) throw error;
      setSessions(sessions.filter((s) => s.id !== id));
    } catch (error) {
      console.error('Error deleting session:', error);
      alert(t('failedToDeleteSession'));
    }
  };

  const handleEdit = (session: SessionWithCase) => {
    setSelectedSession(session);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedSession(null);
    loadSessions();
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      Scheduled: 'bg-blue-100 text-blue-800',
      Completed: 'bg-green-100 text-green-800',
      Cancelled: 'bg-red-100 text-red-800',
      Rescheduled: 'bg-yellow-100 text-yellow-800',
    };
    return colors[status] || 'bg-slate-100 text-slate-800';
  };

  const isPastSession = (date: string) => {
    return new Date(date) < new Date();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{t('sessions')}</h1>
          <p className="mt-2 text-slate-600">{t('manageAppointments')}</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className={`inline-flex items-center ${isRTL ? 'space-x-reverse' : ''} space-x-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors`}
        >
          <Plus className="w-5 h-5" />
          <span>{t('addSession')}</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('searchSessions')}
            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
            dir={isRTL ? 'rtl' : 'ltr'}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
        >
          <option value="all">{t('allStatus')}</option>
          <option value="Scheduled">{t('scheduled')}</option>
          <option value="Completed">{t('completed')}</option>
          <option value="Cancelled">{t('cancelled')}</option>
          <option value="Rescheduled">{t('rescheduled')}</option>
        </select>
      </div>

      {filteredSessions.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-600">
            {searchTerm || statusFilter !== 'all'
              ? t('noSessionsFound')
              : t('noSessionsYet')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredSessions.map((session) => {
            const isPast = isPastSession(session.scheduled_date);
            return (
              <div
                key={session.id}
                className={`bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow ${
                  isPast && session.status === 'Scheduled' ? 'opacity-75' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      <Calendar className="w-5 h-5 text-slate-400 mt-1" />
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-slate-900">{session.title}</h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                            {session.status}
                          </span>
                          <span className="text-sm text-slate-600">{session.session_type}</span>
                        </div>
                      </div>
                    </div>

                    <div className="ml-8 space-y-2">
                      <p className="text-sm text-slate-600">
                        <strong>{t('case')}:</strong> {session.cases?.title}
                      </p>
                      <p className="text-sm text-slate-600">
                        <strong>{t('client')}:</strong> {session.cases?.clients?.name}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-slate-600">
                        <span className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(session.scheduled_date).toLocaleDateString()}
                        </span>
                        <span className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {new Date(session.scheduled_date).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span>{session.duration_minutes} min</span>
                      </div>
                      {session.location && (
                        <p className="text-sm text-slate-600">
                          <strong>{t('location')}:</strong> {session.location}
                        </p>
                      )}
                      {session.notes && (
                        <p className="text-sm text-slate-600 line-clamp-2">{session.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 sm:ml-4">
                    <button
                      onClick={() => handleEdit(session)}
                      className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(session.id)}
                      className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <SessionModal
          caseId={selectedSession?.case_id || ''}
          session={selectedSession}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
