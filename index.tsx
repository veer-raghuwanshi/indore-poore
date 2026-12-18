import React, { useState, useEffect, useMemo } from 'react';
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
  Truck,
  Flame,
  Crown,
  Film,
  Info,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';

// ============================================================================
// 1. STRAPI CMS CONFIGURATION & API LAYER
// ============================================================================
// Update this URL to your deployed Strapi backend (e.g., https://cms.indorepoore.in)
const STRAPI_URL = 'https://your-strapi-instance.com';
const USE_DEMO_FALLBACK = true; // Set to false once your Strapi API is live

// Fallback demo data matching the exact Strapi v4/v5 response structure
const DEMO_BRAND_INFO = {
  brandName: 'Indore Poore',
  tagline: 'Exclusive 100-Piece Crispy Pani Puri Packets',
  phone: '+91 98260 00108',
  whatsapp: '919826000108', // Digits only for wa.me links
  email: 'orders@indorepoore.in',
  address: 'Plot 42, Scheme No. 78, Vijay Nagar, Indore, Madhya Pradesh 452010',
  businessHours: 'Mon – Sun: 8:00 AM – 9:00 PM IST',
  packetImageUrl: 'Gemini_Generated_Image_28e78544660dfc6b.png',
};

const DEMO_VIDEOS = [
  {
    id: 1,
    title: 'Factory Crunch Test — Golden Crispness',
    category: 'Crunch Test',
    duration: '00:42',
    description: 'Listen to the ultra-crisp snap of our hygienically fried 100-piece golden puris.',
    thumbnail: 'Gemini_Generated_Image_28e78544660dfc6b.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  },
  {
    id: 2,
    title: 'Touch-Free 100-Pc Packet Sealing',
    category: 'Packing',
    duration: '00:55',
    description: 'Inside our Indore facility: automated counting and moisture-lock sealing for every pouch.',
    thumbnail: 'Gemini_Generated_Image_28e78544660dfc6b.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  },
  {
    id: 3,
    title: 'Shadi & Festival Carton Dispatch',
    category: 'Events',
    duration: '00:48',
    description: 'Preparing bulk cartons of sealed 100-pc packets for weddings and Diwali celebrations.',
    thumbnail: 'Gemini_Generated_Image_28e78544660dfc6b.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  },
  {
    id: 4,
    title: 'Uniform Puff Quality Check',
    category: 'Crunch Test',
    duration: '00:36',
    description: 'Every batch is inspected for uniform round shape, zero breakage, and rich golden colour.',
    thumbnail: 'Gemini_Generated_Image_28e78544660dfc6b.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  },
  {
    id: 5,
    title: 'Moisture-Lock Packaging Process',
    category: 'Packing',
    duration: '01:02',
    description: 'Food-grade pouches engineered to preserve fresh crunch for weeks across all seasons.',
    thumbnail: 'Gemini_Generated_Image_28e78544660dfc6b.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
  },
  {
    id: 6,
    title: 'Caterer & Wholesale Supply Highlights',
    category: 'Events',
    duration: '00:50',
    description: 'See how leading Indore caterers and sweet shops rely on Indore Poore 100-pc packets.',
    thumbnail: 'Gemini_Generated_Image_28e78544660dfc6b.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  },
];

/**
 * Fetches Brand Info from Strapi: GET /api/brand-info
 */
async function fetchBrandInfo() {
  if (USE_DEMO_FALLBACK && STRAPI_URL.includes('your-strapi-instance')) {
    return { data: DEMO_BRAND_INFO, isLive: false };
  }
  try {
    const res = await fetch(`${STRAPI_URL}/api/brand-info?populate=*`);
    if (!res.ok) throw new Error('Strapi brand-info request failed');
    const json = await res.json();
    const attrs = json?.data?.attributes || json?.data || {};
    return {
      data: {
        ...DEMO_BRAND_INFO,
        ...attrs,
      },
      isLive: true,
    };
  } catch (err) {
    console.warn('Using fallback demo brand info:', err.message);
    return { data: DEMO_BRAND_INFO, isLive: false };
  }
}

/**
 * Fetches Video Showcase items from Strapi: GET /api/videos
 */
async function fetchVideos() {
  if (USE_DEMO_FALLBACK && STRAPI_URL.includes('your-strapi-instance')) {
    return { data: DEMO_VIDEOS, isLive: false };
  }
  try {
    const res = await fetch(`${STRAPI_URL}/api/videos?populate=*`);
    if (!res.ok) throw new Error('Strapi videos request failed');
    const json = await res.json();
    const items = (json?.data || []).map((item) => {
      const attrs = item.attributes || item;
      return {
        id: item.id,
        title: attrs.title,
        category: attrs.category || 'Crunch Test',
        duration: attrs.duration || '00:45',
        description: attrs.description || '',
        thumbnail: attrs.thumbnail?.data?.attributes?.url
          ? `${STRAPI_URL}${attrs.thumbnail.data.attributes.url}`
          : attrs.thumbnail || 'Gemini_Generated_Image_28e78544660dfc6b.png',
        videoUrl: attrs.videoUrl || '',
      };
    });
    return { data: items.length ? items : DEMO_VIDEOS, isLive: true };
  } catch (err) {
    console.warn('Using fallback demo videos:', err.message);
    return { data: DEMO_VIDEOS, isLive: false };
  }
}

/**
 * Submits Bulk Order Inquiry to Strapi: POST /api/inquiries
 */
async function submitInquiryToStrapi(payload) {
  if (USE_DEMO_FALLBACK && STRAPI_URL.includes('your-strapi-instance')) {
    await new Promise((resolve) => setTimeout(resolve, 650));
    return { success: true, simulated: true, id: `DEMO-${Date.now().toString().slice(-5)}` };
  }
  try {
    const res = await fetch(`${STRAPI_URL}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: payload }),
    });
    if (!res.ok) throw new Error('Failed to submit inquiry to Strapi');
    const json = await res.json();
    return { success: true, simulated: false, id: json?.data?.id || 'SENT' };
  } catch (err) {
    console.warn('Strapi POST failed, falling back to WhatsApp summary:', err.message);
    return { success: true, simulated: true, id: `WA-${Date.now().toString().slice(-4)}` };
  }
}

// ============================================================================
// 2. CUSTOM CIRCULAR RAJWADA PALACE LOGO (MATCHING PACKET IMAGE)
// ============================================================================
function IndorePooreLogo({ size = 48, showSubtext = false }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-sm shrink-0 bg-[#111111]"
      aria-label="Indore Poore Rajwada Logo"
    >
      <img
        src="Gemini_Generated_Image_28e78544660dfc6b.png"
        alt="Indore Poore Logo"
        className="w-full h-full object-cover scale-[1.85]"
      />
      {showSubtext && (
        <span className="absolute bottom-1 inset-x-0 text-center text-[8px] font-bold tracking-widest text-[#FCD34D] bg-black/60 py-0.5 uppercase">
          100 Pcs • Indore
        </span>
      )}
    </div>
  );
}

// Custom Pani Puri SVG Cursor Data URIs
const PURI_CURSOR_DEFAULT = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><circle cx='16' cy='16' r='13' fill='%23D97706' stroke='%2392400E' stroke-width='2'/><ellipse cx='16' cy='13' rx='7' ry='4.5' fill='%23FEF3C7' stroke='%23B45309' stroke-width='1'/><circle cx='14' cy='13' r='2' fill='%23C2410C'/><circle cx='18' cy='12.5' r='1.8' fill='%239A3412'/><circle cx='16' cy='14' r='1.5' fill='%23F59E0B'/></svg>") 16 16, auto`;
const PURI_CURSOR_POINTER = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='34' height='34' viewBox='0 0 34 34'><circle cx='17' cy='17' r='14' fill='%23D97706' stroke='%231B4332' stroke-width='2'/><ellipse cx='17' cy='14' rx='8' ry='5' fill='%2322C55E' stroke='%2315803D' stroke-width='1'/><circle cx='14' cy='13.5' r='1.5' fill='%23FEF08A'/><circle cx='19' cy='14.5' r='1.5' fill='%23FEF08A'/></svg>") 17 17, pointer`;

// ============================================================================
// 3. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [brandInfo, setBrandInfo] = useState(DEMO_BRAND_INFO);
  const [videos, setVideos] = useState(DEMO_VIDEOS);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Order Calculator & Inquiry Form State
  const [packetCount, setPacketCount] = useState(10);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    eventType: 'Shadi / Wedding',
    eventDate: '',
    area: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [inquiryResult, setInquiryResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Load Strapi data & set SEO meta tags on mount
  useEffect(() => {
    fetchBrandInfo().then((res) => setBrandInfo(res.data));
    fetchVideos().then((res) => setVideos(res.data));

    // SEO Title & Meta Description
    document.title = 'Indore Poore — FSSAI Certified 100-Pc Hygienic Pani Puri Packets in Indore';

    const setMeta = (name, content, attr = 'name') => {
      let el = document.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta(
      'description',
      'Indore mein pehli baar FSSAI Certified & 100% Hygienic 100-Piece Crispy Pani Puri Packets. Bulk supply for Shadi, Festivals, Events, Caterers & Thela/Chat Stalls in Indore.'
    );
    setMeta(
      'keywords',
      'Indore Poore, Pani Puri packets Indore, 100 pc pani puri, FSSAI certified pani puri, hygienic golgappa Indore, bulk pani puri shadi'
    );
    setMeta('og:title', 'Indore Poore — Exclusive 100-Pc Hygienic Pani Puri Packets', 'property');
    setMeta(
      'og:description',
      'Order 100-piece crispy, touch-free packed pani puri packets for weddings, festivals, events, and chat stalls in Indore.',
      'property'
    );

    // LocalBusiness JSON-LD for SEO
    const ldJsonId = 'indore-poore-ld-json';
    if (!document.getElementById(ldJsonId)) {
      const script = document.createElement('script');
      script.id = ldJsonId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: 'Indore Poore',
        description:
          'Indore mein pehli baar FSSAI Certified & 100% Hygienic 100-Piece Crispy Pani Puri Packets.',
        telephone: DEMO_BRAND_INFO.phone,
        email: DEMO_BRAND_INFO.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Plot 42, Scheme No. 78, Vijay Nagar',
          addressLocality: 'Indore',
          addressRegion: 'MP',
          postalCode: '452010',
          addressCountry: 'IN',
        },
        areaServed: 'Indore, Madhya Pradesh',
      });
      document.head.appendChild(script);
    }
  }, []);

  const categories = ['All', 'Crunch Test', 'Packing', 'Events'];
  const filteredVideos = useMemo(() => {
    if (activeCategory === 'All') return videos;
    return videos.filter((v) => v.category === activeCategory);
  }, [videos, activeCategory]);

  const safePackets = Math.max(1, Number(packetCount) || 1);
  const totalPuris = safePackets * 100;

  const handlePresetOrder = (eventType, packets) => {
    setFormData((prev) => ({ ...prev, eventType }));
    setPacketCount(packets);
    const el = document.getElementById('inquiry');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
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

    const res = await submitInquiryToStrapi(payload);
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
  };

  const handleCopySummary = () => {
    if (!inquiryResult?.summaryText) return;
    const temp = document.createElement('textarea');
    temp.value = inquiryResult.summaryText;
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      setCopied(true);
    } catch (err) {
      console.error('Copy failed:', err);
    }
    document.body.removeChild(temp);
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

      {/* 1. STICKY NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-[#E5DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <a href="#home" className="flex items-center gap-3 shrink-0">
              <IndorePooreLogo size={48} />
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

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-[#E5DFD3] px-6 py-4 space-y-3 text-sm font-medium">
            <a href="#home" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-[#1F2937]">Home</a>
            <a href="#packet" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-[#1F2937]">Our 100-Pc Packet</a>
            <a href="#videos" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-[#1F2937]">Videos</a>
            <a href="#bulk-orders" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-[#1F2937]">Bulk &amp; Thela</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-[#1F2937]">Contact</a>
            <a href="#inquiry" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#C2410C] font-semibold">Order 100-Pc Packets</a>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION */}
      <section id="home" className="relative py-14 lg:py-22 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1B4332]/10 border border-[#1B4332]/20 text-[#1B4332] text-xs font-semibold tracking-wide">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                Indore Mein Pehli Baar — FSSAI Certified &amp; 100% Hygienic
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1B4332] leading-[1.12]">
                Indore Poore <br />
                <span className="text-[#C2410C]">100-Piece Crispy</span> Pani Puri Packets
              </h1>

              <p className="text-base sm:text-lg text-[#4B5563] max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Ab shadi, festivals, events, aur chat stalls ke liye bina jhanjhat ke — seedha{' '}
                <strong className="text-[#1B4332]">touch-free, FSSAI-certified</strong> aur
                moisture-lock packed 100-piece golden puri pouches.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#inquiry"
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#1B4332] text-white font-semibold text-sm uppercase tracking-wider hover:bg-[#143326] transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Bulk Order Inquiry
                </a>
                <a
                  href="#videos"
                  className="w-full sm:w-auto px-8 py-4 rounded-full bg-white border border-[#D6CFC2] text-[#1B4332] font-semibold text-sm uppercase tracking-wider hover:border-[#1B4332] transition-all flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  Watch Crunch Videos
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm rounded-3xl bg-white border border-[#E5DFD3] p-5 shadow-xl">
                <div className="absolute -top-3 right-5 px-3.5 py-1 rounded-full bg-[#C2410C] text-white text-[11px] font-bold uppercase tracking-wider shadow">
                  100 Pcs Pouch
                </div>
                <img
                  src={brandInfo.packetImageUrl}
                  alt="Indore Poore 100-Piece Crispy Pani Puri Packet"
                  className="w-full aspect-[4/5] object-cover rounded-2xl border border-[#F3EFE6]"
                />
                <div className="mt-4 flex items-center justify-between px-1">
                  <div>
                    <p className="text-sm font-bold text-[#1B4332]">Exclusive 100-Pc Packet</p>
                    <p className="text-xs text-[#6B7280]">Hygienically Sealed • Indore</p>
                  </div>
                  <IndorePooreLogo size={42} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. TRUST & HYGIENE STRIP */}
      <section className="py-10 bg-[#F3EFE6] border-y border-[#E5DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: ShieldCheck,
                title: 'FSSAI Certified',
                desc: 'Full food-safety compliance for every batch packed in Indore.',
              },
              {
                icon: Sparkles,
                title: '100% Touch-Free Hygiene',
                desc: 'Automated counting and sealed pouches keep every puri clean.',
              },
              {
                icon: Package,
                title: 'Exact 100-Piece Pack',
                desc: 'Zero confusion in planning weddings, parties & stall stock.',
              },
              {
                icon: Award,
                title: 'Long-Lasting Crunch',
                desc: 'Uniformly puffed golden puris with moisture-lock protection.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl p-5 border border-[#E5DFD3] flex items-start gap-3.5 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#1B4332]">{item.title}</h3>
                    <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SINGLE PRODUCT SPOTLIGHT */}
      <section id="packet" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
              Our Only Product
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B4332]">
              100-Piece Crispy Pani Puri Packet
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563]">
              We don’t sell mixed sizes or loose puris—only one perfected, hygienic 100-piece pouch.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-[#E5DFD3] shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 bg-[#F3EFE6] p-8 flex justify-center">
              <img
                src={brandInfo.packetImageUrl}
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
              <div className="pt-2">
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
        </div>
      </section>

      {/* 5. VIDEO SHOWCASE (PAUSED BY DEFAULT) */}
      <section id="videos" className="py-16 lg:py-24 bg-[#F3EFE6] border-y border-[#E5DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
                See Our Quality
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B4332]">
                Video Showcase
              </h2>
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
                onClick={() => setSelectedVideo(vid)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedVideo(vid)}
                className="group bg-white rounded-2xl overflow-hidden border border-[#E5DFD3] shadow-sm hover:shadow-lg transition-all flex flex-col"
              >
                <div className="relative aspect-video bg-[#111827] overflow-hidden">
                  <img
                    src={vid.thumbnail}
                    alt={vid.title}
                    className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white text-[#1B4332] flex items-center justify-center shadow-lg group-hover:bg-[#C2410C] group-hover:text-white transition-colors">
                      <Play className="w-5 h-5 ml-0.5" />
                    </div>
                  </div>
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10px] font-semibold uppercase tracking-wider">
                    {vid.category}
                  </span>
                  <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-medium">
                    {vid.duration}
                  </span>
                </div>
                <div className="p-5 flex-1">
                  <h3 className="font-bold text-[#1B4332] text-base group-hover:text-[#C2410C] transition-colors">
                    {vid.title}
                  </h3>
                  <p className="text-xs text-[#6B7280] mt-1.5 leading-relaxed">
                    {vid.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BULK ORDERS: SHADI, FESTIVALS, EVENTS & THELA VENDORS */}
      <section id="bulk-orders" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
              Bulk Packet Supply
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B4332]">
              Shadi, Events, Festivals &amp; Thela Daily Supply
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563]">
              We supply sealed 100-piece packets directly to your venue, society, shop, or chat stall.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Crown,
                title: 'Shadi / Wedding',
                rec: '25 – 60+ Packets',
                desc: 'Ideal for grand wedding receptions, sangeet & haldi counters serving hundreds of guests.',
                type: 'Shadi / Wedding',
                preset: 30,
              },
              {
                icon: Flame,
                title: 'Festivals',
                rec: '10 – 25 Packets',
                desc: 'Diwali, Holi, Navratri & society celebrations made super easy and hygienic.',
                type: 'Festival Order',
                preset: 15,
              },
              {
                icon: Users,
                title: 'Panipuri Events & Parties',
                rec: '5 – 20 Packets',
                desc: 'Birthday parties, kitty parties, corporate gatherings & family get-togethers.',
                type: 'Panipuri Event / Bulk Party',
                preset: 10,
              },
              {
                icon: Store,
                title: 'Thela & Chat Stall Supply',
                rec: '10 – 200+ Packets',
                desc: 'Consistent daily/weekly wholesale supply for panipuri thelas, stalls & sweet shops.',
                type: 'Thela / Chat Stall Daily Supply',
                preset: 50,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-white rounded-3xl p-6 border border-[#E5DFD3] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#1B4332]/10 text-[#1B4332] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1B4332]">{card.title}</h3>
                    <p className="text-xs text-[#6B7280] leading-relaxed">{card.desc}</p>
                    <div className="inline-block px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#E5DFD3] text-[11px] font-semibold text-[#C2410C]">
                      {card.rec}
                    </div>
                  </div>
                  <button
                    onClick={() => handlePresetOrder(card.type, card.preset)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B4332] hover:text-[#C2410C] transition-colors"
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

      {/* 7. ORDER INQUIRY FORM & LIVE CALCULATOR */}
      <section id="inquiry" className="py-16 lg:py-24 bg-[#F3EFE6] border-y border-[#E5DFD3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C2410C]">
              Direct Booking
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B4332]">
              Bulk Order &amp; Stall Inquiry
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563]">
              Fill in your packet requirement and send it directly on WhatsApp.
            </p>
          </div>

          <form
            onSubmit={handleInquirySubmit}
            className="bg-white rounded-3xl border border-[#E5DFD3] shadow-lg p-6 sm:p-10 space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Rahul Sharma"
                  className="w-full px-4 py-3 rounded-xl border border-[#D6CFC2] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g., +91 98260 XXXXX"
                  className="w-full px-4 py-3 rounded-xl border border-[#D6CFC2] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">
                  Order Category *
                </label>
                <select
                  value={formData.eventType}
                  onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#D6CFC2] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#1B4332]"
                >
                  <option value="Shadi / Wedding">Shadi / Wedding</option>
                  <option value="Festival Order">Festival Order</option>
                  <option value="Panipuri Event / Bulk Party">Panipuri Event / Bulk Party</option>
                  <option value="Thela / Chat Stall Daily Supply">Thela / Chat Stall Daily Supply</option>
                  <option value="Caterer / Wholesale">Caterer / Wholesale</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">
                  Delivery / Event Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.eventDate}
                  onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-[#D6CFC2] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>

            {/* Live Packet Calculator */}
            <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E5DFD3] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#1B4332]">
                  Number of 100-Pc Packets *
                </label>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B4332] text-white text-xs font-semibold">
                  <Calculator className="w-3.5 h-3.5" />
                  {safePackets.toLocaleString('en-IN')} {safePackets === 1 ? 'packet' : 'packets'} ={' '}
                  {totalPuris.toLocaleString('en-IN')} puris
                </span>
              </div>
              <input
                type="number"
                min="1"
                max="5000"
                required
                value={packetCount}
                onChange={(e) => setPacketCount(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#D6CFC2] bg-white text-base font-bold text-[#1B4332] focus:outline-none focus:border-[#1B4332]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">
                  Delivery Area (Indore)
                </label>
                <input
                  type="text"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  placeholder="e.g., Vijay Nagar, Palasia, Rajwada"
                  className="w-full px-4 py-3 rounded-xl border border-[#D6CFC2] bg-[#FAF7F2] text-sm focus:outline-none focus:border-[#1B4332]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1B4332] mb-1.5">
                  Additional Note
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-full bg-[#1B4332] text-white font-bold text-sm uppercase tracking-wider hover:bg-[#143326] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <MessageCircle className="w-4 h-4" />
              {submitting ? 'Generating Summary...' : 'Generate Order Summary & Send on WhatsApp'}
            </button>
          </form>
        </div>
      </section>

      {/* 8. CONTACT & FOOTER */}
      <footer id="contact" className="bg-[#1B4332] text-white pt-14 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/15">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <IndorePooreLogo size={46} />
                <div>
                  <p className="text-xl font-bold leading-none">{brandInfo.brandName}</p>
                  <p className="text-[11px] text-[#FCD34D] uppercase tracking-widest mt-1">
                    FSSAI Certified • Indore
                  </p>
                </div>
              </div>
              <p className="text-sm text-white/75 leading-relaxed">
                Indore mein pehli baar — 100% hygienic, touch-free 100-piece crispy pani puri
                packets for events, weddings, festivals, and daily chat stall supply.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-[#FCD34D] text-sm uppercase tracking-wider">
                Contact Details
              </h4>
              <ul className="space-y-2.5 text-sm text-white/80">
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#FCD34D] shrink-0" />
                  <a href={`tel:${brandInfo.phone.replace(/\s+/g, '')}`} className="hover:text-white">
                    {brandInfo.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#FCD34D] shrink-0" />
                  <a href={`mailto:${brandInfo.email}`} className="hover:text-white">
                    {brandInfo.email}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#FCD34D] shrink-0" />
                  <span>{brandInfo.businessHours}</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-[#FCD34D] text-sm uppercase tracking-wider">
                Address
              </h4>
              <p className="flex items-start gap-2.5 text-sm text-white/80 leading-relaxed">
                <MapPin className="w-4 h-4 text-[#FCD34D] shrink-0 mt-1" />
                <span>{brandInfo.address}</span>
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
            <p>&copy; {new Date().getFullYear()} {brandInfo.brandName}. All rights reserved.</p>
            <p>Indore, Madhya Pradesh &bull; Exclusively 100-Pc Packets</p>
          </div>
        </div>
      </footer>

      {/* VIDEO MODAL (PAUSED BY DEFAULT) */}
      {selectedVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedVideo(null)}
        >
          <div
            className="w-full max-w-3xl bg-white rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5DFD3]">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C2410C]">
                  {selectedVideo.category} • {selectedVideo.duration}
                </span>
                <h3 className="text-lg font-bold text-[#1B4332]">{selectedVideo.title}</h3>
              </div>
              <button
                onClick={() => setSelectedVideo(null)}
                aria-label="Close video"
                className="p-2 rounded-full bg-[#FAF7F2] text-[#1B4332] hover:bg-[#E5DFD3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black aspect-video flex items-center justify-center">
              <video
                src={selectedVideo.videoUrl}
                poster={selectedVideo.thumbnail}
                controls
                preload="metadata"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="px-6 py-4 text-sm text-[#4B5563]">
              {selectedVideo.description}
            </div>
          </div>
        </div>
      )}

      {/* WHATSAPP ORDER SUMMARY MODAL */}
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
              <button
                onClick={() => setInquiryResult(null)}
                className="w-full py-2 text-xs text-[#6B7280] hover:text-[#1B4332]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}