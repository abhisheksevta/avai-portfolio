import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Instagram,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageSquareHeart,
  Phone,
  Send,
  Star,
  X,
} from 'lucide-react';
import { BRAND_ASSETS } from '../data/portfolioData';
import { PROJECTION_DISCLOSURE_TEXT } from '../data/portfolioPerformanceConfig';
import { usePortfolio } from '../context/PortfolioContext';
import { GrowthLaptop3DScene } from './GrowthLaptop3DScene';
import { TiltCard3D } from './Interactive3DPrimitives';

const SERVICE_OPTIONS = [
  'Meta Ads Management',
  'Social Media Management',
  'Video Editing & Reels',
  'Graphic Designing',
  'Search Engine Optimization (SEO)',
  'Website Designing',
  'Complete Digital Marketing Package',
];

const BUDGET_OPTIONS = [
  'Under ₹15,000 / $200',
  '₹15,000 – ₹40,000 / $200 – $500',
  '₹40,000 – ₹1,00,000 / $500 – $1,200',
  '₹1,00,000+ / $1,200+',
  'Flexible / Discuss on Call',
];

export function ContactSection({
  preselectedService,
  onOpenReviewModal,
}: {
  preselectedService?: string;
  onOpenReviewModal?: () => void;
}) {
  const { profile, submitInquiry } = usePortfolio();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [serviceRequired, setServiceRequired] = useState(
    preselectedService || SERVICE_OPTIONS[0]
  );
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedOk, setSubmittedOk] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setServiceRequired(preselectedService);
    }
  }, [preselectedService]);

  const whatsappDigits = profile.phone.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${
    whatsappDigits.startsWith('91') ? whatsappDigits : `91${whatsappDigits}`
  }?text=${encodeURIComponent(
    'Hi Abhishek, I would like to schedule a digital marketing consultation.'
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedOk(false);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 6) {
      setErrorMsg('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (businessName.trim().length < 1) {
      setErrorMsg('Please enter your business or brand name.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Please share a brief overview of your goals (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiry({
        name,
        email,
        phone,
        businessName,
        serviceRequired,
        budget,
        message,
      });
      setSubmittedOk(true);
      setName('');
      setEmail('');
      setPhone('');
      setBusinessName('');
      setBudget('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? 'Could not save your inquiry right now. Please try again or reach out directly via WhatsApp.'
          : 'Submission failed. Please contact Abhishek directly on WhatsApp or email.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* =================================================================== */}
      {/* GET IN TOUCH & CONSULTATION FORM + 3D PORTRAIT CUTOUT               */}
      {/* =================================================================== */}
      <section
        id="contact"
        className="pt-8 pb-16 lg:pb-20 bg-gradient-to-b from-[#060510] via-[#0B081D] to-[#060510]"
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Get in Touch + 3D Transparent Cutout Showcase Card */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight mb-4">
                  <span className="text-white">Get in </span>
                  <span className="text-neon-gradient">Touch</span>
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Have a project in mind? Let&apos;s discuss your goals and grow your brand together with transparent strategy and creative execution.
                </p>
              </div>

              {/* 3D Transparent Portrait Card with Animated Purple Aura */}
              <TiltCard3D
                intensity={6}
                className="glass-surface rounded-2xl overflow-hidden relative"
              >
                <div className="relative h-[220px] flex items-end justify-between px-5 pt-4 overflow-hidden bg-gradient-to-br from-[#140E31] via-[#0B081D] to-[#231048]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-6 -bottom-10 w-52 h-52 rounded-full border border-[#A855F7]/30 animate-orbit-spin"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-2 bottom-0 w-40 h-40 rounded-full bg-[#7C3AED]/30 blur-[45px]"
                  />

                  <div className="relative z-10 pb-5 max-w-[54%] space-y-2">
                    <p className="text-xs font-medium text-[#D8B4FE]">
                      Direct Consultation
                    </p>
                    <h2 className="text-base sm:text-lg font-display font-bold text-white leading-snug">
                      Work Directly With {profile.name}
                    </h2>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="hero-icon-tile w-8 h-8 rounded-lg flex items-center justify-center text-[#E9D5FF]">
                        <Megaphone className="w-4 h-4" />
                      </span>
                      <span className="hero-icon-tile w-8 h-8 rounded-lg flex items-center justify-center text-[#E9D5FF]">
                        <BarChart3 className="w-4 h-4" />
                      </span>
                    </div>
                  </div>

                  <div className="relative z-10 w-[142px] sm:w-[162px] h-full flex items-end justify-end shrink-0">
                    <img
                      src={BRAND_ASSETS.ctaPortraitPng}
                      alt="Abhishek — Digital Marketing Specialist portrait"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-[205px] w-auto object-contain object-bottom portrait-rim-3d select-none pointer-events-none"
                    />
                  </div>
                </div>
              </TiltCard3D>

              <div className="space-y-3.5">
                <TiltCard3D intensity={5} className="glass-surface glass-surface-hover rounded-2xl">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="neon-medallion neon-medallion-spin w-11 h-11 rounded-full flex items-center justify-center text-[#E9D5FF] shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Phone / WhatsApp</p>
                        <p className="text-sm font-semibold text-white tabular-nums">
                          {profile.phone}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-emerald-400 shrink-0">
                      Chat →
                    </span>
                  </a>
                </TiltCard3D>

                <TiltCard3D intensity={5} className="glass-surface glass-surface-hover rounded-2xl">
                  <a
                    href={`mailto:${profile.email}`}
                    className="p-4 flex items-center gap-3.5"
                  >
                    <div className="neon-medallion neon-medallion-spin w-11 h-11 rounded-full flex items-center justify-center text-[#E9D5FF] shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-400">Email Address</p>
                      <p className="text-sm font-semibold text-white truncate">
                        {profile.email}
                      </p>
                    </div>
                  </a>
                </TiltCard3D>

                <TiltCard3D intensity={5} className="glass-surface rounded-2xl">
                  <div className="p-4 flex items-center gap-3.5">
                    <div className="neon-medallion w-11 h-11 rounded-full flex items-center justify-center text-[#E9D5FF] shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Location</p>
                      <p className="text-sm font-semibold text-white">{profile.location}</p>
                    </div>
                  </div>
                </TiltCard3D>
              </div>

              <div className="pt-1">
                <p className="text-xs text-slate-400 mb-3">Connect Directly</p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={profile.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="hero-icon-tile w-11 h-11 rounded-xl flex items-center justify-center text-[#E9D5FF] hover:text-white hover:scale-110 transition-transform"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="hero-icon-tile w-11 h-11 rounded-xl flex items-center justify-center text-[#E9D5FF] hover:text-white hover:scale-110 transition-transform"
                  >
                    <Linkedin className="w-5 h-5" />
                  </a>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="hero-icon-tile w-11 h-11 rounded-xl flex items-center justify-center text-emerald-400 hover:text-emerald-300 hover:scale-110 transition-transform"
                  >
                    <MessageCircle className="w-5 h-5" />
                  </a>
                  {profile.facebookUrl && (
                    <a
                      href={profile.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hero-icon-tile px-3.5 h-11 rounded-xl flex items-center justify-center text-xs font-medium text-[#E9D5FF] hover:text-white"
                    >
                      Facebook
                    </a>
                  )}
                  {profile.youtubeUrl && (
                    <a
                      href={profile.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hero-icon-tile px-3.5 h-11 rounded-xl flex items-center justify-center text-xs font-medium text-[#E9D5FF] hover:text-white"
                    >
                      YouTube
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Real Validated Consultation Form connected to Firestore */}
            <div id="contact-form" className="lg:col-span-7 glass-surface rounded-3xl p-6 sm:p-8">
              <h2 className="text-xl font-display font-semibold text-white mb-1">
                Book a Free Consultation
              </h2>
              <p className="text-xs text-slate-400 mb-6">
                Every inquiry is saved directly to Abhishek&apos;s private Firestore dashboard for a prompt reply.
              </p>

              {submittedOk && (
                <div
                  role="status"
                  className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/35 flex items-start gap-3 text-sm text-emerald-200"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Consultation inquiry received</p>
                    <p className="text-xs text-emerald-200/90 mt-1">
                      Your message has been recorded in Abhishek&apos;s dashboard. Expect a response via email or WhatsApp shortly.
                    </p>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/35 flex items-start gap-3 text-sm text-red-200"
                >
                  <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <p>{errorMsg}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#070513] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#070513] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 or international number"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#070513] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-business"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Business / Brand Name *
                    </label>
                    <input
                      id="contact-business"
                      type="text"
                      required
                      maxLength={120}
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Your company or brand"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#070513] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Service Required *
                    </label>
                    <select
                      id="contact-service"
                      value={serviceRequired}
                      onChange={(e) => setServiceRequired(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#070513] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white"
                    >
                      {!SERVICE_OPTIONS.includes(serviceRequired) && serviceRequired && (
                        <option value={serviceRequired} className="bg-[#0B081D]">
                          {serviceRequired}
                        </option>
                      )}
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#0B081D]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="contact-budget"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Project Budget (Optional)
                    </label>
                    <select
                      id="contact-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#070513] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white"
                    >
                      <option value="" className="bg-[#0B081D]">
                        Select estimated budget
                      </option>
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-[#0B081D]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Project Goals &amp; Details *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about your business, target audience, and what you want to achieve..."
                    className="w-full px-4 py-3 rounded-xl bg-[#070513] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500 resize-y"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-slate-400">
                    Your details stay strictly private and are never shared.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full btn-neon-primary disabled:opacity-60 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Signature 3D Growth Laptop CTA Showcase on Contact Page */}
      <section className="section-glow-divider py-14 lg:py-18 bg-[#060510]">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="rounded-3xl p-6 sm:p-10 overflow-hidden relative bg-[#0B081D] border border-purple-500/25 shadow-[0_24px_80px_rgba(124,58,237,0.16)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -bottom-24 w-[420px] h-[420px] rounded-full bg-[#7C3AED]/20 blur-[110px]"
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-6">
                <GrowthLaptop3DScene />
              </div>

              <div className="lg:col-span-6 space-y-4">
                <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight leading-[1.1]">
                  <span className="text-white">Let&apos;s Grow Your </span>
                  <span className="text-neon-gradient">Business</span>
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  From strategy to execution — I help Indian and international businesses build a strong digital presence, lower ad acquisition costs, and turn attention into real leads.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('contact-form');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full btn-neon-primary text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <span>Jump to Form</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-purple-400/35 hover:border-purple-300 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    <span>WhatsApp Directly</span>
                  </a>
                  {onOpenReviewModal && (
                    <button
                      type="button"
                      onClick={onOpenReviewModal}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/[0.04] hover:bg-[#7C3AED]/20 border border-purple-400/30 hover:border-purple-300 text-xs sm:text-sm font-semibold text-[#E9D5FF] hover:text-white cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Star className="w-4 h-4 text-[#D8B4FE]" />
                      <span>Leave Your Feedback</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function SiteFooter({
  onNavigate,
  onOpenAdmin,
  onOpenReviewModal,
}: {
  onNavigate: (path: string) => void;
  onOpenAdmin: () => void;
  onOpenReviewModal?: () => void;
}) {
  const { profile, performance } = usePortfolio();
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const footerLinks = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About & Experience' },
    { path: '/services', label: 'Services' },
    { path: '/portfolio', label: 'Portfolio Archive' },
    { path: '/meta-ads', label: 'Meta Ads Analytics' },
    { path: '/process', label: 'Working Process' },
    { path: '/testimonials', label: 'Testimonials & FAQ' },
    { path: '/contact', label: 'Contact & Consultation' },
  ];

  return (
    <>
      <footer className="border-t border-purple-500/20 bg-[#04030B] py-5 sm:py-6 relative z-10">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 pb-4 border-b border-white/10">
            <div className="md:col-span-4 space-y-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={BRAND_ASSETS.logoGlowPng}
                  alt="Abhishek Approved A Monogram"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 object-contain rounded-full"
                />
                <div>
                  <p className="text-sm sm:text-base font-display font-bold text-white leading-tight">
                    {profile.name}
                  </p>
                  <p className="text-[11px] text-slate-400">{profile.title}</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 max-w-sm leading-snug">
                Helping Indian and international brands grow online through Meta Ads, Social Media Management, Reels Editing, Graphic Designing, SEO, and Website Designing.
              </p>
              <p className="text-[10.5px] text-[#D8B4FE]/85 font-mono tabular-nums">
                {performance.formatted.experienceYears} Yrs Exp · {performance.formatted.clientsServed} Clients Served · {performance.formatted.campaignExperience} Stated Campaign Exp.
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="text-[11px] font-semibold text-[#D8B4FE] mb-2">Explore Pages</p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                {footerLinks.map((link) => (
                  <a
                    key={link.path}
                    href={link.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.path);
                    }}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="md:col-span-4 space-y-1.5 text-xs">
              <p className="text-[11px] font-semibold text-[#D8B4FE] mb-2">Direct Contact</p>
              <a
                href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 text-slate-300 hover:text-white"
              >
                <Phone className="w-3.5 h-3.5 text-[#C084FC]" />
                <span className="tabular-nums">{profile.phone}</span>
              </a>
              <a
                href={`mailto:${profile.email}`}
                className="flex items-center gap-2 text-slate-300 hover:text-white"
              >
                <Mail className="w-3.5 h-3.5 text-[#C084FC]" />
                <span>{profile.email}</span>
              </a>
              <p className="flex items-center gap-2 text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-[#C084FC]" />
                <span>{profile.location}</span>
              </p>
              {onOpenReviewModal && (
                <div className="pt-1.5">
                  <button
                    type="button"
                    onClick={onOpenReviewModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#7C3AED]/20 hover:bg-[#7C3AED]/35 border border-purple-400/40 hover:border-purple-300 text-[11px] font-semibold text-[#E9D5FF] hover:text-white cursor-pointer transition-colors"
                  >
                    <MessageSquareHeart className="w-3.5 h-3.5 text-[#D8B4FE]" />
                    <span>Share Your Experience · Rate My Services</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="pt-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[11px] text-slate-400">
            <p>
              © {new Date().getFullYear()} {profile.name} — Digital Marketing Specialist. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-[#D8B4FE] transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Admin Portal</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy Policy & Terms Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="max-w-2xl w-full max-h-[82vh] overflow-y-auto glass-surface rounded-2xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <h3 className="text-xl font-display font-bold text-white">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
              </h3>
              <button
                type="button"
                aria-label="Close legal dialog"
                onClick={() => setLegalModal(null)}
                className="w-9 h-9 rounded-lg border border-white/15 hover:border-purple-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {legalModal === 'privacy' ? (
              <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
                <p>
                  This portfolio website for <strong>{profile.name}</strong> collects personal information solely when you voluntarily submit the Consultation Enquiry Form (name, email address, phone number, business name, service preference, optional budget, and project message).
                </p>
                <p>
                  Submitted inquiry details are stored securely in a private database accessible only to the verified site administrator ({profile.email}) and are used strictly to respond to your project inquiry. Your data is never sold, rented, or disclosed to third parties.
                </p>
                <p>
                  Embedded third-party media (such as official Instagram Reels embeds) are governed by Instagram/Meta&apos;s privacy policies.
                </p>
                <p>
                  To request removal of any inquiry data you submitted, email{' '}
                  <a href={`mailto:${profile.email}`} className="text-[#D8B4FE] underline">
                    {profile.email}
                  </a>
                  .
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
                <p>
                  This portfolio distinguishes clearly between (1) stated professional experience milestones ({performance.formatted.clientsServed} clients served, {performance.formatted.campaignExperience} stated campaign experience, {performance.formatted.experienceYears} years), (2) illustrative planning projections, and (3) stored historical campaign records and client-specific case studies.
                </p>
                <p>{PROJECTION_DISCLOSURE_TEXT}</p>
                <p>
                  Past campaign results depend on client industry, offer strength, ad budget, and market conditions and do not constitute guaranteed future outcomes. Specific service scopes, ad spend budgets, timelines, and deliverables are agreed upon in writing before project kickoff.
                </p>
                <p>
                  The A Monogram logo and personal brand assets displayed on this website belong exclusively to Abhishek and may not be reproduced without written permission.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function ContactAndFooter({
  preselectedService,
  onOpenAdmin,
  onNavigate,
  onOpenReviewModal,
}: {
  preselectedService?: string;
  onOpenAdmin: () => void;
  onNavigate?: (path: string) => void;
  onOpenReviewModal?: () => void;
}) {
  return (
    <>
      <ContactSection
        preselectedService={preselectedService}
        onOpenReviewModal={onOpenReviewModal}
      />
      <SiteFooter
        onNavigate={onNavigate || (() => {})}
        onOpenAdmin={onOpenAdmin}
        onOpenReviewModal={onOpenReviewModal}
      />
    </>
  );
}
