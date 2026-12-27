import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  Globe2,
  Mail,
  MessageCircle,
  PackageCheck,
  Phone,
  Plane,
  ShieldCheck,
  ThermometerSnowflake,
} from 'lucide-react';
import {
  buildExportEmailUrl,
  buildExportWhatsAppUrl,
  BUSINESS_INFO,
  EXPORT_FREQUENCIES,
  EXPORT_PACKAGING_TYPES,
  EXPORT_STORAGE_STATES,
  formatExportInquiryText,
  generateExportInquiryReference,
  MEAT_CATEGORIES,
  validateExportInquiry,
} from '../lib/butcheryLogic';
import { SITE_IMAGES } from '../lib/images';
import type {
  AppRoute,
  DispatchChannel,
  ExportFrequency,
  ExportInquiryInput,
  ExportInquiryValidationErrors,
  ExportPackagingType,
  ExportStorageState,
  MeatCategory,
} from '../types';
import { BrandEmblem } from './BrandEmblem';
import { BrandSwoosh } from './BrandSwoosh';
import { ScrollReveal } from './ScrollReveal';

interface ExportsPageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onNotify: (message: string) => void;
}

const READINESS_PILLARS = [
  {
    icon: ThermometerSnowflake,
    title: '0°C Chilled & -18°C Frozen Cold Chain',
    description:
      'Temperature-disciplined handling designed for rapid air-freight chilled carcasses as well as blast-frozen boxed primal cuts.',
  },
  {
    icon: PackageCheck,
    title: 'Carcass & Custom Primal Specifications',
    description:
      'Whole or half Kenyan goat and beef carcasses, vacuum-sealed boneless primals, and portioned hospitality cuts tailored to buyer markets.',
  },
  {
    icon: ShieldCheck,
    title: 'Hygienic Dressing & Quality Control',
    description:
      'Prepared in enclosed white-tiled facilities with strict cold-room sanitation, digital batch weighing, and export documentation readiness.',
  },
  {
    icon: Plane,
    title: 'Air-Cargo & Regional Fleet Corridors',
    description:
      'Coordinated dispatch planning through Jomo Kenyatta International Airport (NBO) and regional refrigerated cross-border routes.',
  },
] as const;

const EXPORT_CORRIDORS = [
  {
    region: 'Middle East & GCC',
    markets: 'UAE · Qatar · Saudi Arabia · Oman · Kuwait · Bahrain',
    focus: 'Air-freighted chilled Kenyan goat carcasses, lamb/goat cuts, and prime halal-prepared beef.',
  },
  {
    region: 'East & Central Africa',
    markets: 'Uganda · Rwanda · DRC · South Sudan · Tanzania',
    focus: 'Scheduled cold-chain supply for international hotels, lodges, mining/remote camps, and retail supermarkets.',
  },
  {
    region: 'Europe, Asia & Global Buyers',
    markets: 'United Kingdom · Europe · Asia · Specialty Distributors',
    focus: 'Bespoke wholesale trade inquiries, custom primal trim trials, and long-term supply partnerships.',
  },
] as const;

const POPULAR_DESTINATIONS = [
  'United Arab Emirates',
  'Qatar',
  'Saudi Arabia',
  'Oman',
  'Kuwait',
  'DRC',
  'South Sudan',
  'Uganda',
  'Rwanda',
  'United Kingdom',
] as const;

