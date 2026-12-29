import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  Globe2,
  Info,
  Mail,
  MessageCircle,
  PackageCheck,
  Phone,
  Plane,
  ShieldCheck,
  Sparkles,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { WEBSITE_CATEGORIES } from '../data/websiteCatalog';
import {
  buildExportEmailUrl,
  buildExportWhatsAppUrl,
  BUSINESS_INFO,
  calculateExportDeliveryEstimate,
  EXPORT_DELIVERY_ZONES,
  EXPORT_FREQUENCIES,
  EXPORT_PACKAGING_TYPES,
  EXPORT_STORAGE_STATES,
  formatExportInquiryText,
  formatKes,
  formatKg,
  formatUsd,
  generateExportInquiryReference,
  INDICATIVE_KES_PER_USD,
  validateExportInquiry,
} from '../lib/butcheryLogic';
import { SITE_IMAGES } from '../lib/images';
import type {
  AppRoute,
  DispatchChannel,
  ExportDeliveryZoneId,
  ExportFrequency,
  ExportInquiryInput,
  ExportInquiryValidationErrors,
  ExportPackagingType,
  ExportStorageState,
  WebsiteCategory,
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
      'Whole or half Kenyan goat and beef carcasses, dressed poultry, vacuum-sealed boneless primals, and portioned hospitality cuts.',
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
    zoneId: 'middle-east-gcc' as ExportDeliveryZoneId,
    markets: 'UAE · Qatar · Saudi Arabia · Oman · Kuwait · Bahrain',
    focus: 'Air-freighted chilled Kenyan goat carcasses, prime halal-prepared beef, and custom boxed cuts.',
  },
  {
    region: 'East & Central Africa',
    zoneId: 'east-central-africa' as ExportDeliveryZoneId,
    markets: 'Uganda · Rwanda · DRC · South Sudan · Tanzania',
    focus: 'Scheduled cold-chain supply for international hotels, lodges, remote operations, and retail supermarkets.',
  },
  {
    region: 'Europe, Asia & Global Buyers',
    zoneId: 'europe-uk' as ExportDeliveryZoneId,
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

const WEIGHT_PRESETS_KG = [25, 100, 500, 1000, 2500] as const;

export function ExportsPage({ onNavigate, onNotify }: ExportsPageProps) {
  // Automatic Online & Export Delivery Charge Calculator State
  const [calcZoneId, setCalcZoneId] = useState<ExportDeliveryZoneId>('middle-east-gcc');
  const [calcWeightInput, setCalcWeightInput] = useState<string>('500');
  const [calcStorage, setCalcStorage] = useState<ExportStorageState>(
    EXPORT_STORAGE_STATES[0]
  );
  const [calcPackaging, setCalcPackaging] = useState<ExportPackagingType>(
    EXPORT_PACKAGING_TYPES[0]
  );
  const [calcIncludeOnlineDoor, setCalcIncludeOnlineDoor] = useState<boolean>(true);
  const [appliedEstimateSummary, setAppliedEstimateSummary] = useState<string>('');

  // Overseas Export Inquiry Form State
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [internationalPhone, setInternationalPhone] = useState('');
  const [destinationCountry, setDestinationCountry] = useState('');
  const [destinationCityOrPort, setDestinationCityOrPort] = useState('');
  const [categories, setCategories] = useState<WebsiteCategory[]>([
    'Goat and mutton',
    'Beef cuts',
  ]);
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

  const parsedCalcWeight = useMemo(() => {
    const num = parseFloat(calcWeightInput);
    if (!Number.isFinite(num) || num <= 0) return 1;
    return Math.min(25000, Math.max(1, num));
  }, [calcWeightInput]);

  const deliveryEstimate = useMemo(
    () =>
      calculateExportDeliveryEstimate({
        zoneId: calcZoneId,
        weightKg: parsedCalcWeight,
        storageState: calcStorage,
        packagingType: calcPackaging,
        includeOnlineDoorDispatch: calcIncludeOnlineDoor,
      }),
    [calcZoneId, parsedCalcWeight, calcStorage, calcPackaging, calcIncludeOnlineDoor]
  );

  const toggleCategory = (cat: WebsiteCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const scrollToSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    el?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  const handleApplyEstimateToInquiry = () => {
    const summaryLine = `${deliveryEstimate.zone.label} · ${formatKg(
      deliveryEstimate.chargeableWeightKg
    )} chargeable (${calcStorage}, ${calcPackaging}) -> Est. Extra Delivery & Handling: ${formatKes(
      deliveryEstimate.totalExtraChargesKes
    )} (~${formatUsd(deliveryEstimate.totalExtraChargesUsd)})`;

    setAppliedEstimateSummary(summaryLine);
    setEstimatedVolume(`${formatKg(deliveryEstimate.requestedWeightKg)} consignment`);
    setStorageState(calcStorage);
    setPackagingType(calcPackaging);

    if (!destinationCountry.trim() && deliveryEstimate.zone.defaultCountry !== 'Kenya') {
      setDestinationCountry(deliveryEstimate.zone.defaultCountry);
    }
    if (!destinationCityOrPort.trim() && deliveryEstimate.zone.defaultCountry !== 'Kenya') {
      setDestinationCityOrPort(deliveryEstimate.zone.defaultCityOrPort);
    }

    onNotify('Delivery charge estimate attached to your export inquiry form.');
    scrollToSection('export-inquiry-form');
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
      deliveryEstimateSummary: appliedEstimateSummary || undefined,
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
    `Hello ${BUSINESS_INFO.name} Export Desk, I am enquiring from abroad about international meat exports and delivery rates.`
  )}`;

  const submittedWaUrl = submittedBrief
    ? buildExportWhatsAppUrl(submittedBrief.payload, submittedBrief.referenceCode)
    : '';
  const submittedEmailUrl = submittedBrief
    ? buildExportEmailUrl(submittedBrief.payload, submittedBrief.referenceCode)
    : '';

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">
      {/* 1. Executive Charcoal & Crimson Hero */}
      <section className="relative overflow-hidden vb-dark-stage text-white py-7 sm:py-18 lg:py-20">
        <div className="absolute inset-0 overflow-hidden opacity-26" aria-hidden="true">
          <img
            src={SITE_IMAGES.building}
            alt=""
            className="w-full h-full object-cover object-[42%_38%] animate-ken-burns"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#111317]/96 via-[#111317]/84 to-[#111317]/48"
        />

        <BrandSwoosh
          variant="edge-right"
          className="hidden lg:block absolute -top-10 -right-10 w-64 h-auto opacity-75"
        />

        <div className="relative z-10 w-full site-container space-y-3.5 sm:space-y-5">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-sm sm:text-xs text-white/75"
          >
            <button
              type="button"
              onClick={() => onNavigate('store', 'top')}
              className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#FF6B81] font-semibold">
              International Exports &amp; Delivery Calculator
            </span>
          </nav>

          {/* Dual Status Badges */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <span
              data-testid="exports-coming-soon-badge"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C8102E] text-[11px] font-bold uppercase tracking-[0.2em] text-white shadow-sm"
            >
              <Globe2 className="w-3.5 h-3.5 text-white" aria-hidden="true" />
              <span>Export Division · Coming Soon</span>
            </span>

            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/16 border border-emerald-400/45 text-xs sm:text-[11px] font-semibold text-emerald-300">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>Early Inquiries Open</span>
            </span>
          </div>

          <div className="flex items-start sm:items-center gap-4 max-w-3xl">
            <BrandEmblem variant="badge" shimmer className="hidden sm:inline-flex" />
            <div>
              <h1 className="font-display text-[clamp(1.75rem,4.8vw,3.5rem)] font-bold text-white tracking-tight leading-[1.08]">
                Kenyan Beef, Offal, Goat &amp; Mutton, Poultry &amp; Fish for Global Markets
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base lg:text-lg text-white/85 max-w-2xl leading-relaxed">
            Victoria Butcheries Limited is preparing to launch dedicated international meat exports from Kenya. While full commercial export shipments are <strong className="text-[#FF8597]">coming soon</strong>, buyers abroad can estimate extra online &amp; export delivery charges below and register early trade specifications today.
          </p>

          <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-2.5 sm:gap-3.5">
            <button
              type="button"
              onClick={() => scrollToSection('export-delivery-calculator')}
              data-testid="exports-hero-calculator-btn"
              className="vb-btn-primary w-full sm:w-auto px-5 sm:px-7 py-3.5 min-h-[48px] text-sm cursor-pointer shadow-lg text-center"
            >
              <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Calculate Extra Delivery Charges</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('export-inquiry-form')}
              data-testid="exports-hero-enquire-btn"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 min-h-[48px] rounded-full bg-white text-[#111827] hover:bg-[#C8102E] hover:text-white border border-white hover:border-[#C8102E] text-sm font-bold transition-colors cursor-pointer sm:whitespace-nowrap shadow-sm"
            >
              <span>Submit Overseas Inquiry</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <a
              href={directExportWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-sm font-semibold text-white transition-colors sm:whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" aria-hidden="true" />
              <span>WhatsApp (+{BUSINESS_INFO.primaryWhatsApp})</span>
            </a>
          </div>
        </div>

        <div aria-hidden="true" className="absolute bottom-0 inset-x-0 vb-gold-hairline" />
      </section>

      {/* 2. Extra Online & Export Delivery Charges Notice + Automatic Calculator */}
      <section
        id="export-delivery-calculator"
        aria-labelledby="delivery-calculator-heading"
        className="scroll-mt-20 py-8 sm:py-16 lg:py-20 bg-[var(--bg-surface-muted)] border-b border-[var(--border-subtle)] transition-colors duration-200"
      >
        <div className="w-full site-container space-y-6 sm:space-y-8">
          {/* Mandatory Transparent Extra Delivery Charges Policy Notice */}
          <ScrollReveal>
            <div
              data-testid="online-delivery-extra-charges-notice"
              className="rounded-3xl bg-[var(--bg-surface)] border-l-4 border-l-[#C8102E] border border-[var(--border-subtle)] p-4 sm:p-6 shadow-[var(--card-shadow)] flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3 sm:gap-3.5">
                <span className="w-10 h-10 rounded-2xl bg-[#C8102E]/10 text-[#C8102E] dark:text-[#FF6B81] inline-flex items-center justify-center shrink-0 mt-0.5">
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8102E] dark:text-[#FF6B81]">
                      Important Delivery &amp; Freight Notice
                    </p>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C8102E] text-white text-[10px] font-bold uppercase tracking-wider">
                      Extra Charges Apply
                    </span>
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                    Extra Charges Apply for Online &amp; Export Deliveries
                  </h2>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-3xl">
                    All online orders and international export consignments carry <strong className="text-[var(--text-primary)]">additional delivery, insulated cold-chain packaging, documentation, and freight logistics charges</strong> confirmed alongside your formal consignment quotation. Use the automatic calculator below for an instant logistics estimate before submitting your inquiry.
                  </p>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2 text-sm sm:text-xs font-semibold text-[#C8102E] dark:text-[#FF6B81] bg-[#C8102E]/[0.06] dark:bg-[#C8102E]/20 px-4 py-2.5 rounded-2xl border border-[#C8102E]/25">
                <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Live Automatic Rate Estimator</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Section Title */}
          <ScrollReveal>
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-[2px] w-7 bg-[var(--brand-primary)]" aria-hidden="true" />
                <p className="vb-eyebrow">AUTOMATIC DELIVERY &amp; FREIGHT CALCULATOR</p>
              </div>
              <h3
                id="delivery-calculator-heading"
                className="mt-1.5 sm:mt-2 font-display text-[clamp(1.5rem,3.4vw,2.45rem)] font-bold text-[var(--text-primary)] tracking-tight"
              >
                Estimate Extra Online &amp; Export Delivery Charges
              </h3>
              <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Select your destination corridor, consignment weight in kilograms, temperature regime, and packaging format to calculate estimated extra delivery fees automatically.
              </p>
            </div>
          </ScrollReveal>

          {/* Calculator Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-stretch">
            {/* Left Interactive Calculator Controls */}
            <div className="lg:col-span-7 vb-card rounded-3xl p-4 sm:p-8 space-y-5 sm:space-y-6">
              {/* Step 1: Destination Zone / Online Corridor */}
              <div>
                <label
                  htmlFor="calc-zone-select"
                  className="block text-sm sm:text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] mb-2"
                >
                  1. Delivery Destination / Export Corridor
                </label>
                <select
                  id="calc-zone-select"
                  data-testid="calc-zone-select"
                  value={calcZoneId}
                  onChange={(e) => setCalcZoneId(e.target.value as ExportDeliveryZoneId)}
                  className="vb-input w-full min-h-[46px] px-3.5 py-2.5 text-sm font-semibold rounded-xl"
                >
                  {EXPORT_DELIVERY_ZONES.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.label} ({formatKes(zone.ratePerKgKes)}/kg)
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-sm sm:text-xs text-[var(--text-muted)] flex items-start gap-1.5 leading-snug">
                  <Plane className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {deliveryEstimate.zone.regionExamples} · {deliveryEstimate.zone.transitLabel}
                  </span>
                </p>
              </div>

              {/* Step 2: Consignment Weight Slider + Presets + Exact Input */}
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="calc-weight-input"
                    className="text-sm sm:text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]"
                  >
                    2. Consignment / Order Weight (kg)
                  </label>
                  {deliveryEstimate.volumeDiscountPercent > 0 ? (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-600/12 border border-emerald-600/30 text-xs sm:text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {deliveryEstimate.volumeDiscountPercent}% Volume Freight Discount Applied
                    </span>
                  ) : (
                    <span className="text-sm sm:text-[11px] text-[var(--text-muted)]">
                      250 kg+ unlocks 6%–18% freight discounts
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-8">
                    <input
                      type="range"
                      min={5}
                      max={5000}
                      step={5}
                      aria-label="Slide to adjust consignment weight in kilograms"
                      value={Math.min(5000, Math.max(5, Math.round(parsedCalcWeight)))}
                      onChange={(e) => setCalcWeightInput(e.target.value)}
                      className="w-full h-3 sm:h-2 rounded-lg appearance-none cursor-pointer bg-[#E5E7EB] dark:bg-white/15 accent-[#C8102E]"
                    />
                  </div>
                  <div className="sm:col-span-4 relative">
                    <input
                      id="calc-weight-input"
                      data-testid="calc-weight-input"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      max={25000}
                      step={1}
                      value={calcWeightInput}
                      onChange={(e) => setCalcWeightInput(e.target.value)}
                      className="vb-input w-full h-11 pl-3.5 pr-10 text-sm font-mono tabular-nums font-bold rounded-xl"
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-semibold text-[var(--text-muted)]">
                      kg
                    </span>
                  </div>
                </div>

                {/* Quick Weight Presets (44px+ scrollable row on phones) */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <span className="text-sm sm:text-[11px] font-medium text-[var(--text-muted)] mr-1 shrink-0">
                    Quick:
                  </span>
                  {WEIGHT_PRESETS_KG.map((preset) => {
                    const active = Math.round(parsedCalcWeight) === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCalcWeightInput(String(preset))}
                        className={`min-h-[44px] sm:min-h-0 px-3.5 sm:px-3 py-2 sm:py-1 rounded-full text-sm sm:text-xs font-mono tabular-nums font-semibold border transition-colors cursor-pointer shrink-0 ${active
                            ? 'bg-[#C8102E] text-white border-[#C8102E]'
                            : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[#C8102E]'
                          }`}
                      >
                        {preset.toLocaleString()} kg
                      </button>
                    );
                  })}
                </div>

                {deliveryEstimate.requestedWeightKg < deliveryEstimate.zone.minChargeableKg && (
                  <p className="text-sm sm:text-xs text-[#C8102E] dark:text-[#FF8597] flex items-start gap-1.5">
                    <Info className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Minimum chargeable consignment for {deliveryEstimate.zone.label} is{' '}
                      <strong>{deliveryEstimate.zone.minChargeableKg} kg</strong>.
                    </span>
                  </p>
                )}
              </div>

              {/* Step 3 & 4: Cold-Chain Regime & Insulated Packaging */}
              <div className="pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="calc-storage-select"
                    className="block text-sm sm:text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] mb-1.5"
                  >
                    3. Cold-Chain Regime
                  </label>
                  <select
                    id="calc-storage-select"
                    value={calcStorage}
                    onChange={(e) => setCalcStorage(e.target.value as ExportStorageState)}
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
                    htmlFor="calc-packaging-select"
                    className="block text-sm sm:text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] mb-1.5"
                  >
                    4. Insulated Packaging Format
                  </label>
                  <select
                    id="calc-packaging-select"
                    value={calcPackaging}
                    onChange={(e) => setCalcPackaging(e.target.value as ExportPackagingType)}
                    className="vb-input w-full min-h-[44px] px-3 py-2 text-sm rounded-xl"
                  >
                    {EXPORT_PACKAGING_TYPES.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Step 5: Online Dispatch & Door/Airport Refrigerated Transfer Toggle */}
              <div className="pt-4 border-t border-[var(--border-subtle)]">
                <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] hover:border-[#C8102E]/45 cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={calcIncludeOnlineDoor}
                    onChange={(e) => setCalcIncludeOnlineDoor(e.target.checked)}
                    className="mt-1 h-5 w-5 sm:h-4 sm:w-4 accent-[#C8102E] rounded cursor-pointer shrink-0"
                  />
                  <span className="text-sm sm:text-[13px] leading-snug">
                    <strong className="block text-[var(--text-primary)]">
                      Include Online Dispatch &amp; Refrigerated Transfer (+{formatKes(deliveryEstimate.zone.onlineDispatchDoorFeeKes)})
                    </strong>
                    <span className="text-[var(--text-secondary)]">
                      Covers dedicated cold-van transfer from our chilled cutting room to NBO Air Cargo Terminal or direct online doorstep dispatch.
                    </span>
                  </span>
                </label>
              </div>
            </div>

            {/* Right Live Automatic Breakdown Receipt Card */}
            <div
              data-testid="export-delivery-estimate-card"
              className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#C8102E]/35 bg-[var(--bg-surface)] shadow-[var(--card-shadow)] flex flex-col justify-between"
            >
              {/* Crimson & Charcoal Receipt Header */}
              <div className="bg-[#121316] text-white p-4 sm:p-6 border-b-4 border-[#C8102E]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF6B81]">
                    <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Live Extra Delivery Estimate</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-xs sm:text-[10.5px] font-mono text-white/90">
                    {formatKg(deliveryEstimate.chargeableWeightKg)} chargeable
                  </span>
                </div>

                <p className="mt-2 font-display text-xl font-bold text-white leading-snug">
                  {deliveryEstimate.zone.label}
                </p>
                <p className="mt-0.5 text-sm sm:text-xs text-white/75">
                  Extra online &amp; export delivery charges (excluding base meat cost)
                </p>
              </div>

              {/* Itemized Breakdown Lines */}
              <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-4 sm:space-y-5">
                <dl className="space-y-2.5 sm:space-y-3 text-sm sm:text-[13px]">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[var(--text-secondary)]">
                      Freight ({formatKg(deliveryEstimate.chargeableWeightKg)} ×{' '}
                      {formatKes(deliveryEstimate.zone.ratePerKgKes)}/kg)
                    </dt>
                    <dd className="font-mono tabular-nums font-semibold text-[var(--text-primary)] shrink-0">
                      {formatKes(deliveryEstimate.baseFreightKes)}
                    </dd>
                  </div>

                  {deliveryEstimate.volumeDiscountKes > 0 && (
                    <div className="flex items-baseline justify-between gap-3 text-emerald-700 dark:text-emerald-400">
                      <dt className="font-medium">
                        Volume Discount ({deliveryEstimate.volumeDiscountPercent}% off)
                      </dt>
                      <dd className="font-mono tabular-nums font-bold shrink-0">
                        -{formatKes(deliveryEstimate.volumeDiscountKes)}
                      </dd>
                    </div>
                  )}

                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[var(--text-secondary)]">
                      Cold-Chain Surcharge ({calcStorage.split(' ')[0]})
                    </dt>
                    <dd className="font-mono tabular-nums font-semibold text-[var(--text-primary)] shrink-0">
                      {deliveryEstimate.coldChainSurchargeKes > 0
                        ? formatKes(deliveryEstimate.coldChainSurchargeKes)
                        : 'Included'}
                    </dd>
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[var(--text-secondary)]">
                      Insulated Thermal Packaging
                    </dt>
                    <dd className="font-mono tabular-nums font-semibold text-[var(--text-primary)] shrink-0">
                      {formatKes(deliveryEstimate.packagingFeeKes)}
                    </dd>
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[var(--text-secondary)]">
                      Export Docs, Health Cert &amp; Handling
                    </dt>
                    <dd className="font-mono tabular-nums font-semibold text-[var(--text-primary)] shrink-0">
                      {formatKes(deliveryEstimate.documentationAndHandlingKes)}
                    </dd>
                  </div>

                  {deliveryEstimate.onlineDispatchFeeKes > 0 && (
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-[var(--text-secondary)]">
                        Online Booking &amp; Cold Transfer
                      </dt>
                      <dd className="font-mono tabular-nums font-semibold text-[var(--text-primary)] shrink-0">
                        {formatKes(deliveryEstimate.onlineDispatchFeeKes)}
                      </dd>
                    </div>
                  )}
                </dl>

                {/* Total Extra Delivery Charges Box */}
                <div className="pt-3.5 sm:pt-4 border-t-2 border-[#C8102E]/25 space-y-3.5 sm:space-y-4">
                  <div className="rounded-2xl bg-[#C8102E]/[0.06] dark:bg-[#C8102E]/20 border border-[#C8102E]/30 p-3.5 sm:p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                        Est. Extra Delivery Total
                      </span>
                      <span
                        data-testid="calc-total-kes"
                        className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#C8102E] dark:text-[#FF8597]"
                      >
                        {formatKes(deliveryEstimate.totalExtraChargesKes)}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between gap-2 text-sm sm:text-xs text-[var(--text-secondary)]">
                      <span>
                        Indicative USD (~{INDICATIVE_KES_PER_USD}):{' '}
                        <strong className="font-mono text-[var(--text-primary)]">
                          ~{formatUsd(deliveryEstimate.totalExtraChargesUsd)}
                        </strong>
                      </span>
                      <span className="font-mono text-xs sm:text-[11px] text-[var(--text-muted)]">
                        ~{formatKes(deliveryEstimate.effectivePerKgKes)}/kg
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleApplyEstimateToInquiry}
                    data-testid="apply-estimate-to-inquiry-btn"
                    className="vb-btn-primary w-full min-h-[48px] px-5 py-3 text-sm cursor-pointer text-center"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Attach Estimate to My Export Inquiry</span>
                  </button>

                  <p className="text-sm sm:text-[11px] text-[var(--text-muted)] leading-relaxed">
                    * Estimates cover extra online/export logistics, cold-chain packaging &amp; handling only. Formal consignment quotes and airline AWB schedules are provided directly upon enquiry.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Cold-Chain & Export Readiness Standards (Horizontal Swipe on Phones, 4 Columns on lg:+) */}
      <section className="py-8 sm:py-18 bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
        <div className="w-full site-container space-y-6 sm:space-y-10">
          <ScrollReveal>
            <div className="flex items-end justify-between gap-3">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2.5">
                  <span className="h-[2px] w-7 bg-[var(--brand-primary)]" aria-hidden="true" />
                  <p className="vb-eyebrow">EXPORT INFRASTRUCTURE &amp; STANDARDS</p>
                </div>
                <h2 className="mt-1.5 sm:mt-2 font-display text-[clamp(1.55rem,3.6vw,2.6rem)] font-bold text-[var(--text-primary)] tracking-tight">
                  Built for International Cold-Chain Trade
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  Our upcoming export program extends our temperature-controlled Kenyan butchery operations to regional and international buyers requiring consistent quality, carcass grading, and dependable dispatch.
                </p>
              </div>
              <span className="sm:hidden text-sm font-medium text-[var(--text-muted)] shrink-0">
                Swipe →
              </span>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-1 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-5 sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {READINESS_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="w-[78vw] max-w-[300px] sm:w-auto sm:max-w-none shrink-0 snap-center vb-card rounded-2xl p-4 sm:p-6 flex flex-col gap-3 hover:border-[var(--brand-primary)] transition-colors"
                  >
                    <span className="w-11 h-11 rounded-2xl bg-[#C8102E]/10 text-[#C8102E] dark:text-[#FF6B81] inline-flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 sm:mt-2 text-sm sm:text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. Target International Corridors (Horizontal Swipe on Mobile, 3 Columns on md:+) */}
      <section className="relative vb-dark-stage text-white">
        <div aria-hidden="true" className="vb-gold-hairline" />

        <div className="w-full site-container py-8 sm:py-18 space-y-6 sm:space-y-8">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF6B81]">
                  UPCOMING TRADE CORRIDORS
                </p>
                <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Regions We Are Preparing to Serve
                </h2>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/18 text-xs font-semibold text-white">
                  <Plane className="w-3.5 h-3.5 text-[#FF6B81]" aria-hidden="true" />
                  <span>Origin: Nairobi, Kenya (NBO)</span>
                </span>
                <span className="md:hidden text-sm font-medium text-white/75 shrink-0">
                  Swipe →
                </span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-1 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {EXPORT_CORRIDORS.map((corridor, idx) => (
                <div
                  key={corridor.region}
                  className="w-[82vw] max-w-[320px] md:w-auto md:max-w-none shrink-0 snap-center vb-dark-glass-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 hover:border-[#C8102E] transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF6B81]">
                        Corridor 0{idx + 1}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#C8102E] text-[10px] font-bold text-white">
                        Coming Soon
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">
                      {corridor.region}
                    </h3>
                    <p className="text-sm sm:text-xs font-semibold text-white/90">
                      {corridor.markets}
                    </p>
                    <p className="text-sm text-white/78 leading-relaxed pt-0.5">
                      {corridor.focus}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-white/12 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCalcZoneId(corridor.zoneId);
                        scrollToSection('export-delivery-calculator');
                      }}
                      className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1.5 text-sm sm:text-xs font-semibold text-[#FF8597] hover:text-white transition-colors cursor-pointer"
                    >
                      <Calculator className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                      <span>Estimate freight</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollToSection('export-inquiry-form')}
                      className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1 text-sm sm:text-xs font-semibold text-white hover:text-[#FF8597] transition-colors cursor-pointer"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>

        <div aria-hidden="true" className="vb-gold-hairline" />
      </section>

      {/* 5. International Buyer Inquiry Form (First on Mobile!) + Trade Desk Info */}
      <section
        id="export-inquiry-form"
        className="scroll-mt-20 py-8 sm:py-20 bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200"
      >
        <div className="w-full site-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Export Trade Desk Column — Second on Mobile (order-2), Sticky Left Column on Desktop (lg:order-1) */}
            <div className="order-2 lg:order-1 lg:col-span-4 lg:sticky lg:top-24 space-y-5">
              <div className="vb-card rounded-3xl p-5 sm:p-6 space-y-4 border border-[var(--brand-primary)]/30">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C8102E]/10 border border-[#C8102E]/30 text-[10px] font-bold uppercase tracking-[0.18em] text-[#C8102E] dark:text-[#FF6B81]">
                  <span>Launching Soon · Early Access</span>
                </span>

                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] leading-snug">
                  Enquire From Abroad
                </h2>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  Whether you are sourcing chilled goat carcasses for the Gulf, prime beef cuts for regional hospitality, or dressed chicken for wholesale distribution, submit your inquiry early so our export team can align specifications and freight ahead of launch.
                </p>

                <ul className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)] text-sm sm:text-xs text-[var(--text-primary)]">
                  <li className="flex items-start gap-2">
                    <FileCheck2 className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Priority partner allocation upon export launch</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FileCheck2 className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Custom carcass weight, halal &amp; packaging specification alignment</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <FileCheck2 className="w-4 h-4 text-[var(--brand-primary)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Transparent online &amp; export cold-chain freight breakdown</span>
                  </li>
                </ul>

                <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2 text-sm sm:text-xs">
                  <p className="font-bold uppercase tracking-wider text-xs sm:text-[10px] text-[var(--text-muted)]">
                    Direct International Export Desk
                  </p>
                  <div className="flex flex-col gap-1.5">
                    <a
                      href={`tel:+${BUSINESS_INFO.primaryWhatsApp}`}
                      className="min-h-[44px] sm:min-h-0 px-3 sm:px-0 rounded-xl sm:rounded-none bg-[var(--bg-surface-muted)] sm:bg-transparent font-mono tabular-nums text-[var(--text-primary)] flex items-center gap-2 hover:underline"
                    >
                      <Phone className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                      <span>+{BUSINESS_INFO.primaryWhatsApp}</span>
                    </a>
                    <a
                      href={`tel:+${BUSINESS_INFO.secondaryWhatsApp}`}
                      className="min-h-[44px] sm:min-h-0 px-3 sm:px-0 rounded-xl sm:rounded-none bg-[var(--bg-surface-muted)] sm:bg-transparent font-mono tabular-nums text-[var(--text-primary)] flex items-center gap-2 hover:underline"
                    >
                      <Phone className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                      <span>+{BUSINESS_INFO.secondaryWhatsApp}</span>
                    </a>
                    <a
                      href={`mailto:${BUSINESS_INFO.email}`}
                      className="min-h-[44px] sm:min-h-0 px-3 sm:px-0 rounded-xl sm:rounded-none bg-[var(--bg-surface-muted)] sm:bg-transparent text-[var(--text-primary)] flex items-center gap-2 hover:underline break-all"
                    >
                      <Mail className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--brand-primary)] shrink-0" aria-hidden="true" />
                      <span className="truncate sm:whitespace-normal">{BUSINESS_INFO.email}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* International Export Inquiry Form — First on Mobile (order-1), Right Column on Desktop (lg:order-2) */}
            <div className="order-1 lg:order-2 lg:col-span-8">
              {submittedBrief ? (
                <div
                  data-testid="export-inquiry-confirmation"
                  className="vb-card rounded-3xl p-4 sm:p-8 space-y-5 sm:space-y-6 border border-[var(--brand-primary)]/45"
                >
                  <div className="flex items-start gap-3 sm:gap-3.5">
                    <CheckCircle2
                      className="w-6 h-6 text-[#15803D] dark:text-[#86EFAC] shrink-0 mt-0.5"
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
                  <dl className="rounded-2xl vb-surface-muted p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm sm:text-xs">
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
                    {submittedBrief.payload.deliveryEstimateSummary && (
                      <div className="sm:col-span-2 pt-2 border-t border-[var(--border-subtle)]">
                        <dt className="text-[var(--text-muted)]">Attached Extra Delivery Estimate</dt>
                        <dd className="font-semibold text-[#C8102E] dark:text-[#FF8597] mt-0.5">
                          {submittedBrief.payload.deliveryEstimateSummary}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Dispatch Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={submittedWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`min-h-[48px] px-4 sm:px-5 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors text-center sm:whitespace-nowrap ${submittedBrief.payload.channel === 'whatsapp'
                          ? 'vb-btn-primary'
                          : 'vb-btn-outline'
                        }`}
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Send to Export Desk on WhatsApp</span>
                    </a>

                    <a
                      href={submittedEmailUrl}
                      className={`min-h-[48px] px-4 sm:px-5 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors text-center sm:whitespace-nowrap ${submittedBrief.payload.channel === 'email'
                          ? 'vb-btn-primary'
                          : 'vb-btn-outline'
                        }`}
                    >
                      <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Send Formal Export Email</span>
                    </a>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-sm sm:text-xs">
                    <button
                      type="button"
                      onClick={() => void handleCopyBrief()}
                      className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1.5 font-semibold text-[var(--brand-accent-ink)] hover:underline cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                      )}
                      <span>{copied ? 'Copied Brief' : 'Copy Inquiry Brief Text'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSubmittedBrief(null)}
                      className="min-h-[44px] sm:min-h-0 inline-flex items-center font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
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
                  className="vb-card rounded-3xl p-4 sm:p-8 space-y-5 sm:space-y-6"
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

                  <div className="border-b border-[var(--border-subtle)] pb-3.5 sm:pb-4">
                    <p className="vb-eyebrow">International Trade Registration</p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-1">
                      Overseas Meat Export Inquiry Form
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] mt-1">
                      Complete your destination and product details below—international phone numbers from all countries are supported. Note that extra cold-chain delivery and freight charges apply on online &amp; export orders.
                    </p>
                  </div>

                  {/* Attached Calculator Estimate Banner */}
                  {appliedEstimateSummary && (
                    <div className="rounded-2xl bg-[#C8102E]/[0.06] dark:bg-[#C8102E]/20 border border-[#C8102E]/35 p-3.5 flex items-start justify-between gap-3 text-sm sm:text-xs">
                      <div className="flex items-start gap-2.5">
                        <Calculator className="w-4 h-4 text-[#C8102E] dark:text-[#FF8597] shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <p className="font-bold text-[#C8102E] dark:text-[#FF8597]">
                            Calculated Delivery Estimate Attached
                          </p>
                          <p className="mt-0.5 text-[var(--text-primary)]">
                            {appliedEstimateSummary}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAppliedEstimateSummary('')}
                        className="min-h-[44px] sm:min-h-0 px-2 text-sm sm:text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] underline shrink-0 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  {/* Buyer & Contact Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div>
                      <label
                        htmlFor="export-company"
                        className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                        <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.companyName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="export-contact"
                        className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                        <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.contactName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="export-email"
                        className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                        <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="export-phone"
                        className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
                      >
                        International Phone / WhatsApp (with + Code)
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
                        <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.internationalPhone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Destination Country & Port / Airport (Horizontal Scroll Quick-Select Strip on Phones) */}
                  <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
                    <div>
                      <span className="block text-sm sm:text-[11px] font-semibold text-[var(--text-muted)] mb-1.5">
                        Quick-select country:
                      </span>
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {POPULAR_DESTINATIONS.map((country) => {
                          const active =
                            destinationCountry.trim().toLowerCase() === country.toLowerCase();
                          return (
                            <button
                              key={country}
                              type="button"
                              onClick={() => setDestinationCountry(country)}
                              className={`min-h-[44px] sm:min-h-0 px-3.5 sm:px-2.5 py-2 sm:py-1 rounded-full text-sm sm:text-[11px] font-medium border transition-colors cursor-pointer shrink-0 ${active
                                  ? 'bg-[#C8102E] text-white border-[#C8102E]'
                                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[#C8102E]'
                                }`}
                            >
                              {country}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                      <div>
                        <label
                          htmlFor="export-country"
                          className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                          <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                            {errors.destinationCountry}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="export-city-port"
                          className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                          <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                            {errors.destinationCityOrPort}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Multi-Select Across All 5 Website Categories */}
                  <fieldset className="pt-2 border-t border-[var(--border-subtle)]">
                    <legend className="text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-2">
                      Product Categories Required for Export (Select one or more)
                    </legend>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
                      {WEBSITE_CATEGORIES.map((cat) => {
                        const checked = categories.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleCategory(cat)}
                            aria-pressed={checked}
                            className={`min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer ${checked
                                ? 'bg-[#C8102E] text-white border-[#C8102E] shadow-xs'
                                : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[#C8102E]'
                              }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />}
                            <span className="truncate">{cat}</span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.categories && (
                      <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.categories}
                      </p>
                    )}
                  </fieldset>

                  {/* Cut Format, Temperature Regime, Volume & Frequency */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <div>
                      <label
                        htmlFor="export-packaging"
                        className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                        className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                        className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                        <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                          {errors.estimatedVolume}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="export-frequency"
                        className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                      className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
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
                      <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.specificationNotes}
                      </p>
                    )}
                  </div>

                  {/* Preferred Response Channel */}
                  <fieldset>
                    <legend className="text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-2">
                      Preferred Export Desk Response Channel
                    </legend>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setChannel('whatsapp')}
                        aria-pressed={channel === 'whatsapp'}
                        className={`min-h-[46px] px-2.5 sm:px-3 py-2.5 rounded-full border text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer text-center ${channel === 'whatsapp'
                            ? 'bg-[#C8102E] text-white border-[#C8102E]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[#C8102E]'
                          }`}
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          <span className="sm:hidden">WhatsApp</span>
                          <span className="hidden sm:inline">WhatsApp Export Desk</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setChannel('email')}
                        aria-pressed={channel === 'email'}
                        className={`min-h-[46px] px-2.5 sm:px-3 py-2.5 rounded-full border text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer text-center ${channel === 'email'
                            ? 'bg-[#C8102E] text-white border-[#C8102E]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[#C8102E]'
                          }`}
                      >
                        <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          <span className="sm:hidden">Email</span>
                          <span className="hidden sm:inline">Formal Email Quote</span>
                        </span>
                      </button>
                    </div>
                  </fieldset>

                  <button
                    type="submit"
                    data-testid="export-inquiry-submit"
                    className="vb-btn-primary w-full min-h-[50px] px-5 sm:px-6 py-3.5 text-sm cursor-pointer shadow-md text-center"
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
