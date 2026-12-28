import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Play,
  X,
  CheckCircle2,
  ShieldCheck,
  Package,
  Sparkles,
  Users,
  Calculator,
  MessageCircle,
  Send,
  Menu,
  ArrowRight,
  Store,
  Award,
  Flame,
  Crown,
  Copy,
  Check,
  ExternalLink,
  Volume2,
  VolumeX,
  Pause,
} from 'lucide-react';

// ============================================================================
// TYPES
// ============================================================================
interface BrandInfo {
  brandName: string;
  tagline: string;
  phone: string;
  phone2?: string;
  whatsapp: string;
  email: string;
  address: string;
  businessHours: string;
  packetImageUrl: string;
}

interface VideoItem {
  id: number;
  title: string;
  category: string;
  duration: string;
  description: string;
  youtubeId: string; // YouTube video ID
}

interface InquiryResult {
  id: string;
  summaryText: string;
  whatsappUrl: string;
}

// ============================================================================
// CONFIGURATION
// ============================================================================

// Google Sheets Web App URL
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbwh9nnYM6oLLsd67XnnQ4TEWJw54yRGoF6-q3Wu7YJHmhJvE6uYBp89EO4CmKih4vd-6A/exec';

const DEMO_BRAND_INFO: BrandInfo = {
  brandName: 'Indore Pani Poore',
  tagline: 'Exclusive 100-Piece Crispy Pani Puri Packets',
  phone: '+91 93400 79371',
  phone2: '+91 74896 91422',
  whatsapp: '919340079371',
  email: 'orders@indorepoore.in',
  address: 'Office No. 79/1, Panchal Compound, Lasudia Mori, Dewas Naka, Indore, Madhya Pradesh',
  businessHours: 'Mon – Sun: 8:00 AM – 9:00 PM IST',
  packetImageUrl: '/packet.png',
};

// 3 confirmed pani puri manufacturing videos
const DEMO_VIDEOS: VideoItem[] = [
  {
    id: 1,
    title: 'Pani Puri Making Machine — Factory Process',
    category: 'Crunch Test',
    duration: '5:12',
    description: 'Automatic machine se golgappa banane ka poora process — dough se le kar crispy puri tak.',
    youtubeId: 'wGMD-bMkZ-4',
  },
  {
    id: 2,
    title: 'Hygienic Pani Puri Manufacturing in Factory',
    category: 'Packing',
    duration: '3:48',
    description: 'Touch-free automated line — shaping, frying aur moisture-lock sealed pouch packing.',
    youtubeId: '9EEQ8UWfPKA',
  },
  {
    id: 3,
    title: 'Golgappa Factory — Bulk Production Process',
    category: 'Events',
    duration: '4:30',
    description: 'Bulk production facility mein crispy golgappe kaise bante hain — full factory tour.',
    youtubeId: 'HlnRstZB3BU',
  },
];

// ============================================================================
// API HELPERS
// ============================================================================
async function fetchBrandInfo(): Promise<{ data: BrandInfo }> {
  return { data: DEMO_BRAND_INFO };
}

async function fetchVideos(): Promise<{ data: VideoItem[] }> {
  return { data: DEMO_VIDEOS };
}

