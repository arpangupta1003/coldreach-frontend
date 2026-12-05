import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FileText, Eye, Copy, LogOut, Mail, ArrowLeft, Sparkles, CheckCircle } from 'lucide-react';
import api from '../services/api';

interface Template {
  id: string;
  _id?: string;
  name: string;
  subject: string;
  body_html: string;
  target?: string;
  when_to_use?: string;
  personalize_before_sending?: string;
  cta?: string;
  category?: string;
  is_default?: boolean;
}

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    companyName: 'Google',
    recruiterName: 'Sarah',
    roleTitle: 'Software Engineer II',
  });

  useEffect(() => {
    if (!localStorage.getItem('authToken')) {
      navigate('/');
      return;
    }
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await api.get('/templates');
      const templatesData = response.data.templates || [];
      const formatted = templatesData.map((t: any) => ({
        ...t,
        id: t._id || t.id,
      }));
      setTemplates(formatted);
    } catch (error: any) {
      toast.error('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/');
  };

  const renderPreview = (body: string): string => {
    let preview = body;
    Object.entries(previewData).forEach(([key, value]) => {
      preview = preview.replace(new RegExp(`{{${key}}}|{${key}}`, 'g'), value);
    });
    return preview;
  };

  const handleCopyTemplate = (template: Template) => {
    const content = `${template.subject}\n\n${template.body_html}`;
    navigator.clipboard.writeText(content);
    toast.success('Template copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-slate-800 rounded-lg transition text-slate-400 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Mail className="w-8 h-8 text-blue-500" />
                Email Templates
              </h1>
              <p className="text-slate-400 text-sm mt-1">Professional templates ready to use</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-semibold flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {templates.map((template) => (
            <div
              key={template.id}
              className="bg-gradient-to-br from-slate-800 to-slate-700 border border-slate-700 hover:border-slate-600 rounded-xl p-6 transition transform hover:scale-105 group shadow-lg"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-blue-300 transition">
                    {template.name}
                  </h3>
                  {template.is_default && (
                    <span className="inline-flex items-center gap-1 text-xs bg-blue-900 text-blue-300 px-2 py-1 rounded mt-2">
                      <Sparkles className="w-3 h-3" />
                      Pre-built
                    </span>
                  )}
                </div>
                <FileText className="w-6 h-6 text-slate-400 group-hover:text-blue-400 transition" />
              </div>

              <p className="text-sm text-slate-300 mb-4 line-clamp-2">
                {template.target && `📌 ${template.target}`}
              </p>

              <p className="text-xs text-slate-400 mb-4">
                <strong>Subject:</strong> {template.subject.substring(0, 50)}...
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSelectedTemplate(template);
                    setShowPreview(true);
                  }}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 rounded-lg transition font-semibold flex items-center justify-center gap-2 text-sm"
                >
                  <Eye className="w-4 h-4" />
                  Preview
                </button>
                <button
                  onClick={() => handleCopyTemplate(template)}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg transition font-semibold flex items-center justify-center gap-2 text-sm border border-slate-600"
                >
                  <Copy className="w-4 h-4" />
                  Copy
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Preview Modal */}
        {showPreview && selectedTemplate && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700 shadow-2xl">
              <div className="sticky top-0 bg-gradient-to-r from-slate-800 to-slate-700 border-b border-slate-600 p-6 flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold text-white">{selectedTemplate.name}</h2>
                  {selectedTemplate.when_to_use && (
                    <p className="text-slate-400 text-sm mt-1">💡 {selectedTemplate.when_to_use}</p>
                  )}
                </div>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-slate-400 hover:text-white text-3xl font-bold transition"
                >
                  ×
                </button>
              </div>

              <div className="p-8 space-y-8">
                {/* Subject */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide mb-3">Subject Line</h3>
                  <div className="bg-slate-900 border border-slate-600 rounded-lg p-4">
                    <p className="text-white font-semibold">{selectedTemplate.subject}</p>
                  </div>
                </div>

                {/* Preview Variables */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide mb-3">Preview Variables</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(previewData).map(([key, value]) => (
                      <div key={key} className="bg-slate-900 border border-slate-600 rounded-lg p-3">
                        <p className="text-xs text-slate-400 uppercase">{key}</p>
                        <input
                          type="text"
                          value={value}
                          onChange={(e) =>
                            setPreviewData({ ...previewData, [key]: e.target.value })
                          }
                          className="mt-2 w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 text-white text-sm focus:border-blue-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Body Preview */}
                <div>
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wide mb-3">Email Body</h3>
                  <div className="bg-slate-900 border border-slate-600 rounded-lg p-6">
                    <div
                      className="prose prose-invert max-w-none text-slate-200 text-sm leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: renderPreview(selectedTemplate.body_html),
                      }}
                    />
                  </div>
                </div>

                {/* Tips */}
                {selectedTemplate.personalize_before_sending && (
                  <div className="bg-blue-900 bg-opacity-30 border border-blue-700 rounded-lg p-4">
                    <p className="text-sm text-blue-200 flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Personalization Tip:</strong> {selectedTemplate.personalize_before_sending}
                      </span>
                    </p>
                  </div>
                )}

                {/* CTA */}
                {selectedTemplate.cta && (
                  <div className="bg-green-900 bg-opacity-30 border border-green-700 rounded-lg p-4">
                    <p className="text-sm text-green-200">
                      <strong>Call-to-Action:</strong> {selectedTemplate.cta}
                    </p>
                  </div>
                )}

                {/* Copy Button */}
                <button
                  onClick={() => {
                    handleCopyTemplate(selectedTemplate);
                    setShowPreview(false);
                  }}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 rounded-lg transition transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Copy className="w-5 h-5" />
                  Copy Template
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
