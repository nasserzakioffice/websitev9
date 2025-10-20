import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Client } from '../types/database';
import { ArrowLeft, Mail, Phone, MapPin, FileText, Edit2 } from 'lucide-react';
import { FileList } from '../components/FileList';
import { ClientModal } from '../components/ClientModal';

export function ClientDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);

  useEffect(() => {
    if (user && id) {
      loadClient();
    }
  }, [user, id]);

  const loadClient = async () => {
    if (!user || !id) return;

    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setClient(data);
    } catch (error) {
      console.error('Error loading client:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">{t('clientNotFound')}</p>
        <Link to="/clients" className="mt-4 inline-block text-slate-900 hover:underline">
          {t('backToClients')}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/clients"
          className="inline-flex items-center space-x-2 text-slate-600 hover:text-slate-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('backToClients')}</span>
        </Link>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-start justify-between mb-4">
            <h1 className="text-3xl font-bold text-slate-900">{client.name}</h1>
            <button
              onClick={() => setEditModalOpen(true)}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              title={t('editClient')}
            >
              <Edit2 className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3">
            {client.email && (
              <div className="flex items-center space-x-3 text-slate-600">
                <Mail className="w-5 h-5 text-slate-400" />
                <span>{client.email}</span>
              </div>
            )}
            {client.phone && (
              <div className="flex items-center space-x-3 text-slate-600">
                <Phone className="w-5 h-5 text-slate-400" />
                <span>{client.phone}</span>
              </div>
            )}
            {client.address && (
              <div className="flex items-center space-x-3 text-slate-600">
                <MapPin className="w-5 h-5 text-slate-400" />
                <span>{client.address}</span>
              </div>
            )}
          </div>

          {client.notes && (
            <div className="mt-4 pt-4 border-t border-slate-200">
              <h3 className="font-medium text-slate-700 mb-2">{t('notes')}</h3>
              <p className="text-slate-600">{client.notes}</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <FileText className="w-5 h-5 text-slate-400" />
          <h2 className="text-xl font-bold text-slate-900">{t('clientDocuments')}</h2>
        </div>
        <FileList entityId={id!} entityType="client" />
      </div>

      {editModalOpen && (
        <ClientModal
          client={client}
          onClose={() => {
            setEditModalOpen(false);
            loadClient();
          }}
        />
      )}
    </div>
  );
}