export function ExportsPage({ onNavigate, onNotify }: ExportsPageProps) {
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [internationalPhone, setInternationalPhone] = useState('');
  const [destinationCountry, setDestinationCountry] = useState('');
  const [destinationCityOrPort, setDestinationCityOrPort] = useState('');
  const [categories, setCategories] = useState<MeatCategory[]>(['Goat', 'Beef']);
  const [packagingType, setPackagingType] = useState<ExportPackagingType>(
    EXPORT_PACKAGING_TYPES[0]
  );
  const [storageState, setStorageState] = useState<ExportStorageState>(
    EXPORT_STORAGE_STATES[0]
  );
  const [estimatedVolume, setEstimatedVolume] = useState('');
  const [frequency, setFrequency] = useState<ExportFrequency>(EXPORT_FREQUENCIES[1]);
  const [specificationNotes, setSpecificationNotes] = useState('');
  const [channel, setChannel] = useState<DispatchChannel>('whatsapp');
  const [website, setWebsite] = useState('');

  const [errors, setErrors] = useState<ExportInquiryValidationErrors>({});
  const [submittedBrief, setSubmittedBrief] = useState<{
    referenceCode: string;
    payload: ExportInquiryInput;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const toggleCategory = (cat: MeatCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const scrollToInquiryForm = () => {
    const el = document.getElementById('export-inquiry-form');
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    el?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (website.trim()) return;

    const payload: ExportInquiryInput = {
      companyName,
      contactName,
      email,
      internationalPhone,
      destinationCountry,
      destinationCityOrPort,
      categories,
      packagingType,
      storageState,
      estimatedVolume,
      frequency,
      specificationNotes,
      channel,
    };

    const nextErrors = validateExportInquiry(payload);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const referenceCode = generateExportInquiryReference();
    setSubmittedBrief({ referenceCode, payload });
    onNotify(
      `Export inquiry ${referenceCode} prepared. Dispatch directly via WhatsApp or Email below.`
    );
  };

  const handleCopyBrief = async () => {
    if (!submittedBrief) return;
    const rawText = formatExportInquiryText(
      submittedBrief.payload,
      submittedBrief.referenceCode
    ).replace(/\*/g, '');
    try {
      await navigator.clipboard.writeText(rawText);
      setCopied(true);
      onNotify('Export inquiry brief copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      onNotify('Could not copy automatically—use WhatsApp or Email below.');
    }
  };

  const directExportWhatsAppUrl = `https://wa.me/${BUSINESS_INFO.primaryWhatsApp}?text=${encodeURIComponent(
    `Hello ${BUSINESS_INFO.name} Export Desk, I am enquiring from abroad about international meat exports.`
  )}`;

  const submittedWaUrl = submittedBrief
    ? buildExportWhatsAppUrl(submittedBrief.payload, submittedBrief.referenceCode)
    : '';
  const submittedEmailUrl = submittedBrief
    ? buildExportEmailUrl(submittedBrief.payload, submittedBrief.referenceCode)
    : '';

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">
      {/* 1. Dark-Gold Cinema Hero with Prominent "Coming Soon · Overseas Inquiries Open" Badge */}
      <section className="relative overflow-hidden vb-dark-stage text-white py-14 sm:py-20 lg:py-24">
        <div className="absolute inset-0 overflow-hidden opacity-26" aria-hidden="true">
          <img
            src={SITE_IMAGES.hero}
            alt=""
            className="w-full h-full object-cover object-center animate-ken-burns"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#161212]/96 via-[#161212]/84 to-[#161212]/48"
        />

        <BrandSwoosh
          variant="edge-right"
          className="hidden lg:block absolute -top-10 -right-10 w-64 h-auto opacity-75"
        />

        <div className="relative z-10 w-full site-container space-y-5">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-[var(--brand-cream)]/70"
          >
            <button
              type="button"
              onClick={() => onNavigate('store', 'top')}
              className="hover:text-[var(--brand-gold-light)] transition-colors cursor-pointer"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[var(--brand-gold-light)] font-semibold">
              International Exports
            </span>
          </nav>

          {/* Prominent "Coming Soon" + "Overseas Inquiries Open" Dual Status Badges */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              data-testid="exports-coming-soon-badge"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--brand-gold)]/18 border border-[var(--brand-gold)] text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--brand-gold-light)] shadow-sm"
            >
              <Globe2 className="w-3.5 h-3.5 text-[var(--brand-gold-light)]" aria-hidden="true" />
              <span>Export Division · Coming Soon</span>
            </span>

            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/14 border border-emerald-400/40 text-[11px] font-semibold text-emerald-300">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>Early Inquiries from Abroad Open Now</span>
            </span>
          </div>

          <div className="flex items-start sm:items-center gap-4 max-w-3xl">
            <BrandEmblem variant="badge" shimmer className="hidden sm:inline-flex" />
            <div>
              <h1 className="font-display text-[clamp(2rem,5vw,3.6rem)] font-bold text-white tracking-tight leading-[1.08]">
                Kenyan Prime Meat for Global Markets
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base lg:text-lg text-[var(--brand-cream)]/85 max-w-2xl leading-relaxed">
            Victoria Butcheries Limited is preparing to launch dedicated international meat exports from Kenya. While full commercial export shipments are <strong className="text-[var(--brand-gold-light)]">coming soon</strong>, international importers, hotels, supermarkets, and buyers abroad can submit their specifications and trade inquiries today.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={scrollToInquiryForm}
              data-testid="exports-hero-enquire-btn"
              className="vb-btn-primary px-6 sm:px-7 py-3.5 min-h-[48px] text-xs sm:text-sm cursor-pointer shadow-lg"
            >
              <span>Submit Overseas Export Inquiry</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <a
              href={directExportWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[48px] rounded-full bg-white/[0.06] hover:bg-[var(--brand-primary)] border border-[var(--brand-gold)]/60 text-xs sm:text-sm font-semibold text-[var(--brand-cream)] hover:text-white transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" aria-hidden="true" />
              <span>WhatsApp Export Desk (+{BUSINESS_INFO.primaryWhatsApp})</span>
            </a>
          </div>
        </div>

        <div aria-hidden="true" className="absolute bottom-0 inset-x-0 vb-gold-hairline" />
      </section>

      {/* 2. Cold-Chain & Export Readiness Standards (Warm-Ivory Editorial Grid) */}
      <section className="py-14 sm:py-20 bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
        <div className="w-full site-container space-y-10">
          <ScrollReveal>
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-px w-7 bg-[var(--brand-gold)]" aria-hidden="true" />
                <p className="vb-eyebrow">EXPORT INFRASTRUCTURE &amp; STANDARDS</p>
              </div>
              <h2 className="mt-2 font-display text-[clamp(1.7rem,3.6vw,2.6rem)] font-bold text-[var(--text-primary)] tracking-tight">
                Built for International Cold-Chain Trade
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Our upcoming export program extends our temperature-controlled Kenyan butchery operations to regional and international buyers requiring consistent quality, carcass grading, and dependable dispatch.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {READINESS_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <ScrollReveal key={pillar.title} delayMs={idx * 65}>
                  <div className="vb-card rounded-2xl p-5 sm:p-6 h-full flex flex-col gap-3.5 hover:border-[var(--brand-gold)] transition-colors">
                    <span className="w-11 h-11 rounded-2xl vb-surface-muted text-[var(--brand-red-ink)] inline-flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-xs sm:text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Target International Corridors (Alternating Dark Luxury Showcase Stage) */}
      <section className="relative vb-dark-stage text-[var(--brand-cream)]">
        <div aria-hidden="true" className="vb-gold-hairline" />

        <div className="w-full site-container py-14 sm:py-18 space-y-8">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
                  UPCOMING TRADE CORRIDORS
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Regions We Are Preparing to Serve
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-[var(--brand-gold)]/35 text-xs font-semibold text-[var(--brand-gold-light)] self-start lg:self-auto">
                <Plane className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Origin: Nairobi, Kenya (NBO)</span>
              </span>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {EXPORT_CORRIDORS.map((corridor, idx) => (
              <ScrollReveal key={corridor.region} delayMs={idx * 75}>
                <div className="vb-dark-glass-card rounded-2xl p-6 h-full flex flex-col justify-between gap-4 hover:border-[var(--brand-gold)]/55 transition-colors">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
                        Corridor 0{idx + 1}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--brand-gold)]/15 border border-[var(--brand-gold)]/40 text-[10px] font-semibold text-[var(--brand-gold-light)]">
                        Coming Soon
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">
                      {corridor.region}
                    </h3>
                    <p className="text-xs font-semibold text-[var(--brand-gold-light)]/90">
                      {corridor.markets}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--brand-cream)]/78 leading-relaxed pt-1">
                      {corridor.focus}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={scrollToInquiryForm}
                    className="pt-3 border-t border-white/10 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-gold-light)] hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Register buyer interest</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>

        <div aria-hidden="true" className="vb-gold-hairline" />
      </section>

      {/* 4. International Buyer Inquiry Form + Sticky Trade Desk Brief */}
      <section
        id="export-inquiry-form"
        className="scroll-mt-20 py-14 sm:py-20 bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200"
      >
        <div className="w-full site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Sticky Export Trade Desk Column */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
              <div className="vb-card rounded-3xl p-6 space-y-4 border border-[var(--brand-gold)]/45">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--brand-surface-tint)] border border-[var(--brand-gold)]/45 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--brand-accent-ink)]">
                  <span>Launching Soon · Early Access</span>
                </span>

                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] leading-snug">
                  Enquire From Abroad
                </h2>

                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  Whether you are sourcing chilled goat carcasses for the Gulf, prime beef cuts for regional hospitality, or wholesale retail volumes, submit your inquiry early so our export team can align specifications ahead of launch.
                </p>

                <ul className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-primary)]">
                  <li className="flex items-start gap-2">
                    <FileCheck2 className="w-4 h-4 text-[var(--brand-accent-ink)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Priority partner allocation upon export launch</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FileCheck2 className="w-4 h-4 text-[var(--brand-accent-ink)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Custom carcass weight, halal &amp; packaging specification alignment</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FileCheck2 className="w-4 h-4 text-[var(--brand-accent-ink)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Direct consultation on air-freight &amp; regional cold-chain routing</span>
                  </li>
                </ul>

                <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2 text-xs">
                  <p className="font-bold uppercase tracking-wider text-[10px] text-[var(--text-muted)]">
                    Direct International Export Desk
                  </p>
                  <p className="font-mono tabular-nums text-[var(--text-primary)] flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[var(--brand-accent-ink)]" aria-hidden="true" />
                    <a href={`tel:+${BUSINESS_INFO.primaryWhatsApp}`} className="hover:underline">
                      +{BUSINESS_INFO.primaryWhatsApp}
                    </a>
                  </p>
                  <p className="font-mono tabular-nums text-[var(--text-primary)] flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[var(--brand-accent-ink)]" aria-hidden="true" />
                    <a href={`tel:+${BUSINESS_INFO.secondaryWhatsApp}`} className="hover:underline">
                      +{BUSINESS_INFO.secondaryWhatsApp}
                    </a>
                  </p>
                  <p className="text-[var(--text-primary)] flex items-center gap-2 break-all">
                    <Mail className="w-3.5 h-3.5 text-[var(--brand-accent-ink)] shrink-0" aria-hidden="true" />
                    <a href={`mailto:${BUSINESS_INFO.email}`} className="hover:underline">
                      {BUSINESS_INFO.email}
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* Right International Export Inquiry Form / Confirmation Card */}
            <div className="lg:col-span-8">
              {submittedBrief ? (
                <div
                  data-testid="export-inquiry-confirmation"
                  className="vb-card rounded-3xl p-6 sm:p-8 space-y-6 border border-[var(--brand-gold)]/60"
                >
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2
                      className="w-6 h-6 text-[#1E6B3A] dark:text-[#86EFAC] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="vb-eyebrow">Early Export Partner Brief Ready</p>
                      <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
                        International Export Inquiry Prepared
                      </h3>
                      <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                        Send your structured export brief directly to our trade desk via WhatsApp or Email below. Our team will respond to{' '}
                        <strong className="text-[var(--text-primary)]">
                          {submittedBrief.payload.email}
                        </strong>{' '}
                        / <strong className="font-mono text-[var(--text-primary)]">{submittedBrief.payload.internationalPhone}</strong>.
                      </p>
                    </div>
                  </div>

                  {/* Structured Brief Summary */}
                  <dl className="rounded-2xl vb-surface-muted p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                    <div>
                      <dt className="text-[var(--text-muted)]">Inquiry Reference</dt>
                      <dd className="font-mono font-bold text-sm text-[var(--brand-red-ink)] mt-0.5">
                        {submittedBrief.referenceCode}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Destination</dt>
                      <dd className="font-semibold text-[var(--text-primary)] mt-0.5">
                        {submittedBrief.payload.destinationCityOrPort},{' '}
                        {submittedBrief.payload.destinationCountry}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Company / Buyer</dt>
                      <dd className="font-semibold text-[var(--text-primary)] mt-0.5">
                        {submittedBrief.payload.companyName} ({submittedBrief.payload.contactName})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Meat Lines &amp; Format</dt>
                      <dd className="font-semibold text-[var(--text-primary)] mt-0.5">
                        {submittedBrief.payload.categories.join(', ')} ·{' '}
                        {submittedBrief.payload.packagingType}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Temperature Regime</dt>
                      <dd className="font-semibold text-[var(--text-primary)] mt-0.5">
                        {submittedBrief.payload.storageState}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Volume &amp; Schedule</dt>
                      <dd className="font-semibold text-[var(--text-primary)] mt-0.5">
                        {submittedBrief.payload.estimatedVolume} · {submittedBrief.payload.frequency}
                      </dd>
                    </div>
                  </dl>

                  {/* Dispatch Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={submittedWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`min-h-[48px] px-5 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                        submittedBrief.payload.channel === 'whatsapp'
                          ? 'vb-btn-primary'
                          : 'vb-btn-outline'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Send to Export Desk on WhatsApp</span>
                    </a>

                    <a
                      href={submittedEmailUrl}
                      className={`min-h-[48px] px-5 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                        submittedBrief.payload.channel === 'email'
                          ? 'vb-btn-primary'
                          : 'vb-btn-outline'
                      }`}
                    >
                      <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Send Formal Export Email</span>
                    </a>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => void handleCopyBrief()}
                      className="inline-flex items-center gap-1.5 font-semibold text-[var(--brand-accent-ink)] hover:underline cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copied ? 'Copied Brief' : 'Copy Inquiry Brief Text'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSubmittedBrief(null)}
                      className="font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
                    >
                      Edit inquiry specifications
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  data-testid="export-inquiry-form-element"
                  className="vb-card rounded-3xl p-6 sm:p-8 space-y-6"
                >
                  {/* Honeypot */}
                  <div className="absolute -left-[10000px]" aria-hidden="true">
                    <label htmlFor="export-website">Leave this field empty</label>
                    <input
                      id="export-website"
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <div className="border-b border-[var(--border-subtle)] pb-4">
                    <p className="vb-eyebrow">International Trade Registration</p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-1">
                      Overseas Meat Export Inquiry Form
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                      Complete your destination and product details below—international phone numbers from all countries are supported.
                    </p>
                  </div>

                  {/* Buyer & Contact Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="export-company"
                        className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                      >
                        Company, Hotel, Supermarket, or Buyer Name
                      </label>
                      <input
                        id="export-company"
                        type="text"
                        required
                        maxLength={120}
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Gulf Prime Foods LLC"
                        className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                      />
                      {errors.companyName && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.companyName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="export-contact"
                        className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                      >
                        Contact Person Full Name
                      </label>
                      <input
                        id="export-contact"
                        type="text"
                        required
                        maxLength={100}
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="e.g. Ahmed Al-Mansoor"
                        className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                      />
                      {errors.contactName && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.contactName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="export-email"
                        className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                      >
                        Business or Contact Email
                      </label>
                      <input
                        id="export-email"
                        type="email"
                        required
                        maxLength={140}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. imports@company.com"
                        className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="export-phone"
                        className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                      >
                        International Phone / WhatsApp (with + Country Code)
                      </label>
                      <input
                        id="export-phone"
                        type="tel"
                        required
                        maxLength={28}
                        value={internationalPhone}
                        onChange={(e) => setInternationalPhone(e.target.value)}
                        placeholder="e.g. +971 50 123 4567 or +44 7700 900123"
                        className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums rounded-xl"
                      />
                      {errors.internationalPhone && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.internationalPhone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Destination Country & Port / Airport */}
                  <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-[var(--text-muted)] mr-1">
                        Quick-select country:
                      </span>
                      {POPULAR_DESTINATIONS.map((country) => {
                        const active =
                          destinationCountry.trim().toLowerCase() === country.toLowerCase();
                        return (
                          <button
                            key={country}
                            type="button"
                            onClick={() => setDestinationCountry(country)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)]'
                                : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--brand-gold)]'
                            }`}
                          >
                            {country}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="export-country"
                          className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                        >
                          Destination Country
                        </label>
                        <input
                          id="export-country"
                          type="text"
                          required
                          maxLength={80}
                          value={destinationCountry}
                          onChange={(e) => setDestinationCountry(e.target.value)}
                          placeholder="Enter any country worldwide"
                          className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                        />
                        {errors.destinationCountry && (
                          <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                            {errors.destinationCountry}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="export-city-port"
                          className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                        >
                          Destination City, Airport, or Port
                        </label>
                        <input
                          id="export-city-port"
                          type="text"
                          required
                          maxLength={100}
                          value={destinationCityOrPort}
                          onChange={(e) => setDestinationCityOrPort(e.target.value)}
                          placeholder="e.g. Dubai (DXB), Doha (DOH), Goma, Juba"
                          className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                        />
                        {errors.destinationCityOrPort && (
                          <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                            {errors.destinationCityOrPort}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Meat Lines Multi-Select */}
                  <fieldset className="pt-2 border-t border-[var(--border-subtle)]">
                    <legend className="text-xs font-semibold text-[var(--text-primary)] mb-2">
                      Meat Lines Required for Export (Select one or more)
                    </legend>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {MEAT_CATEGORIES.map((cat) => {
                        const checked = categories.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleCategory(cat)}
                            aria-pressed={checked}
                            className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                              checked
                                ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)] shadow-xs'
                                : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--brand-gold)]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 text-[var(--brand-gold-light)]" aria-hidden="true" />}
                            <span>{cat}</span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.categories && (
                      <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.categories}
                      </p>
                    )}
                  </fieldset>

                  {/* Cut Format, Temperature Regime, Volume & Frequency */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="export-packaging"
                        className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                      >
                        Carcass / Cut &amp; Packaging Format
                      </label>
                      <select
                        id="export-packaging"
                        value={packagingType}
                        onChange={(e) => setPackagingType(e.target.value as ExportPackagingType)}
                        className="vb-input w-full min-h-[44px] px-3 py-2 text-sm rounded-xl"
                      >
                        {EXPORT_PACKAGING_TYPES.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="export-storage"
                        className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                      >
                        Cold-Chain Temperature Regime
                      </label>
                      <select
                        id="export-storage"
                        value={storageState}
                        onChange={(e) => setStorageState(e.target.value as ExportStorageState)}
                        className="vb-input w-full min-h-[44px] px-3 py-2 text-sm rounded-xl"
                      >
                        {EXPORT_STORAGE_STATES.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="export-volume"
                        className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                      >
                        Estimated Order Volume (kg / Tonnes / Carcasses)
                      </label>
                      <input
                        id="export-volume"
                        type="text"
                        required
                        maxLength={80}
                        value={estimatedVolume}
                        onChange={(e) => setEstimatedVolume(e.target.value)}
                        placeholder="e.g. 1,000 kg, 3 Tonnes, or 120 Goat Carcasses"
                        className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                      />
                      {errors.estimatedVolume && (
                        <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.estimatedVolume}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="export-frequency"
                        className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                      >
                        Expected Shipment Frequency
                      </label>
                      <select
                        id="export-frequency"
                        value={frequency}
                        onChange={(e) => setFrequency(e.target.value as ExportFrequency)}
                        className="vb-input w-full min-h-[44px] px-3 py-2 text-sm rounded-xl"
                      >
                        {EXPORT_FREQUENCIES.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Halal, Certification & Cut Notes */}
                  <div>
                    <label
                      htmlFor="export-notes"
                      className="block text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      Halal, Import Certification, Carcass Weight Range &amp; Custom Notes (optional)
                    </label>
                    <textarea
                      id="export-notes"
                      rows={3}
                      maxLength={800}
                      value={specificationNotes}
                      onChange={(e) => setSpecificationNotes(e.target.value)}
                      placeholder="e.g. Halal certificate required, goat carcasses 12–16 kg chilled, CIF Dubai Airport (DXB) quote requested..."
                      className="vb-input w-full px-3.5 py-2.5 text-sm rounded-xl resize-y"
                    />
                    {errors.specificationNotes && (
                      <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.specificationNotes}
                      </p>
                    )}
                  </div>

                  {/* Preferred Response Channel */}
                  <fieldset>
                    <legend className="text-xs font-semibold text-[var(--text-primary)] mb-2">
                      Preferred Export Desk Response Channel
                    </legend>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setChannel('whatsapp')}
                        aria-pressed={channel === 'whatsapp'}
                        className={`min-h-[46px] px-3 py-2.5 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          channel === 'whatsapp'
                            ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--brand-gold)]'
                        }`}
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>WhatsApp Export Desk</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setChannel('email')}
                        aria-pressed={channel === 'email'}
                        className={`min-h-[46px] px-3 py-2.5 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          channel === 'email'
                            ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--brand-gold)]'
                        }`}
                      >
                        <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Formal Email Quote</span>
                      </button>
                    </div>
                  </fieldset>

                  <button
                    type="submit"
                    data-testid="export-inquiry-submit"
                    className="vb-btn-primary w-full min-h-[50px] px-6 py-3.5 text-sm cursor-pointer shadow-md"
                  >
                    <span>Prepare International Export Inquiry</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
