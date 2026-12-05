import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, FileText, Users, Calendar, ArrowLeft, LogOut, Zap, CheckCircle, ArrowRight } from 'lucide-react';
import ResumeUploader from '../components/ResumeUploader';
import { schedulerService } from '../services/schedulerService';

interface Template {
  id: string;
  name: string;
  subject: string;
  body: string;
}

interface Company {
  id: string;
  name: string;
  contactCount?: number;
}

interface Contact {
  id: string;
  email: string;
  firstName: string;
}

export default function SchedulerPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'resume' | 'template' | 'contacts' | 'schedule'>('resume');
  const [loading, setLoading] = useState(false);

  // Resume state
  const [resumeUrl, setResumeUrl] = useState<string>('');
  const [resumePublicId, setResumePublicId] = useState<string>('');

  // Template state
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  // Contacts state
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());

  // Schedule state
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('authToken')) {
      navigate('/');
      return;
    }
    loadTemplates();
    loadCompanies();
  }, []);

  const loadTemplates = async () => {
    try {
      const data = await schedulerService.getTemplates();
      setTemplates(data);
    } catch (error: any) {
      toast.error('Failed to load templates');
    }
  };

  const loadCompanies = async () => {
    try {
      const data = await schedulerService.getCompanies();
      setCompanies(data);
    } catch (error: any) {
      toast.error('Failed to load companies');
    }
  };

  const handleSelectTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setSubject(template.subject);
    setBody(template.body);
    setStep('contacts');
  };

  const handleSelectCompany = async (companyId: string) => {
    setSelectedCompany(companyId);
    setLoading(true);

    try {
      const data = await schedulerService.getContactsByCompany(companyId);
      setContacts(data);
    } catch (error: any) {
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const toggleContact = (contactId: string) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedContacts(newSelected);
  };

  const handleSelectAllContacts = () => {
    if (selectedContacts.size === contacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(contacts.map((c) => c.id)));
    }
  };

  const handleSchedule = async () => {
    if (!selectedTemplate || selectedContacts.size === 0 || !scheduledTime) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);

    try {
      await schedulerService.scheduleEmails({
        templateId: selectedTemplate.id,
        contactIds: Array.from(selectedContacts),
        resumeUrl,
        scheduledTime: new Date(scheduledTime),
        subject,
        body,
      });

      toast.success(`Scheduled ${selectedContacts.size} emails successfully!`);
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to schedule emails');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/');
  };

  const steps = [
    { id: 'resume', label: 'Upload Resume', icon: FileText },
    { id: 'template', label: 'Choose Template', icon: Mail },
    { id: 'contacts', label: 'Select Contacts', icon: Users },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-slate-800 rounded-lg transition text-slate-400 hover:text-white"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <Zap className="w-8 h-8 text-green-500" />
                Create Campaign
              </h1>
              <p className="text-slate-400 text-sm mt-1">Single-step email campaign with scheduling</p>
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Step Indicator */}
        <div className="mb-12">
          <div className="flex items-center gap-2 md:gap-4 mb-8">
            {steps.map((s, idx) => {
              const StepIcon = s.icon;
              const isActive = step === s.id;
              const isComplete = ['resume', 'template', 'contacts', 'schedule'].indexOf(step) > idx;

              return (
                <React.Fragment key={s.id}>
                  <button
                    onClick={() => {
                      if (isComplete || isActive) setStep(s.id as any);
                    }}
                    className={`flex items-center gap-2 px-4 py-3 rounded-lg font-semibold transition transform ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                        : isComplete
                        ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:scale-105'
                        : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <StepIcon className="w-4 h-4" />
                    <span className="hidden sm:inline text-sm">{s.label}</span>
                  </button>
                  {idx < steps.length - 1 && (
                    <ArrowRight className={`w-4 h-4 ${isComplete ? 'text-green-500' : 'text-slate-700'}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Step 1: Resume Upload */}
        {step === 'resume' && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 shadow-xl border border-slate-700">
            <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <FileText className="w-8 h-8 text-blue-400" />
              Upload Your Resume
            </h2>
            <p className="text-slate-400 mb-8">Include your resume in the email to increase open rates</p>

            <div className="mb-8">
              <ResumeUploader
                onUploadSuccess={(url, publicId, fileName, size) => {
                  setResumeUrl(url);
                  setResumePublicId(publicId);
                  toast.success('Resume ready to send!');
                }}
                initialUrl={resumeUrl}
                initialPublicId={resumePublicId}
              />
            </div>

            <button
              onClick={() => {
                setStep('template');
              }}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition transform hover:scale-105 flex items-center justify-center gap-2"
            >
              Continue to Templates <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Step 2: Template Selection */}
        {step === 'template' && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 shadow-xl border border-slate-700">
            <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Mail className="w-8 h-8 text-purple-400" />
              Choose Email Template
            </h2>
            <p className="text-slate-400 mb-8">Select a pre-built template or customize</p>

            {templates.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-400">No templates found. Create one first.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 mb-8">
                {templates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => handleSelectTemplate(template)}
                    className={`p-6 border-2 rounded-xl text-left transition transform hover:scale-102 ${
                      selectedTemplate?.id === template.id
                        ? 'border-blue-500 bg-blue-900 bg-opacity-30'
                        : 'border-slate-600 hover:border-slate-500 bg-slate-900 bg-opacity-50 hover:bg-opacity-70'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg text-white">{template.name}</h3>
                        <p className="text-sm text-slate-300 mt-2">
                          <strong>Subject:</strong> {template.subject}
                        </p>
                        <p className="text-sm text-slate-400 mt-2 line-clamp-2">{template.body}</p>
                      </div>
                      {selectedTemplate?.id === template.id && (
                        <CheckCircle className="w-6 h-6 text-blue-400 flex-shrink-0" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={() => setStep('resume')}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep('contacts')}
                disabled={!selectedTemplate}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition transform hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                Continue <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Contact Selection */}
        {step === 'contacts' && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 shadow-xl border border-slate-700">
            <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Users className="w-8 h-8 text-green-400" />
              Select Contacts
            </h2>
            <p className="text-slate-400 mb-8">Choose which contacts to send this campaign to</p>

            {/* Company Selection */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-200 mb-3">Select Company</label>
              <select
                value={selectedCompany}
                onChange={(e) => handleSelectCompany(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 transition"
              >
                <option value="">-- Choose a company --</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name} ({company.contactCount || 0} contacts)
                  </option>
                ))}
              </select>
            </div>

            {/* Contacts List */}
            {selectedCompany && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-slate-200 font-semibold">
                    Contacts ({selectedContacts.size}/{contacts.length})
                  </p>
                  {contacts.length > 0 && (
                    <button
                      onClick={handleSelectAllContacts}
                      className="text-sm text-blue-400 hover:text-blue-300 font-medium transition"
                    >
                      {selectedContacts.size === contacts.length ? '✓ Deselect All' : 'Select All'}
                    </button>
                  )}
                </div>

                {loading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                  </div>
                ) : contacts.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">No contacts for this company</div>
                ) : (
                  <div className="bg-slate-900 border border-slate-600 rounded-lg max-h-96 overflow-y-auto">
                    {contacts.map((contact, idx) => (
                      <label
                        key={contact.id}
                        className={`flex items-center p-4 hover:bg-slate-800 cursor-pointer transition ${
                          idx !== contacts.length - 1 ? 'border-b border-slate-700' : ''
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedContacts.has(contact.id)}
                          onChange={() => toggleContact(contact.id)}
                          className="w-5 h-5 accent-blue-500 cursor-pointer"
                        />
                        <div className="ml-4 flex-1">
                          <p className="font-semibold text-white">{contact.firstName}</p>
                          <p className="text-sm text-slate-400">{contact.email}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setStep('template')}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep('schedule')}
                disabled={selectedContacts.size === 0}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition transform hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                Continue ({selectedContacts.size}) <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Schedule */}
        {step === 'schedule' && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 shadow-xl border border-slate-700">
            <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Calendar className="w-8 h-8 text-orange-400" />
              Schedule Campaign
            </h2>
            <p className="text-slate-400 mb-8">Set when and how to send your emails</p>

            <div className="space-y-6 mb-8">
              {/* Subject */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-3">Email Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 transition"
                />
              </div>

              {/* Body */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-3">Email Body</label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 transition"
                />
              </div>

              {/* Schedule Time */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-3">Send Date & Time</label>
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 transition"
                />
              </div>

              {/* Summary */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-slate-900 rounded-lg border border-slate-600">
                <div>
                  <p className="text-xs text-slate-400">Recipients</p>
                  <p className="text-2xl font-bold text-white">{selectedContacts.size}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Template</p>
                  <p className="text-lg font-bold text-blue-400 truncate">{selectedTemplate?.name}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Resume</p>
                  <p className="text-sm font-bold text-green-400">
                    {resumeUrl ? '✓ Attached' : '—'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep('contacts')}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                ← Back
              </button>
              <button
                onClick={handleSchedule}
                disabled={loading || !subject || !body || !scheduledTime}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-lg font-semibold transition transform hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                    Scheduling...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Schedule Campaign
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
