import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { SessionWithCase, Case } from '../types/database';
import { X } from 'lucide-react';

interface SessionModalProps {
  caseId: string;
  session: SessionWithCase | null;
  onClose: () => void;
}

export function SessionModal({ caseId, session, onClose }: SessionModalProps) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [cases, setCases] = useState<Case[]>([]);
  const [formData, setFormData] = useState({
    case_id: caseId,
    title: '',
    session_type: 'Meeting',
    scheduled_date: new Date().toISOString().slice(0, 16),
    duration_minutes: 60,
    location: '',
    notes: '',
    status: 'Scheduled',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadCases();
    }
  }, [user]);

  useEffect(() => {
    if (session) {
      setFormData({
        case_id: session.case_id,
        title: session.title,
        session_type: session.session_type,
        scheduled_date: new Date(session.scheduled_date).toISOString().slice(0, 16),
        duration_minutes: session.duration_minutes,
        location: session.location || '',
        notes: session.notes || '',
        status: session.status,
      });
    }
  }, [session]);

  const loadCases = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('cases')
        .select('*')
        .eq('user_id', user.id)
        .order('title');

      if (error) throw error;
      setCases(data || []);
    } catch (error) {
      console.error('Error loading cases:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const payload = {
        ...formData,
        location: formData.location || null,
        notes: formData.notes || null,
      };

      if (session) {
        const { error } = await supabase
          .from('sessions')
          .update(payload)
          .eq('id', session.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('sessions')
          .insert([{ ...payload, user_id: user.id }]);

        if (error) throw error;
      }

      onClose();
    } catch (error) {
      console.error('Error saving session:', error);
      alert(t('failedToDeleteSession'));
    } finally {
      setLoading(false);
    }
  };

  const sessionTypes = [
    { value: 'Consultation', label: t('consultation') },
    { value: 'Court Hearing', label: t('courtHearing') },
    { value: 'Meeting', label: t('meeting') },
    { value: 'Phone Call', label: t('phoneCall') },
    { value: 'Deposition', label: t('deposition') },
    { value: 'Mediation', label: t('mediation') },
  ];
  const statuses = [
    { value: 'Scheduled', label: t('scheduled') },
    { value: 'Completed', label: t('completed') },
    { value: 'Cancelled', label: t('cancelled') },
    { value: 'Rescheduled', label: t('rescheduled') },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {session ? t('editSession') : t('scheduleNewSession')}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {t('case')} {t('required')}
            </label>
            <select
              value={formData.case_id}
              onChange={(e) => setFormData({ ...formData, case_id: e.target.value })}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
            >
              <option value="">{t('selectACase')}</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} - {c.case_number}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {t('sessionTitle')} {t('required')}
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('sessionType')} {t('required')}
              </label>
              <select
                value={formData.session_type}
                onChange={(e) => setFormData({ ...formData, session_type: e.target.value })}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              >
                {sessionTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('status')} {t('required')}
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              >
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('scheduledDateTime')} {t('required')}
              </label>
              <input
                type="datetime-local"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('durationMinutes')} {t('required')}
              </label>
              <input
                type="number"
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 0 })}
                required
                min="1"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {t('locationLink')}
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder={t('officeLinkPlaceholder')}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {t('notes')}
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={4}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
            >
              {loading ? t('saving') : session ? t('update') : t('create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
