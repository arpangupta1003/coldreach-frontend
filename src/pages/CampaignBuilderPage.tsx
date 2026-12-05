import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Trash2, ChevronDown, ChevronUp, Mail, Users, Settings, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';

interface Step {
  step_number: number;
  delay_days: number;
  subject: string;
  body_html: string;
}

interface Contact {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001/api';

export default function CampaignBuilderPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'info' | 'contacts' | 'sequence' | 'review'>('info');
  const [loading, setLoading] = useState(false);

  // Campaign info
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // Contacts
  const [allContacts, setAllContacts] = useState<Contact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());
  const [contactsLoading, setContactsLoading] = useState(false);
  const [contactSearch, setContactSearch] = useState('');

  // Sequence
  const [steps, setSteps] = useState<Step[]>([
    { step_number: 1, delay_days: 0, subject: '', body_html: '' },
  ]);

  // Settings
  const [stopOnReply, setStopOnReply] = useState(true);
  const [stopOnBounce, setStopOnBounce] = useState(true);
  const [stopOnUnsubscribe, setStopOnUnsubscribe] = useState(true);
  const [expandedStep, setExpandedStep] = useState(1);

  useEffect(() => {
    if (!localStorage.getItem('authToken')) {
      navigate('/');
      return;
    }
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      setContactsLoading(true);
      const response = await fetch(`${API_BASE}/contacts`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });

      if (!response.ok) throw new Error('Failed to load contacts');

      const data = await response.json();
      setAllContacts(data.contacts || []);
    } catch (error: any) {
      toast.error('Failed to load contacts');
      console.error(error);
    } finally {
      setContactsLoading(false);
    }
  };

  const handleAddStep = () => {
    const nextStep = Math.max(...steps.map(s => s.step_number)) + 1;
    setSteps([
      ...steps,
      {
        step_number: nextStep,
        delay_days: 1,
        subject: '',
        body_html: '',
      },
    ]);
    setExpandedStep(nextStep);
  };

  const handleUpdateStep = (stepNumber: number, field: string, value: any) => {
    setSteps(
      steps.map(s =>
        s.step_number === stepNumber ? { ...s, [field]: value } : s
      )
    );
  };

  const handleDeleteStep = (stepNumber: number) => {
    if (steps.length <= 1) {
      toast.error('Campaign must have at least one step');
      return;
    }
    setSteps(steps.filter(s => s.step_number !== stepNumber));
  };

  const handleToggleContact = (contactId: string) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedContacts(newSelected);
  };

  const handleSelectAllContacts = () => {
    if (selectedContacts.size === filteredContacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(filteredContacts.map(c => c.id)));
    }
  };

  const handleCreateCampaign = async () => {
    if (!name || selectedContacts.size === 0 || steps.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate steps
    for (const s of steps) {
      if (!s.subject || !s.body_html) {
        toast.error(`Step ${s.step_number} is missing subject or body`);
        return;
      }
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({
          name,
          description,
          contact_ids: Array.from(selectedContacts),
          steps: steps.sort((a, b) => a.step_number - b.step_number),
          stop_on_reply: stopOnReply,
          stop_on_bounce: stopOnBounce,
          stop_on_unsubscribe: stopOnUnsubscribe,
        }),
      });

      if (!response.ok) throw new Error('Failed to create campaign');

      const campaign = await response.json();
      toast.success('Campaign created successfully!');
      navigate(`/campaigns/${campaign.id || campaign._id}`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create campaign');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredContacts = allContacts.filter(c =>
    c.email.toLowerCase().includes(contactSearch.toLowerCase()) ||
    c.firstName.toLowerCase().includes(contactSearch.toLowerCase()) ||
    c.lastName.toLowerCase().includes(contactSearch.toLowerCase())
  );

  const steps_config = [
    { id: 'info', label: 'Campaign Info', icon: Mail },
    { id: 'contacts', label: 'Select Recipients', icon: Users },
    { id: 'sequence', label: 'Email Sequence', icon: Sparkles },
    { id: 'review', label: 'Review & Launch', icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <button
            onClick={() => navigate('/campaigns')}
            className="text-slate-400 hover:text-white transition mb-6 flex items-center gap-2 text-sm"
          >
            ← Back to Campaigns
          </button>
          <h1 className="text-5xl font-bold text-white mb-3">Create Campaign</h1>
          <p className="text-slate-400 text-lg">Build a multi-step email sequence like Hunter.io</p>
        </div>

        {/* Step Indicator */}
        <div className="mb-12">
          <div className="flex items-center gap-2 md:gap-4">
            {steps_config.map((s, idx) => {
              const Icon = s.icon;
              const isActive = step === s.id;
              const isComplete = ['info', 'contacts', 'sequence', 'review'].indexOf(step) > idx;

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
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline text-sm">{s.label}</span>
                  </button>
                  {idx < steps_config.length - 1 && (
                    <ArrowRight className={`w-4 h-4 ${isComplete ? 'text-green-500' : 'text-slate-700'}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Step: Campaign Info */}
        {step === 'info' && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 shadow-xl border border-slate-700">
            <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
              <Mail className="w-8 h-8 text-blue-400" />
              Campaign Details
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-100 mb-3">
                  Campaign Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Q1 2026 HR Outreach"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-100 mb-3">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the purpose of this campaign (optional)"
                  rows={4}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 transition"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setStep('contacts')}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  Next <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step: Select Contacts */}
        {step === 'contacts' && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 shadow-xl border border-slate-700">
            <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
              <Users className="w-8 h-8 text-green-400" />
              Select Recipients
            </h2>

            {contactsLoading ? (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-slate-400">Loading contacts...</p>
              </div>
            ) : filteredContacts.length === 0 && allContacts.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-slate-400 mb-4">No contacts found. Please upload contacts first.</p>
              </div>
            ) : (
              <>
                <div className="mb-6 space-y-3">
                  <input
                    type="text"
                    placeholder="Search contacts by name or email..."
                    value={contactSearch}
                    onChange={(e) => setContactSearch(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
                  />
                  <div className="flex gap-3 items-center">
                    <button
                      onClick={handleSelectAllContacts}
                      className={`px-4 py-2 rounded-lg font-semibold transition ${
                        selectedContacts.size === filteredContacts.length
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {selectedContacts.size === filteredContacts.length ? '✓ Deselect All' : `Select All (${filteredContacts.length})`}
                    </button>
                    <span className="text-slate-400 text-sm ml-auto">
                      {selectedContacts.size} of {allContacts.length} selected
                    </span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-600 rounded-lg max-h-96 overflow-y-auto">
                  {filteredContacts.map((contact, idx) => (
                    <div
                      key={contact.id}
                      className={`p-4 hover:bg-slate-800 transition flex items-center gap-3 ${
                        idx !== filteredContacts.length - 1 ? 'border-b border-slate-700' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedContacts.has(contact.id)}
                        onChange={() => handleToggleContact(contact.id)}
                        className="w-5 h-5 cursor-pointer accent-blue-500"
                      />
                      <div className="flex-1">
                        <p className="font-semibold text-white">
                          {contact.firstName} {contact.lastName}
                        </p>
                        <p className="text-sm text-slate-400">{contact.email}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-4 mt-8">
                  <button
                    onClick={() => setStep('info')}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-lg font-semibold transition"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => setStep('sequence')}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition transform hover:scale-105 flex items-center justify-center gap-2"
                  >
                    Next <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Step: Build Sequence */}
        {step === 'sequence' && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 shadow-xl border border-slate-700">
            <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-purple-400" />
              Email Sequence
            </h2>

            <div className="space-y-4 mb-6">
              {steps.map((s) => (
                <div
                  key={s.step_number}
                  className="bg-slate-900 border border-slate-600 rounded-lg overflow-hidden transition hover:border-slate-500"
                >
                  <button
                    onClick={() => setExpandedStep(expandedStep === s.step_number ? -1 : s.step_number)}
                    className="w-full p-4 flex items-center justify-between hover:bg-slate-800 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                        {s.step_number}
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-white">{s.subject || 'Untitled Email'}</p>
                        <p className="text-xs text-slate-400">Delay: {s.delay_days} days</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {steps.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteStep(s.step_number);
                          }}
                          className="text-red-400 hover:bg-red-900 hover:bg-opacity-30 p-2 rounded transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      {expandedStep === s.step_number ? (
                        <ChevronUp className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {expandedStep === s.step_number && (
                    <div className="border-t border-slate-600 p-4 space-y-4 bg-slate-800 bg-opacity-50">
                      <div>
                        <label className="block text-sm font-semibold text-slate-100 mb-2">
                          Delay (days) <span className="text-slate-400 font-normal">- Wait this long before sending</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={s.delay_days}
                          onChange={(e) =>
                            handleUpdateStep(s.step_number, 'delay_days', parseInt(e.target.value))
                          }
                          className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-100 mb-2">
                          Subject <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          value={s.subject}
                          onChange={(e) => handleUpdateStep(s.step_number, 'subject', e.target.value)}
                          placeholder="Email subject line"
                          className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-100 mb-2">
                          Body HTML <span className="text-red-400">*</span>
                        </label>
                        <textarea
                          value={s.body_html}
                          onChange={(e) => handleUpdateStep(s.step_number, 'body_html', e.target.value)}
                          placeholder="Email body (HTML format)"
                          rows={8}
                          className="w-full px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 font-mono text-sm"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={handleAddStep}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-lg font-semibold transition border border-slate-600 hover:border-blue-500 mb-6"
            >
              <Plus className="w-5 h-5" />
              Add Step
            </button>

            <div className="space-y-4 mb-6 bg-slate-900 p-4 rounded-lg border border-slate-600">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-purple-400" />
                Stop Conditions
              </h3>
              <div className="space-y-3 text-sm">
                <label className="flex items-center gap-3 cursor-pointer hover:bg-slate-800 p-2 rounded transition">
                  <input
                    type="checkbox"
                    checked={stopOnReply}
                    onChange={(e) => setStopOnReply(e.target.checked)}
                    className="w-5 h-5 accent-blue-500 cursor-pointer"
                  />
                  <span className="text-slate-200">Stop sending if recipient replies</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer hover:bg-slate-800 p-2 rounded transition">
                  <input
                    type="checkbox"
                    checked={stopOnBounce}
                    onChange={(e) => setStopOnBounce(e.target.checked)}
                    className="w-5 h-5 accent-blue-500 cursor-pointer"
                  />
                  <span className="text-slate-200">Stop sending if email bounces</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer hover:bg-slate-800 p-2 rounded transition">
                  <input
                    type="checkbox"
                    checked={stopOnUnsubscribe}
                    onChange={(e) => setStopOnUnsubscribe(e.target.checked)}
                    className="w-5 h-5 accent-blue-500 cursor-pointer"
                  />
                  <span className="text-slate-200">Stop sending if recipient unsubscribes</span>
                </label>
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
                onClick={() => setStep('review')}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition transform hover:scale-105 flex items-center justify-center gap-2"
              >
                Next <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Step: Review */}
        {step === 'review' && (
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-8 shadow-xl border border-slate-700">
            <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              Review & Launch
            </h2>

            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-900 to-blue-800 p-6 rounded-lg border border-blue-700">
                <p className="text-blue-200 text-sm font-medium mb-2">Campaign Name</p>
                <p className="text-2xl font-bold text-blue-300">{name}</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gradient-to-r from-purple-900 to-purple-800 p-6 rounded-lg border border-purple-700 text-center">
                  <p className="text-purple-200 text-sm font-medium mb-2">Recipients</p>
                  <p className="text-3xl font-bold text-purple-300">{selectedContacts.size}</p>
                </div>

                <div className="bg-gradient-to-r from-green-900 to-green-800 p-6 rounded-lg border border-green-700 text-center">
                  <p className="text-green-200 text-sm font-medium mb-2">Email Steps</p>
                  <p className="text-3xl font-bold text-green-300">{steps.length}</p>
                </div>

                <div className="bg-gradient-to-r from-orange-900 to-orange-800 p-6 rounded-lg border border-orange-700 text-center">
                  <p className="text-orange-200 text-sm font-medium mb-2">Total Duration</p>
                  <p className="text-3xl font-bold text-orange-300">{Math.max(...steps.map(s => s.delay_days))} days</p>
                </div>
              </div>

              <div className="bg-slate-900 p-6 rounded-lg border border-slate-600">
                <p className="text-slate-100 text-sm font-semibold mb-4">Email Sequence</p>
                <div className="space-y-3">
                  {steps.map((s, idx) => (
                    <div key={s.step_number} className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                        {s.step_number}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-white">{s.subject}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          Delay: {s.delay_days} days {idx < steps.length - 1 ? '→' : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {description && (
                <div className="bg-slate-900 p-6 rounded-lg border border-slate-600">
                  <p className="text-slate-100 text-sm font-semibold mb-2">Description</p>
                  <p className="text-slate-300">{description}</p>
                </div>
              )}

              <div className="bg-gradient-to-r from-green-900 to-emerald-900 p-6 rounded-lg border border-green-700">
                <p className="text-green-200 font-semibold mb-2">✓ Ready to Launch</p>
                <p className="text-green-200 text-sm">Your campaign is configured and ready to send emails!</p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep('sequence')}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-lg font-semibold transition"
                >
                  ← Back
                </button>
                <button
                  onClick={handleCreateCampaign}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-3 rounded-lg font-semibold transition transform hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      Launch Campaign
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
