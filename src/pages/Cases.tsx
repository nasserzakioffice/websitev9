import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { CaseWithClient } from '../types/database';
import { Plus, Search, Edit2, Trash2, FileText } from 'lucide-react';
import { CaseModal } from '../components/CaseModal';

export function Cases() {
  const { user } = useAuth();
  const { t, isRTL } = useLanguage();
  const [cases, setCases] = useState<CaseWithClient[]>([]);
  const [filteredCases, setFilteredCases] = useState<CaseWithClient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<CaseWithClient | null>(null);

  useEffect(() => {
    if (user) {
      loadCases();
    }
  }, [user]);

  useEffect(() => {
    let filtered = cases;

    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(term) ||
          c.case_number.toLowerCase().includes(term) ||
          c.clients.name.toLowerCase().includes(term) ||
          c.case_type.toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((c) => c.status === statusFilter);
    }

    setFilteredCases(filtered);
  }, [searchTerm, statusFilter, cases]);

  const loadCases = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('cases')
        .select('*, clients(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCases(data as CaseWithClient[] || []);
    } catch (error) {
      console.error('Error loading cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('areYouSureDeleteCase'))) {
      return;
    }

    try {
      const { error } = await supabase.from('cases').delete().eq('id', id);
      if (error) throw error;
      setCases(cases.filter((c) => c.id !== id));
    } catch (error) {
      console.error('Error deleting case:', error);
      alert(t('failedToDeleteCase'));
    }
  };

  const handleEdit = (caseData: CaseWithClient) => {
    setSelectedCase(caseData);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setSelectedCase(null);
    loadCases();
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      Active: 'bg-green-100 text-green-800',
      Pending: 'bg-yellow-100 text-yellow-800',
      Closed: 'bg-slate-100 text-slate-800',
      Won: 'bg-blue-100 text-blue-800',
      Lost: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-slate-100 text-slate-800';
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
          <h1 className="text-3xl font-bold text-slate-900">{t('cases')}</h1>
          <p className="mt-2 text-slate-600">{t('manageAndTrackCases')}</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className={`inline-flex items-center ${isRTL ? 'space-x-reverse' : ''} space-x-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors`}
        >
          <Plus className="w-5 h-5" />
          <span>{t('addCase')}</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('searchCasesByTitleNumberClientType')}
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
          <option value="Active">{t('active')}</option>
          <option value="Pending">{t('pending')}</option>
          <option value="Closed">{t('closed')}</option>
          <option value="Won">{t('won')}</option>
          <option value="Lost">{t('lost')}</option>
        </select>
      </div>

      {filteredCases.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-600">
            {searchTerm || statusFilter !== 'all'
              ? t('noCasesFound')
              : t('noCasesYet')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredCases.map((caseData) => (
            <div key={caseData.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-3 mb-2">
                    <Link
                      to={`/cases/${caseData.id}`}
                      className="text-xl font-bold text-slate-900 hover:text-slate-700 transition-colors"
                    >
                      {caseData.title}
                    </Link>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(caseData.status)}`}>
                      {caseData.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 mb-3">
                    <span className="font-medium">Case #{caseData.case_number}</span>
                    <span>•</span>
                    <span>{caseData.case_type}</span>
                    <span>•</span>
                    <span>Client: {caseData.clients.name}</span>
                  </div>

                  {caseData.description && (
                    <p className="text-sm text-slate-600 line-clamp-2 mb-3">{caseData.description}</p>
                  )}

                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span>Opened: {new Date(caseData.opened_date).toLocaleDateString()}</span>
                    {caseData.closed_date && (
                      <>
                        <span>•</span>
                        <span>Closed: {new Date(caseData.closed_date).toLocaleDateString()}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Link
                    to={`/cases/${caseData.id}`}
                    className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                    title="View details"
                  >
                    <FileText className="w-5 h-5" />
                  </Link>
                  <button
                    onClick={() => handleEdit(caseData)}
                    className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(caseData.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <CaseModal
          caseData={selectedCase}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