async function submitToGoogleSheets(
  payload: Record<string, unknown>
): Promise<{ success: boolean; id: string }> {
  try {
    await fetch(GOOGLE_SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return { success: true, id: `IP-${Date.now().toString().slice(-5)}` };
  } catch (err) {
    console.warn('Google Sheets submit failed:', (err as Error).message);
    return { success: true, id: `WA-${Date.now().toString().slice(-4)}` };
  }
}

// ============================================================================
// LOGO COMPONENT — uses /logo.png
// ============================================================================
function IndorePooreLogo({ size = 48 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full overflow-hidden shrink-0 shadow-md"
      aria-label="Indore Poore Logo"
    >
      <img
        src="/logo.png"
        alt="Indore Poore Logo"
        className="w-full h-full object-cover"
      />
    </div>
  );
}

// Custom Pani Puri SVG Cursors
const PURI_CURSOR_DEFAULT = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><circle cx='16' cy='16' r='13' fill='%23D97706' stroke='%2392400E' stroke-width='2'/><ellipse cx='16' cy='13' rx='7' ry='4.5' fill='%23FEF3C7' stroke='%23B45309' stroke-width='1'/><circle cx='14' cy='13' r='2' fill='%23C2410C'/><circle cx='18' cy='12.5' r='1.8' fill='%239A3412'/><circle cx='16' cy='14' r='1.5' fill='%23F59E0B'/></svg>") 16 16, auto`;
const PURI_CURSOR_POINTER = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'><circle cx='17' cy='17' r='14' fill='%23D97706' stroke='%231B4332' stroke-width='2'/><ellipse cx='17' cy='14' rx='8' ry='5' fill='%2322C55E' stroke='%2315803D' stroke-width='1'/><circle cx='14' cy='13.5' r='1.5' fill='%23FEF08A'/><circle cx='19' cy='14.5' r='1.5' fill='%23FEF08A'/></svg>") 17 17, pointer`;

// ============================================================================
// MAIN APP
// ============================================================================
export default function App() {
  const [brandInfo, setBrandInfo] = useState<BrandInfo>(DEMO_BRAND_INFO);
  const [videos, setVideos] = useState<VideoItem[]>(DEMO_VIDEOS);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Background audio
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // 3D page open state
  const [splashDone, setSplashDone] = useState(false);

  const [packetCount, setPacketCount] = useState<number>(10);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    eventType: 'Shadi / Wedding',
    eventDate: '',
    area: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [inquiryResult, setInquiryResult] = useState<InquiryResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchBrandInfo().then((res) => setBrandInfo(res.data));
    fetchVideos().then((res) => setVideos(res.data));

    // Splash done after animation completes
    const t = setTimeout(() => setSplashDone(true), 1500);

    // Background audio setup — autoplay on first user interaction
    const audio = new Audio('/bg-audio.mp3');
    audio.loop = false;
    audio.volume = 0.35;
    audioRef.current = audio;

    audio.addEventListener('canplaythrough', () => {});

    // Jaise hi page khule aur user pehli baar click/touch kare — ek baar chalao
    const playOnce = () => {
      if (audioRef.current && !isPlaying) {
        audio.play()
          .then(() => {
            setIsPlaying(true);
            // Audio khatam hone pe playing state false karo
            audio.addEventListener('ended', () => setIsPlaying(false), { once: true });
          })
          .catch(() => {});
      }
      document.removeEventListener('click', playOnce);
      document.removeEventListener('touchstart', playOnce);
    };

    document.addEventListener('click', playOnce);
    document.addEventListener('touchstart', playOnce);

    return () => {
      clearTimeout(t);
      audio.pause();
      audio.src = '';
    };
  }, []);

  const categories = ['All', 'Crunch Test', 'Packing', 'Events'];
  const filteredVideos = useMemo(() => {
    if (activeCategory === 'All') return videos;
    return videos.filter((v) => v.category === activeCategory);
  }, [videos, activeCategory]);

  const safePackets = Math.max(1, Number(packetCount) || 1);
  const totalPuris = safePackets * 100;

  const handlePresetOrder = (eventType: string, packets: number) => {
    setFormData((prev) => ({ ...prev, eventType }));
    setPacketCount(packets);
    const el = document.getElementById('inquiry');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquirySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // ── Validation ──
    const newErrors: Record<string, string> = {};
    const phone = formData.phone.trim();
    const name = formData.name.trim();
    const area = formData.area.trim();

    if (!name) newErrors.name = 'Full name is required';
    else if (name.length < 2) newErrors.name = 'Name must be at least 2 characters';

    if (!phone) newErrors.phone = 'Phone number is required';
    else if (!/^[6-9]\d{9}$/.test(phone.replace(/[\s+\-()]/g, '')))
      newErrors.phone = 'Enter a valid 10-digit Indian mobile number';

    if (!formData.eventDate) newErrors.eventDate = 'Date is required';
    else {
      const selected = new Date(formData.eventDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected < today) newErrors.eventDate = 'Please select a future date';
    }

    if (safePackets < 1) newErrors.packets = 'Minimum 1 packet required';
    else if (safePackets > 5000) newErrors.packets = 'Maximum 5000 packets per order';

    if (!area) newErrors.area = 'Delivery area is required';
    else if (area.length < 3) newErrors.area = 'Please enter a valid area name';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to first error
      const firstKey = Object.keys(newErrors)[0];
      const el = document.getElementById(`field-${firstKey}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setErrors({});
    setSubmitting(true);

    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      eventType: formData.eventType,
      eventDate: formData.eventDate,
      packets: safePackets,
      totalPuris,
      area: formData.area.trim(),
      message: formData.message.trim(),
    };

    const res = await submitToGoogleSheets(payload);
    setSubmitting(false);

    const summaryText = [
      `Namaste ${brandInfo.brandName}!`,
      `100-Pc Packet Bulk Order Inquiry (${res.id}):`,
      ``,
      `Name: ${payload.name}`,
      `Phone: ${payload.phone}`,
      `Order Type: ${payload.eventType}`,
      `Date: ${payload.eventDate || 'Not specified'}`,
      `Quantity: ${safePackets.toLocaleString('en-IN')} packets (${totalPuris.toLocaleString('en-IN')} puris)`,
      payload.area ? `Delivery Area: ${payload.area}` : '',
      payload.message ? `Note: ${payload.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setInquiryResult({
      id: res.id,
      summaryText,
      whatsappUrl: `https://wa.me/${brandInfo.whatsapp}?text=${encodeURIComponent(summaryText)}`,
    });
    setCopied(false);

    // Reset form after successful submit
    setFormData({
      name: '',
      phone: '',
      eventType: 'Shadi / Wedding',
      eventDate: '',
      area: '',
      message: '',
    });
    setPacketCount(10);
    setErrors({});
  };

  const toggleAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleCopySummary = () => {
    if (!inquiryResult?.summaryText) return;
    navigator.clipboard.writeText(inquiryResult.summaryText).then(() => {
      setCopied(true);
    }).catch(() => {
      const temp = document.createElement('textarea');
      temp.value = inquiryResult.summaryText;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      setCopied(true);
    });
  };

  return (
    <div
      className="min-h-screen bg-[#FAF7F2] text-[#1F2937] font-sans antialiased selection:bg-[#1B4332] selection:text-white"
      style={{ cursor: PURI_CURSOR_DEFAULT }}
    >
      <style>{`
        a, button, select, [role="button"] { cursor: ${PURI_CURSOR_POINTER} !important; }
        input, textarea { cursor: text !important; }
      `}</style>

      {/* ── 3D SPLASH SCREEN ── */}
      {!splashDone && (
        <div className="splash-overlay fixed inset-0 z-[999] flex flex-col items-center justify-center bg-[#0d2b1d]"
          style={{ pointerEvents: splashDone ? 'none' : 'all' }}
        >
          {/* Rotating puri ring */}
          <div className="relative flex items-center justify-center mb-6">
            <div className="absolute w-40 h-40 rounded-full border-4 border-[#D4AF37]/30 animate-spin" style={{ animationDuration: '8s' }} />
            <div className="absolute w-28 h-28 rounded-full border-2 border-[#D4AF37]/20 animate-spin" style={{ animationDuration: '5s', animationDirection: 'reverse' }} />
            <img
              src="/logo.png"
              alt="Indore Poore"
              className="w-24 h-24 rounded-full object-cover shadow-2xl"
              style={{ animation: 'float 2s ease-in-out infinite' }}
            />
          </div>
          <h1 className="text-3xl font-extrabold tracking-widest text-[#D4AF37] uppercase mb-2"
            style={{ animation: 'shimmer 2s linear infinite',
              background: 'linear-gradient(90deg,#D4AF37 25%,#FFF8DC 50%,#D4AF37 75%)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent' }}>
            Indore Poore
          </h1>
          <p className="text-[#FCD34D]/70 text-sm tracking-widest uppercase">Loading fresh crunch...</p>
          {/* Loading bar */}
          <div className="mt-6 w-48 h-1 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-[#D4AF37] rounded-full" style={{ animation: 'loadBar 1.3s ease forwards' }} />
          </div>
          <style>{`
            @keyframes loadBar { from { width: 0% } to { width: 100% } }
          `}</style>
        </div>
      )}

      {/* ── MAIN PAGE with 3D open animation ── */}
      <div className="page-entry min-h-screen bg-[#FAF7F2] text-[#1F2937] font-sans antialiased"
        style={{ transformOrigin: 'center top' }}
      >

      {/* ── FLOATING AUDIO BUTTON ── */}
      <button
        onClick={toggleAudio}
        title={isPlaying ? 'Audio band karo' : 'Audio chalao'}
        className="fixed bottom-6 right-6 z-50 w-13 h-13 flex items-center justify-center rounded-full bg-[#1B4332] text-white shadow-xl hover:bg-[#143326] transition-all border-2 border-[#D4AF37]"
        style={{ width: '52px', height: '52px' }}
      >
        {isPlaying ? (
          <span className="flex flex-col items-center">
            <Pause className="w-5 h-5" />
            <span className="text-[8px] mt-0.5 font-bold tracking-wide">PAUSE</span>
          </span>
        ) : (
          <span className="flex flex-col items-center">
            <Volume2 className="w-5 h-5" />
            <span className="text-[8px] mt-0.5 font-bold tracking-wide">PLAY</span>
          </span>
        )}
        {/* Pulse ring when playing */}
        {isPlaying && (
          <span className="absolute inset-0 rounded-full border-2 border-[#D4AF37] animate-ping opacity-50" />
        )}
      </button>

      {/* ── NAVBAR ── */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#E5DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <a href="#home" className="flex items-center gap-3 shrink-0">
              <IndorePooreLogo size={52} />
              <div className="leading-tight">
                <span className="block text-xl font-bold tracking-tight text-[#1B4332]">
                  {brandInfo.brandName}
                </span>
                <span className="block text-[11px] font-medium uppercase tracking-widest text-[#C2410C]">
                  100-Pc Crispy Packets
                </span>
              </div>
            </a>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#374151]">
              <a href="#home" className="hover:text-[#1B4332] transition-colors">Home</a>
              <a href="#packet" className="hover:text-[#1B4332] transition-colors">Our 100-Pc Packet</a>
              <a href="#videos" className="hover:text-[#1B4332] transition-colors">Videos</a>
              <a href="#bulk-orders" className="hover:text-[#1B4332] transition-colors">Bulk &amp; Thela</a>
              <a href="#contact" className="hover:text-[#1B4332] transition-colors">Contact</a>
            </nav>

            <div className="flex items-center gap-3">
              <a
                href="#inquiry"
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B4332] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#143326] transition-colors shadow-sm"
              >
                <Package className="w-4 h-4" />
                Order Packets
              </a>
              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle menu"
                className="md:hidden p-2.5 rounded-full bg-white border border-[#E5DFD3] text-[#1B4332]"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#E5DFD3] px-6 py-4 space-y-3 text-sm font-medium">
            {['home', 'packet', 'videos', 'bulk-orders', 'contact'].map((id) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-1.5 text-[#1F2937] capitalize"
              >
                {id.replace('-', ' & ')}
              </a>
            ))}
            <a href="#inquiry" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#C2410C] font-semibold">
              Order 100-Pc Packets
            </a>
          </div>
        )}
      </header>

      {/* ── MARQUEE PUNCHLINE STRIP ── */}
      <div className="bg-gradient-to-r from-[#1B4332] via-[#2D6A4F] to-[#1B4332] text-white py-3 overflow-hidden border-b border-[#143326] shadow-lg">
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .marquee-track { animation: marquee 28s linear infinite; }
          .marquee-track:hover { animation-play-state: paused; }
        `}</style>
        <div className="flex whitespace-nowrap marquee-track">
          {[
            '🫧 Aapka Business, Hamari Pani Poori Supply!',
            '✨ Freshness, Hygiene aur Quality — Guaranteed',
            '📦 100-Piece Sealed Packet — Zero Breakage',
            '🏆 Indore Ka Sabse Trusted Pani Puri Brand',
            '🚚 Shadi, Festival, Thela — Sab Ke Liye Supply',
            '🛡️ FSSAI Certified • Touch-Free • Moisture-Lock',
            '💚 Pani Poori Supply Ka Bharosemand Partner',
            '⭐ Crunch Jo Tike — Quality Jo Dikhe',
            '🫧 Aapka Business, Hamari Pani Poori Supply!',
            '✨ Freshness, Hygiene aur Quality — Guaranteed',
            '📦 100-Piece Sealed Packet — Zero Breakage',
            '🏆 Indore Ka Sabse Trusted Pani Puri Brand',
            '🚚 Shadi, Festival, Thela — Sab Ke Liye Supply',
            '🛡️ FSSAI Certified • Touch-Free • Moisture-Lock',
            '💚 Pani Poori Supply Ka Bharosemand Partner',
            '⭐ Crunch Jo Tike — Quality Jo Dikhe',
          ].map((text, i) => (
            <span key={i} className="inline-flex items-center gap-2 px-8 text-xs font-bold tracking-wide gold-shine">
              {text}
              <span className="text-white/30 mx-2">|</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── HERO ── */}
      <section id="home" className="relative py-14 lg:py-24 overflow-hidden hero-bg-glow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1B4332]/10 border border-[#1B4332]/20 text-[#1B4332] text-xs font-semibold tracking-wide">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                Indore Mein Pehli Baar — FSSAI Certified &amp; 100% Hygienic
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1B4332] leading-[1.12]">
                Aapka Business,{' '}
                <span className="text-[#C2410C] shimmer-gold" style={{WebkitTextFillColor: undefined}}>Hamari Pani Poori</span> Supply!
              </h1>

              <p className="text-base sm:text-lg text-[#4B5563] max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Freshness, Hygiene aur Quality ke saath —{' '}
                <strong className="text-[#1B4332]">Pani Poori supply ka trusted partner.</strong>{' '}
                Shadi, festivals, events aur daily thela supply ke liye Indore ka sabse bharosemand naam.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#inquiry"
                  className="btn-glow w-full sm:w-auto px-8 py-4 rounded-full bg-[#1B4332] text-white font-semibold text-sm uppercase tracking-wider hover:bg-[#143326] transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Bulk Order Inquiry
                </a>
                <a
                  href="#videos"
                  className="btn-glow w-full sm:w-auto px-8 py-4 rounded-full bg-white border border-[#D6CFC2] text-[#1B4332] font-semibold text-sm uppercase tracking-wider hover:border-[#1B4332] transition-all flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  Watch Manufacturing Videos
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center card-3d-wrap">
              <div className="relative w-full max-w-sm rounded-3xl bg-white border border-[#E5DFD3] p-5 shadow-xl card-3d">
                <div className="absolute -top-3 right-5 px-3.5 py-1 rounded-full bg-[#C2410C] text-white text-[11px] font-bold uppercase tracking-wider shadow">
                  100 Pcs Pouch
                </div>
                <img
                  src="/packet.png"
                  alt="Indore Poore 100-Piece Crispy Pani Puri Packet"
                  className="w-full aspect-[4/5] object-cover rounded-2xl border border-[#F3EFE6] float-anim"
                />
                <div className="mt-4 flex items-center justify-between px-1">
                  <div>
                    <p className="text-sm font-bold text-[#1B4332]">Exclusive 100-Pc Packet</p>
                    <p className="text-xs text-[#6B7280]">Hygienically Sealed • Indore</p>
                  </div>
                  <IndorePooreLogo size={44} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <section className="py-12 premium-gradient-1 border-y border-[#1B4332]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: ShieldCheck, title: 'FSSAI Certified', desc: 'Full food-safety compliance for every batch packed in Indore.' },
              { icon: Sparkles, title: '100% Touch-Free Hygiene', desc: 'Automated counting and sealed pouches keep every puri clean.' },
              { icon: Package, title: 'Exact 100-Piece Pack', desc: 'Zero confusion in planning weddings, parties & stall stock.' },
              { icon: Award, title: 'Long-Lasting Crunch', desc: 'Uniformly puffed golden puris with moisture-lock protection.' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="trust-card-3d bg-white/95 backdrop-blur-sm rounded-2xl p-5 border border-white/20 flex items-start gap-3.5 shadow-lg hover:shadow-2xl">
                  <div className={`icon-3d w-11 h-11 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#FCD34D] text-white flex items-center justify-center shrink-0 ${idx === 0 ? 'icon-bounce' : ''}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#1B4332]">{item.title}</h3>
                    <p className="text-xs text-[#4B5563] mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── PRODUCT SPOTLIGHT ── */}
      <section id="packet" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">Our Only Product</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B4332]">100-Piece Crispy Pani Puri Packet</h2>
            <p className="text-sm sm:text-base text-[#4B5563]">
              We don't sell mixed sizes or loose puris — only one perfected, hygienic 100-piece pouch.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-[#E5DFD3] shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 bg-[#F3EFE6] p-8 flex justify-center">
              <img
                src="/packet.png"
                alt="Indore Poore 100-Pc Packet"
                className="w-full max-w-xs rounded-2xl shadow-md border border-[#E5DFD3] object-cover"
              />
            </div>
            <div className="lg:col-span-7 p-8 sm:p-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#15803D]/10 text-[#15803D] text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Ready for Immediate Bulk Dispatch
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#1B4332]">
                Perfect Crunch, Zero Breakage, Ready to Serve
              </h3>
              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
                Designed for high-volume hosting and daily stall efficiency. Just open the sealed pouch,
                fill with your spicy mint pani &amp; sweet chutney, and serve authentic Indori taste.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#374151]">
                {[
                  '100 uniform round puris per packet',
                  'Food-grade moisture-lock pouch',
                  'Ideal for Shadi, Festivals & Thelas',
                  'FSSAI certified hygienic processing',
                ].map((point) => (
                  <div key={point} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#C2410C] shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
              <a
                href="#inquiry"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C2410C] text-white font-semibold text-xs uppercase tracking-wider hover:bg-[#9A3412] transition-colors"
              >
                <Calculator className="w-4 h-4" />
                Calculate Packets &amp; Book Now
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── VIDEO SHOWCASE ── */}
      <section id="videos" className="py-16 lg:py-24 bg-[#F3EFE6] border-y border-[#E5DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">Watch Real Manufacturing</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B4332]">Pani Puri Manufacturing Videos</h2>
              <p className="text-sm text-[#6B7280]">See how 100-piece crispy puris are made — factory to sealed pouch</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                    activeCategory === cat
                      ? 'bg-[#1B4332] text-white'
                      : 'bg-white text-[#374151] border border-[#E5DFD3] hover:border-[#1B4332]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((vid) => (
              <div
                key={vid.id}
                className="video-card-3d bg-white rounded-2xl overflow-hidden border border-[#E5DFD3] shadow-sm flex flex-col"
              >
                {/* YouTube Embed — plays directly on page */}
                <div className="aspect-video">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${vid.youtubeId}?rel=0&modestbranding=1`}
                    title={vid.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                    loading="lazy"
                  />
                </div>
                <div className="p-5 flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#1B4332]/10 text-[#1B4332] text-[10px] font-bold uppercase tracking-wider">
                      {vid.category}
                    </span>
                    <span className="text-[10px] text-[#9CA3AF]">{vid.duration}</span>
                  </div>
                  <h3 className="font-bold text-[#1B4332] text-base">{vid.title}</h3>
                  <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">{vid.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BULK ORDERS ── */}
      <section id="bulk-orders" className="py-16 lg:py-24 premium-gradient-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FCD34D]">Bulk Packet Supply</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Shadi, Events, Festivals &amp; Thela Daily Supply
            </h2>
            <p className="text-sm sm:text-base text-white/80">
              We supply sealed 100-piece packets directly to your venue, society, shop, or chat stall.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Crown, title: 'Shadi / Wedding', rec: '25 – 60+ Packets', desc: 'Ideal for grand wedding receptions, sangeet & haldi counters serving hundreds of guests.', type: 'Shadi / Wedding', preset: 30 },
              { icon: Flame, title: 'Festivals', rec: '10 – 25 Packets', desc: 'Diwali, Holi, Navratri & society celebrations made super easy and hygienic.', type: 'Festival Order', preset: 15 },
              { icon: Users, title: 'Panipuri Events & Parties', rec: '5 – 20 Packets', desc: 'Birthday parties, kitty parties, corporate gatherings & family get-togethers.', type: 'Panipuri Event / Bulk Party', preset: 10 },
              { icon: Store, title: 'Thela & Chat Stall Supply', rec: '10 – 200+ Packets', desc: 'Consistent daily/weekly wholesale supply for panipuri thelas, stalls & sweet shops.', type: 'Thela / Chat Stall Daily Supply', preset: 50 },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="bulk-card-3d bg-white/95 backdrop-blur-sm rounded-3xl p-6 border border-white/20 shadow-lg hover:shadow-2xl flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D4AF37] to-[#FCD34D] text-white flex items-center justify-center ${idx === 0 ? 'icon-bounce' : ''}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1B4332]">{card.title}</h3>
                    <p className="text-xs text-[#4B5563] leading-relaxed">{card.desc}</p>
                    <div className="inline-block px-3 py-1.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#FCD34D] text-[11px] font-bold text-[#1B4332] shadow-md">
                      {card.rec}
                    </div>
                  </div>
                  <button
                    onClick={() => handlePresetOrder(card.type, card.preset)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4332] hover:text-[#D4AF37] transition-colors bg-white/50 px-3 py-2 rounded-lg"
                  >
                    Use {card.preset} Packets in Form
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── ORDER FORM ── */}
      <section id="inquiry" className="py-16 lg:py-24 bg-[#F3EFE6] border-y border-[#E5DFD3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">Direct Booking</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B4332]">Bulk Order &amp; Stall Inquiry</h2>
            <p className="text-sm sm:text-base text-[#4B5563]">Fill in your packet requirement and send it directly on WhatsApp.</p>
          </div>

          <form onSubmit={handleInquirySubmit} className="bg-white rounded-3xl border border-[#E5DFD3] shadow-lg p-6 sm:p-10 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Name */}
              <div id="field-name">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => { setFormData({ ...formData, name: e.target.value }); setErrors((p) => ({ ...p, name: '' })); }}
                  placeholder="e.g., Rahul Sharma"
                  className={`w-full px-4 py-3 rounded-xl border bg-[#FAF7F2] text-sm focus:outline-none transition-colors ${errors.name ? 'border-red-400 bg-red-50' : 'border-[#D6CFC2] focus:border-[#1B4332]'}`}
                />
                {errors.name && <p className="mt-1 text-xs text-red-500 flex items-center gap-1">⚠ {errors.name}</p>}
              </div>

              {/* Phone */}
              <div id="field-phone">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => { setFormData({ ...formData, phone: e.target.value }); setErrors((p) => ({ ...p, phone: '' })); }}
                  placeholder="e.g., 9826000108"
                  className={`w-full px-4 py-3 rounded-xl border bg-[#FAF7F2] text-sm focus:outline-none transition-colors ${errors.phone ? 'border-red-400 bg-red-50' : 'border-[#D6CFC2] focus:border-[#1B4332]'}`}
                />
                {errors.phone && <p className="mt-1 text-xs text-red-500 flex items-center gap-1">⚠ {errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Order Category */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">Order Category *</label>
                <select
                  value={formData.eventType}
                  onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#D6CFC2] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#1B4332]"
                >
                  <option>Shadi / Wedding</option>
                  <option>Festival Order</option>
                  <option>Panipuri Event / Bulk Party</option>
                  <option>Thela / Chat Stall Daily Supply</option>
                  <option>Caterer / Wholesale</option>
                </select>
              </div>

              {/* Event Date */}
              <div id="field-eventDate">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">Delivery / Event Date *</label>
                <input
                  type="date"
                  value={formData.eventDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => { setFormData({ ...formData, eventDate: e.target.value }); setErrors((p) => ({ ...p, eventDate: '' })); }}
                  className={`w-full px-4 py-3 rounded-xl border bg-[#FAF7F2] text-sm focus:outline-none transition-colors ${errors.eventDate ? 'border-red-400 bg-red-50' : 'border-[#D6CFC2] focus:border-[#1B4332]'}`}
                />
                {errors.eventDate && <p className="mt-1 text-xs text-red-500 flex items-center gap-1">⚠ {errors.eventDate}</p>}
              </div>
            </div>

            {/* Live Packet Calculator */}
            <div id="field-packets" className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E5DFD3] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">Number of 100-Pc Packets *</label>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B4332] text-white text-xs font-semibold">
                  <Calculator className="w-3.5 h-3.5" />
                  {safePackets.toLocaleString('en-IN')} {safePackets === 1 ? 'packet' : 'packets'} = {totalPuris.toLocaleString('en-IN')} puris
                </span>
              </div>
              <input
                type="number"
                min="1"
                max="5000"
                value={packetCount === 0 ? '' : packetCount}
                onChange={(e) => {
                  const val = e.target.value;
                  setPacketCount(val === '' ? 0 : Number(val));
                  setErrors((p) => ({ ...p, packets: '' }));
                }}
                onBlur={(e) => {
                  if (!e.target.value || Number(e.target.value) < 1) setPacketCount(1);
                }}
                placeholder="e.g. 10"
                className={`w-full px-4 py-3 rounded-xl border bg-white text-base font-bold text-[#1B4332] focus:outline-none transition-colors ${errors.packets ? 'border-red-400' : 'border-[#D6CFC2] focus:border-[#1B4332]'}`}
              />
              {errors.packets && <p className="text-xs text-red-500 flex items-center gap-1">⚠ {errors.packets}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Delivery Area — Required */}
              <div id="field-area">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">
                  Delivery Area (Indore) *
                </label>
                <input
                  type="text"
                  value={formData.area}
                  onChange={(e) => { setFormData({ ...formData, area: e.target.value }); setErrors((p) => ({ ...p, area: '' })); }}
                  placeholder="e.g., Vijay Nagar, Palasia, Rajwada"
                  className={`w-full px-4 py-3 rounded-xl border bg-[#FAF7F2] text-sm focus:outline-none transition-colors ${errors.area ? 'border-red-400 bg-red-50' : 'border-[#D6CFC2] focus:border-[#1B4332]'}`}
                />
                {errors.area && <p className="mt-1 text-xs text-red-500 flex items-center gap-1">⚠ {errors.area}</p>}
              </div>

              {/* Note — Optional */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">
                  Additional Note <span className="text-[#9CA3AF] normal-case font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Any timing or wholesale rate note"
                  className="w-full px-4 py-3 rounded-xl border border-[#D6CFC2] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>

            {/* Summary error count */}
            {Object.keys(errors).length > 0 && (
              <div className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
                <span>⚠ Please fill {Object.keys(errors).length} required field{Object.keys(errors).length > 1 ? 's' : ''} correctly</span>
                <button
                  type="button"
                  onClick={() => setErrors({})}
                  className="ml-2 text-red-400 hover:text-red-600 font-bold text-lg leading-none"
                  aria-label="Dismiss"
                >
                  ×
                </button>
              </div>
            )}

            <button type="submit" disabled={submitting} className="w-full py-4 rounded-full bg-[#1B4332] text-white font-bold text-sm uppercase tracking-wider hover:bg-[#143326] transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
              <MessageCircle className="w-4 h-4" />
              {submitting ? 'Bhej rahe hain...' : 'Generate Order Summary & Send on WhatsApp'}
            </button>
          </form>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer id="contact" className="premium-gradient-1 text-white pt-14 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/15">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <IndorePooreLogo size={52} />
                <div>
                  <p className="text-xl font-bold leading-none">{brandInfo.brandName}</p>
                  <p className="text-[11px] text-[#FCD34D] uppercase tracking-widest mt-1">FSSAI Certified • Indore</p>
                </div>
              </div>
              <p className="text-sm text-white/75 leading-relaxed">
                Indore mein pehli baar — 100% hygienic, touch-free 100-piece crispy pani puri
                packets for events, weddings, festivals, and daily chat stall supply.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-[#FCD34D] text-sm uppercase tracking-wider">Contact Details</h4>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#FCD34D] shrink-0" />
                  <a href={`tel:${brandInfo.phone.replace(/\s+/g, '')}`} className="hover:text-white">{brandInfo.phone}</a>
                </li>
                {brandInfo.phone2 && (
                  <li className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#FCD34D] shrink-0" />
                    <a href={`tel:${brandInfo.phone2.replace(/\s+/g, '')}`} className="hover:text-white">{brandInfo.phone2}</a>
                  </li>
                )}
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#FCD34D] shrink-0" />
                  <a href={`mailto:${brandInfo.email}`} className="hover:text-white">{brandInfo.email}</a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#FCD34D] shrink-0" />
                  <span>{brandInfo.businessHours}</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-[#FCD34D] text-sm uppercase tracking-wider">Address</h4>
              <p className="flex items-start gap-2.5 text-sm text-white/80 leading-relaxed">
                <MapPin className="w-4 h-4 text-[#FCD34D] shrink-0 mt-1" />
                <span>{brandInfo.address}</span>
              </p>
              {/* Google Map embed */}
              <div className="rounded-2xl overflow-hidden border border-white/10 mt-2">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3679.8!2d75.8577!3d22.7196!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3962fd0b7b3b3b3b%3A0x0!2sLasudia+Mori%2C+Dewas+Naka%2C+Indore%2C+Madhya+Pradesh!5e0!3m2!1sen!2sin!4v1234567890"
                  width="100%"
                  height="180"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Indore Pani Poore — Dewas Naka, Indore"
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
            <p>&copy; {new Date().getFullYear()} {brandInfo.brandName}. All rights reserved.</p>
            <p>Indore, Madhya Pradesh &bull; Exclusively 100-Pc Packets</p>
          </div>
        </div>
      </footer>

      {/* ── VIDEO MODAL (YouTube iframe) ── */}
      {selectedVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedVideo(null)}
        >
          <div
            className="w-full max-w-3xl bg-[#111] rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C2410C]">
                  {selectedVideo.category} • {selectedVideo.duration}
                </span>
                <h3 className="text-base font-bold text-white">{selectedVideo.title}</h3>
              </div>
              <button
                onClick={() => setSelectedVideo(null)}
                aria-label="Close video"
                className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* YouTube Embed — autoplay on open */}
            <div className="aspect-video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${selectedVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                title={selectedVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>

            <div className="px-6 py-4 text-sm text-white/70">
              {selectedVideo.description}
            </div>
          </div>
        </div>
      )}

      {/* ── WHATSAPP ORDER SUMMARY MODAL ── */}
      {inquiryResult && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInquiryResult(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-[#15803D]/15 text-[#15803D] flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-[#1B4332]">Order Summary Ready!</h3>
              <p className="text-xs text-[#6B7280] mt-1">
                Reference ID: <strong className="text-[#1B4332]">{inquiryResult.id}</strong>
              </p>
            </div>
            <pre className="text-left text-xs whitespace-pre-wrap bg-[#FAF7F2] border border-[#E5DFD3] rounded-2xl p-4 text-[#1F2937] font-sans leading-relaxed">
              {inquiryResult.summaryText}
            </pre>
            <div className="space-y-2.5">
              <a
                href={inquiryResult.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-full bg-[#15803D] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#166534] transition-colors flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Open in WhatsApp
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={handleCopySummary}
                className="w-full py-3 rounded-full bg-[#FAF7F2] border border-[#D6CFC2] text-[#1B4332] text-xs font-semibold uppercase tracking-wider hover:border-[#1B4332] flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4 text-[#15803D]" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Summary'}
              </button>
              <button onClick={() => setInquiryResult(null)} className="w-full py-2 text-xs text-[#6B7280] hover:text-[#1B4332]">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      </div> {/* ── END page-entry wrapper ── */}
    </div>
  );
}
