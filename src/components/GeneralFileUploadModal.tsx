import { useState, useEffect } from 'react';
import { X, Upload, FileText } from 'lucide-react';
import { uploadFile } from '../services/fileUpload';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Client, Case } from '../types/database';

interface GeneralFileUploadModalProps {
  onClose: () => void;
  preselectedClientId?: string;
  preselectedCaseId?: string;
}

export function GeneralFileUploadModal({
  onClose,
  preselectedClientId,
  preselectedCaseId
}: GeneralFileUploadModalProps) {
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState('General');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');

  const [clients, setClients] = useState<Client[]>([]);
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedClientId, setSelectedClientId] = useState(preselectedClientId || '');
  const [selectedCaseId, setSelectedCaseId] = useState(preselectedCaseId || '');
  const [loadingData, setLoadingData] = useState(true);

  const categories = [
    'General',
    'ID Document',
    'Contract',
    'Legal Document',
    'Evidence',
    'Correspondence',
    'Invoice',
    'Receipt',
    'Other',
  ];

  useEffect(() => {
    if (user) {
      loadClientsAndCases();
    }
  }, [user]);

  useEffect(() => {
    if (selectedClientId) {
      loadCasesForClient(selectedClientId);
    } else {
      loadAllCases();
    }
  }, [selectedClientId]);

  const loadClientsAndCases = async () => {
    if (!user) return;

    try {
      const [clientsRes, casesRes] = await Promise.all([
        supabase
          .from('clients')
          .select('*')
          .eq('user_id', user.id)
          .order('name', { ascending: true }),
        supabase
          .from('cases')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
      ]);

      if (clientsRes.error) throw clientsRes.error;
      if (casesRes.error) throw casesRes.error;

      setClients(clientsRes.data || []);
      setCases(casesRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const loadCasesForClient = async (clientId: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('cases')
        .select('*')
        .eq('user_id', user.id)
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCases(data || []);

      if (data && data.length > 0 && !selectedCaseId) {
        setSelectedCaseId(data[0].id);
      } else if (data && data.length === 0) {
        setSelectedCaseId('');
      }
    } catch (error) {
      console.error('Error loading cases:', error);
    }
  };

  const loadAllCases = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('cases')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCases(data || []);
    } catch (error) {
      console.error('Error loading cases:', error);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !user) return;

    if (!selectedClientId && !selectedCaseId) {
      alert('Please select either a client or a case');
      return;
    }

    setUploading(true);
    setProgress('Uploading file to Supabase Storage...');

    try {
      const uploadResult = await uploadFile(selectedFile, user.id);

      setProgress('Saving file information...');

      if (selectedCaseId) {
        const { error } = await supabase.from('case_files').insert([
          {
            user_id: user.id,
            case_id: selectedCaseId,
            filename: selectedFile.name,
            file_path: uploadResult.filePath,
            file_url: uploadResult.fileUrl,
            file_type: selectedFile.type,
            file_size: selectedFile.size,
            category,
            description: description || null,
          },
        ]);

        if (error) throw error;
      } else if (selectedClientId) {
        const { error } = await supabase.from('client_files').insert([
          {
            user_id: user.id,
            client_id: selectedClientId,
            filename: selectedFile.name,
            file_path: uploadResult.filePath,
            file_url: uploadResult.fileUrl,
            file_type: selectedFile.type,
            file_size: selectedFile.size,
            category,
            description: description || null,
          },
        ]);

        if (error) throw error;
      }

      setProgress('Upload complete!');
      setTimeout(() => {
        onClose();
      }, 500);
    } catch (error) {
      console.error('Error uploading file:', error);
      alert(`Failed to upload file: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setUploading(false);
      setProgress('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-slate-900">Upload File</h2>
          <button
            onClick={onClose}
            disabled={uploading}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {loadingData ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Select Client
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => {
                    setSelectedClientId(e.target.value);
                    setSelectedCaseId('');
                  }}
                  disabled={uploading}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                >
                  <option value="">Select a client (optional)</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Select Case
                </label>
                <select
                  value={selectedCaseId}
                  onChange={(e) => setSelectedCaseId(e.target.value)}
                  disabled={uploading}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                >
                  <option value="">
                    {selectedClientId ? 'Select a case (optional)' : 'Select a case'}
                  </option>
                  {cases.map((caseItem) => (
                    <option key={caseItem.id} value={caseItem.id}>
                      {caseItem.title} ({caseItem.case_number})
                    </option>
                  ))}
                </select>
                {selectedClientId && cases.length === 0 && (
                  <p className="mt-2 text-sm text-slate-500">
                    No cases found for this client
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Select File *
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-lg hover:border-slate-400 transition-colors">
                  <div className="space-y-1 text-center">
                    {selectedFile ? (
                      <div className="flex items-center justify-center space-x-2">
                        <FileText className="w-8 h-8 text-slate-400" />
                        <div className="text-left">
                          <p className="text-sm font-medium text-slate-900">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload className="mx-auto h-12 w-12 text-slate-400" />
                        <div className="flex text-sm text-slate-600">
                          <label className="relative cursor-pointer rounded-md font-medium text-slate-900 hover:text-slate-700">
                            <span>Upload a file</span>
                            <input
                              type="file"
                              className="sr-only"
                              onChange={handleFileSelect}
                              disabled={uploading}
                              required
                            />
                          </label>
                        </div>
                        <p className="text-xs text-slate-500">Any file type up to 100MB</p>
                      </>
                    )}
                  </div>
                </div>
                {selectedFile && !uploading && (
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="mt-2 text-sm text-slate-600 hover:text-slate-900"
                  >
                    Change file
                  </button>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={uploading}
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={uploading}
                  rows={3}
                  placeholder="Optional description or notes about this file"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                />
              </div>

              {progress && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">{progress}</p>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={uploading}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !selectedFile || (!selectedClientId && !selectedCaseId)}
                  className="flex-1 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
