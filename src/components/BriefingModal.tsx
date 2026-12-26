'use client';

import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, Check, Mail, AlertCircle } from 'lucide-react';
import { useBriefing } from '@/context/BriefingContext';

interface SubmitOutcome {
  mode: 'smtp' | 'resend' | 'mailto_fallback';
  mailtoUrl?: string;
}

export function BriefingModal() {
  const { isOpen, title, contextText, closeModal } = useBriefing();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [industry, setIndustry] = useState('Oil & Gas');
  const [deploymentModel, setDeploymentModel] = useState('Air-Gapped On-Prem');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<SubmitOutcome | null>(null);

  useEffect(() => {
    setOutcome(null);
    setErrorMsg(null);
    setSubmitting(false);
    setNotes(contextText);
  }, [isOpen, contextText]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/briefing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          organization,
          industry,
          deploymentModel,
          notes,
          briefingTitle: title,
          contextText,
        }),
      });

      const data = (await res.json()) as SubmitOutcome & { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Unable to submit enquiry right now.');
        return;
      }

      setOutcome({
        mode: data.mode,
        mailtoUrl: data.mailtoUrl,
      });

      // Open default email client automatically when running without server SMTP credentials
      if (data.mode === 'mailto_fallback' && data.mailtoUrl) {
        window.location.href = data.mailtoUrl;
      }
    } catch {
      setErrorMsg('Network error submitting enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id="briefing-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#002855]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-[#FAFAF8] rounded-[4px] max-w-xl w-full border border-[#DEDED8] overflow-hidden">
        <div className="px-6 py-4 bg-[#002855] text-[#FAFAF8] flex items-center justify-between border-b border-[#003B7A]">
          <div className="flex items-center gap-3.5">
            <img src="/logo-white.png" alt="Lansub Technologies" className="h-7 w-auto object-contain shrink-0" />
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#C7D7EA]">
                Systems Architecture Desk
              </span>
              <h3 id="modal-title" className="font-semibold text-base sm:text-lg leading-tight">
                {title}
              </h3>
            </div>
          </div>
          <button
            onClick={closeModal}
            className="p-1.5 rounded-[2px] text-[#C7D7EA] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!outcome ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-[#141517]">
            {contextText && (
              <div className="p-3 rounded-[2px] bg-[#F2F2EE] border border-[#DEDED8] text-xs font-mono text-[#141517]">
                {contextText}
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-[2px] bg-[#FAFAF8] border border-[#C83E2B] text-xs text-[#C83E2B] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#141517] mb-1">Lead / Engineer Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arjun Krishnan"
                  className="w-full px-3 py-2 rounded-[2px] border border-[#DEDED8] bg-white text-sm focus:outline-none focus:border-[#0D47A1]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141517] mb-1">Work Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="a.krishnan@company.com"
                  className="w-full px-3 py-2 rounded-[2px] border border-[#DEDED8] bg-white text-sm focus:outline-none focus:border-[#0D47A1]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#141517] mb-1">Organization *</label>
                <input
                  type="text"
                  required
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Apex Refining Ltd"
                  className="w-full px-3 py-2 rounded-[2px] border border-[#DEDED8] bg-white text-sm focus:outline-none focus:border-[#0D47A1]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#141517] mb-1">Industry Sector</label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-3 py-2 rounded-[2px] border border-[#DEDED8] text-sm bg-white focus:outline-none focus:border-[#0D47A1]"
                >
                  <option>Oil &amp; Gas</option>
                  <option>Mining &amp; Mineral Processing</option>
                  <option>Energy &amp; Utilities</option>
                  <option>Textiles &amp; Technical Fabrics</option>
                  <option>Leather &amp; Footwear</option>
                  <option>Pulp &amp; Paper Mills</option>
                  <option>Cross-Industry / Technology / EdTech</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#141517] mb-1">Deployment Model</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {['Air-Gapped On-Prem', 'Isolated VPC', 'Hybrid Edge'].map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2 p-2.5 rounded-[2px] border border-[#DEDED8] bg-white cursor-pointer hover:border-[#002855]"
                  >
                    <input
                      type="radio"
                      name="deploy_mode"
                      value={opt}
                      checked={deploymentModel === opt}
                      onChange={() => setDeploymentModel(opt)}
                      className="accent-[#0D47A1]"
                    />
                    <span className="font-medium text-[#141517]">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#141517] mb-1">Technical Scope</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Outline target equipment, CCTV feeds, local SLM requirements, or custom hardware scope..."
                className="w-full px-3 py-2 rounded-[2px] border border-[#DEDED8] bg-white text-sm focus:outline-none focus:border-[#0D47A1]"
              />
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <span className="text-[11px] font-mono text-[#5B5E64] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#156D46]" /> NDA Ready
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-[3px] text-xs font-medium text-[#5B5E64] hover:text-[#141517] hover:bg-[#F2F2EE]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-[3px] text-xs font-medium text-white bg-[#0D47A1] hover:bg-[#093680] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Sending Enquiry...' : 'Send Enquiry'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="p-8 text-center space-y-4">
            <div className="w-10 h-10 rounded-[3px] bg-[#156D46] text-white flex items-center justify-center mx-auto">
              <Check className="w-5 h-5" />
            </div>
            <h4 className="font-semibold text-lg text-[#141517]">
              {outcome.mode === 'mailto_fallback'
                ? 'SMTP Not Configured — Send via Mail App'
                : 'Briefing Request Received'}
            </h4>
            <p className="text-sm text-[#5B5E64] leading-relaxed max-w-md mx-auto">
              {outcome.mode === 'mailto_fallback'
                ? 'The enquiry was logged on the server, but SMTP credentials are not configured yet. Click below to send from your mail app, or configure SMTP in .env for automatic delivery.'
                : 'Your enquiry has been received. A Principal Engineer from Lansub Technologies will follow up with scheduling options.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {outcome.mailtoUrl && (
                <a
                  href={outcome.mailtoUrl}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-[3px] bg-[#0D47A1] hover:bg-[#093680] text-white text-xs font-medium transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Open Mail App</span>
                </a>
              )}
              <button
                onClick={closeModal}
                className="px-6 py-2 rounded-[3px] bg-[#002855] hover:bg-[#0D47A1] text-[#FAFAF8] text-xs font-medium transition-colors"
              >
                Return to Site
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
