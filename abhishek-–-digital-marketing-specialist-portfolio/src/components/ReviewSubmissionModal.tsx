import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Globe,
  ImagePlus,
  Instagram,
  Lock,
  MessageSquareHeart,
  Send,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {
  REVIEW_BUSINESS_CATEGORIES,
  REVIEW_SERVICE_OPTIONS,
} from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';

const RATING_LABELS: Record<number, string> = {
  1: '1 / 5 — Needs Improvement',
  2: '2 / 5 — Fair',
  3: '3 / 5 — Good Experience',
  4: '4 / 5 — Very Satisfied',
  5: '5 / 5 — Exceptional Results',
};

function normalizeOptionalHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function ReviewSubmissionModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { submitClientReview, profile } = usePortfolio();

  const [clientName, setClientName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [servicesUsed, setServicesUsed] = useState<string[]>(['Meta Ads']);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [review, setReview] = useState('');

  // Optional fields
  const [role, setRole] = useState('');
  const [businessCategory, setBusinessCategory] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [socialProfileUrl, setSocialProfileUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarMode, setAvatarMode] = useState<'upload' | 'url'>('upload');
  const [videoUrl, setVideoUrl] = useState('');
  const [wouldRecommend, setWouldRecommend] = useState<boolean | undefined>(true);

  const [submitting, setSubmitting] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedOk, setSubmittedOk] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const resetForm = () => {
    setClientName('');
    setBusinessName('');
    setEmail('');
    setServicesUsed(['Meta Ads']);
    setRating(5);
    setHoverRating(null);
    setReview('');
    setRole('');
    setBusinessCategory('');
    setWebsiteUrl('');
    setSocialProfileUrl('');
    setAvatarUrl('');
    setVideoUrl('');
    setWouldRecommend(true);
    setErrorMsg(null);
    setSubmittedOk(false);
  };

  const handleClose = () => {
    if (submittedOk) resetForm();
    setErrorMsg(null);
    onClose();
  };

  const toggleService = (svc: string) => {
    setServicesUsed((prev) =>
      prev.includes(svc) ? prev.filter((item) => item !== svc) : [...prev, svc]
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setPhotoBusy(true);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 360;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setPhotoBusy(false);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let compressed = canvas.toDataURL('image/jpeg', 0.8);
        if (compressed.length > 140000) {
          compressed = canvas.toDataURL('image/jpeg', 0.62);
        }
        if (compressed.length > 145000) {
          setErrorMsg('Profile photo is too large even after compression. Please pick a smaller image.');
          setPhotoBusy(false);
          return;
        }
        setAvatarUrl(compressed);
        setPhotoBusy(false);
      };
      img.onerror = () => {
        setErrorMsg('Unable to read the selected image file.');
        setPhotoBusy(false);
      };
      img.src = String(reader.result);
    };
    reader.onerror = () => {
      setErrorMsg('Unable to read the selected image file.');
      setPhotoBusy(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (clientName.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (businessName.trim().length < 2) {
      setErrorMsg('Please enter your business or company name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address for review verification.');
      return;
    }
    if (servicesUsed.length === 0) {
      setErrorMsg('Please select at least one service you used.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setErrorMsg('Please select a star rating between 1 and 5.');
      return;
    }
    if (review.trim().length < 10) {
      setErrorMsg('Please write at least 10 characters in your review.');
      return;
    }

    setSubmitting(true);
    try {
      await submitClientReview({
        clientName: clientName.trim(),
        businessName: businessName.trim(),
        email: email.trim(),
        servicesUsed,
        rating,
        review: review.trim(),
        role: role.trim() || undefined,
        businessCategory: businessCategory || undefined,
        websiteUrl: websiteUrl.trim() ? normalizeOptionalHttpUrl(websiteUrl) : undefined,
        socialProfileUrl: socialProfileUrl.trim()
          ? normalizeOptionalHttpUrl(socialProfileUrl)
          : undefined,
        avatarUrl: avatarUrl.trim() || undefined,
        videoUrl: videoUrl.trim() ? normalizeOptionalHttpUrl(videoUrl) : undefined,
        wouldRecommend,
      });
      setSubmittedOk(true);
    } catch {
      setErrorMsg(
        'Could not submit your review right now. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeStarPreview = hoverRating ?? rating;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#070512] border border-purple-400/35 shadow-[0_24px_90px_rgba(124,58,237,0.35)] p-5 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Subtle neon ambient glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#7C3AED]/20 blur-[90px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#A855F7]/15 blur-[85px]"
            />

            {/* Header */}
            <div className="relative z-10 flex items-start justify-between gap-4 pb-5 border-b border-purple-500/20">
              <div className="flex items-start gap-3.5">
                <div className="neon-medallion w-11 h-11 rounded-2xl flex items-center justify-center text-[#E9D5FF] shrink-0">
                  <MessageSquareHeart className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#D8B4FE] mb-0.5">
                    Client Feedback · {profile.name}
                  </p>
                  <h2
                    id="review-modal-title"
                    className="text-xl sm:text-2xl font-display font-bold text-white leading-tight"
                  >
                    Share Your Experience
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    Rate my services and leave an authentic review of our work together.
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close review modal"
                onClick={handleClose}
                className="w-9 h-9 rounded-xl border border-white/15 hover:border-purple-400 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submittedOk ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 py-10 text-center space-y-5"
              >
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center mx-auto text-emerald-300">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="max-w-lg mx-auto space-y-2">
                  <h3 className="text-2xl font-display font-bold text-white">
                    Thank You for Your Review!
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Your feedback has been received securely and submitted for verification. Once approved in {profile.name}&apos;s Admin Dashboard, your review will go live on the portfolio — while your email remains strictly private.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-5 py-2.5 rounded-full border border-purple-400/40 hover:border-purple-300 text-xs sm:text-sm font-semibold text-white cursor-pointer transition-colors"
                  >
                    Submit Another Review
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-6 py-2.5 rounded-full btn-neon-primary text-xs sm:text-sm font-semibold text-white cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="relative z-10 pt-6 space-y-6">
                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 flex items-start gap-2.5 text-xs sm:text-sm text-red-200"
                  >
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <p>{errorMsg}</p>
                  </div>
                )}

                {/* Interactive Star Rating */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.025] border border-purple-500/20">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <label className="block text-sm font-display font-semibold text-white">
                        Star Rating *
                      </label>
                      <p className="text-xs text-slate-400">
                        Click a star to rate your overall experience
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div
                        className="flex items-center gap-1.5"
                        onMouseLeave={() => setHoverRating(null)}
                      >
                        {[1, 2, 3, 4, 5].map((value) => {
                          const active = value <= activeStarPreview;
                          return (
                            <button
                              key={value}
                              type="button"
                              aria-label={`Rate ${value} out of 5 stars`}
                              onMouseEnter={() => setHoverRating(value)}
                              onClick={() => setRating(value)}
                              className="p-1 transition-transform hover:scale-115 cursor-pointer"
                            >
                              <Star
                                className={`w-7 h-7 transition-colors ${
                                  active
                                    ? 'text-[#D8B4FE] fill-[#A855F7] drop-shadow-[0_0_10px_rgba(168,85,247,0.6)]'
                                    : 'text-slate-600 hover:text-slate-400'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-xs font-medium text-[#D8B4FE] min-w-[155px] sm:text-right">
                        {RATING_LABELS[activeStarPreview]}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Required Core Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="review-client-name"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Client Name *
                    </label>
                    <input
                      id="review-client-name"
                      type="text"
                      required
                      maxLength={100}
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-business-name"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Business / Company Name *
                    </label>
                    <input
                      id="review-business-name"
                      type="text"
                      required
                      maxLength={120}
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Your company or brand"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-email"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Email Address *{' '}
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-normal">
                        <Lock className="w-3 h-3 text-[#C084FC]" /> Never shown publicly
                      </span>
                    </label>
                    <input
                      id="review-email"
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-role"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Client Designation <span className="text-slate-500">(Optional)</span>
                    </label>
                    <input
                      id="review-role"
                      type="text"
                      maxLength={100}
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. Founder, Managing Director"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {/* Service Used (Multi-Select Checkboxes) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-slate-300">
                      Service Used *{' '}
                      <span className="text-slate-400 font-normal">(Select all that apply)</span>
                    </label>
                    <span className="text-[11px] font-mono text-[#D8B4FE]">
                      {servicesUsed.length} selected
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {REVIEW_SERVICE_OPTIONS.map((svc) => {
                      const selected = servicesUsed.includes(svc);
                      return (
                        <button
                          key={svc}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleService(svc)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer ${
                            selected
                              ? 'bg-[#7C3AED]/25 border-[#A855F7] text-white shadow-[0_0_16px_rgba(124,58,237,0.28)]'
                              : 'bg-[#05040D] border-white/10 text-slate-300 hover:border-purple-400/45 hover:text-white'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                              selected
                                ? 'bg-[#A855F7] border-[#D8B4FE] text-white'
                                : 'border-white/25 bg-transparent'
                            }`}
                          >
                            {selected && <Check className="w-3 h-3" />}
                          </span>
                          <span className="leading-tight">{svc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Written Review */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="review-written"
                      className="text-xs font-medium text-slate-300"
                    >
                      Written Review *
                    </label>
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {review.length} / 1200
                    </span>
                  </div>
                  <textarea
                    id="review-written"
                    required
                    rows={4}
                    maxLength={1200}
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Share how our campaigns, creatives, or strategy helped your business (min 10 characters)..."
                    className="w-full px-4 py-3 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500 resize-y"
                  />
                </div>

                {/* Optional Business & Media Enhancements */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#D8B4FE] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Optional Business &amp; Verification Details</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="review-category"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                      >
                        Business Category
                      </label>
                      <select
                        id="review-category"
                        value={businessCategory}
                        onChange={(e) => setBusinessCategory(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white"
                      >
                        <option value="" className="bg-[#0B081D]">
                          Select industry category (Optional)
                        </option>
                        {REVIEW_BUSINESS_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat} className="bg-[#0B081D]">
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Would You Recommend My Services?
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          aria-pressed={wouldRecommend === true}
                          onClick={() => setWouldRecommend(true)}
                          className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                            wouldRecommend === true
                              ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                              : 'bg-[#05040D] border-white/15 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Yes, Definitely</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={wouldRecommend === false}
                          onClick={() => setWouldRecommend(false)}
                          className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                            wouldRecommend === false
                              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                              : 'bg-[#05040D] border-white/15 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                          <span>No</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="review-website"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                      >
                        Website URL
                      </label>
                      <div className="relative">
                        <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="review-website"
                          type="url"
                          maxLength={300}
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          placeholder="https://yourbusiness.com"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="review-social"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                      >
                        Instagram / LinkedIn Profile URL
                      </label>
                      <div className="relative">
                        <Instagram className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="review-social"
                          type="url"
                          maxLength={300}
                          value={socialProfileUrl}
                          onChange={(e) => setSocialProfileUrl(e.target.value)}
                          placeholder="https://instagram.com/yourhandle"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    {/* Client Profile Photo */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-slate-300">
                          Client Profile Photo
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setAvatarMode((prev) => (prev === 'upload' ? 'url' : 'upload'))
                          }
                          className="text-[11px] text-[#D8B4FE] hover:underline cursor-pointer"
                        >
                          {avatarMode === 'upload' ? 'Use image URL instead' : 'Upload image file'}
                        </button>
                      </div>

                      {avatarMode === 'upload' ? (
                        <div className="flex items-center gap-3">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt="Uploaded profile preview"
                              className="w-10 h-10 rounded-full object-cover border border-purple-400/50 shrink-0"
                            />
                          ) : null}
                          <label className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#05040D] border border-dashed border-purple-400/40 hover:border-purple-300 text-xs text-slate-300 hover:text-white cursor-pointer transition-colors">
                            <ImagePlus className="w-4 h-4 text-[#C084FC]" />
                            <span>
                              {photoBusy
                                ? 'Preparing photo...'
                                : avatarUrl
                                ? 'Replace Photo'
                                : 'Upload Photo (PNG/JPG)'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePhotoUpload}
                              className="sr-only"
                            />
                          </label>
                          {avatarUrl && (
                            <button
                              type="button"
                              aria-label="Remove uploaded photo"
                              onClick={() => setAvatarUrl('')}
                              className="p-2 rounded-lg border border-white/15 hover:border-red-400/60 text-slate-400 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ) : (
                        <input
                          type="url"
                          maxLength={800}
                          value={avatarUrl}
                          onChange={(e) => setAvatarUrl(e.target.value)}
                          placeholder="https://example.com/photo.jpg"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                        />
                      )}
                    </div>

                    {/* Testimonial Video URL */}
                    <div>
                      <label
                        htmlFor="review-video"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                      >
                        Testimonial Video URL
                      </label>
                      <div className="relative">
                        <Video className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="review-video"
                          type="url"
                          maxLength={400}
                          value={videoUrl}
                          onChange={(e) => setVideoUrl(e.target.value)}
                          placeholder="YouTube, Instagram Reel, or MP4 link"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#05040D] border border-purple-500/25 focus:border-[#C084FC] focus:outline-none text-sm text-white placeholder:text-slate-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Bar */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10">
                  <p className="text-xs text-slate-400">
                    Reviews go through verification before publishing so every testimonial stays 100% authentic.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting || photoBusy}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full btn-neon-primary disabled:opacity-60 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Submitting Review...' : 'Submit Review'}</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
