import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard,
  Building2,
  Smartphone,
  Calendar,
  Check,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";

type PaymentTab = "upi" | "card" | "netbanking" | "emi";
type PaymentState = "idle" | "processing" | "success";

const OG = "#E55525"; // Zwitch orange

const UPI_APPS = [
  { name: "GPay",    bg: "#4285F4", letter: "G" },
  { name: "PhonePe", bg: "#5F259F", letter: "P" },
  { name: "CRED",    bg: "#1A1A2E", letter: "C" },
  { name: "Paytm",   bg: "#002970", letter: "T" },
];

const BANKS = ["HDFC Bank", "ICICI Bank", "SBI", "Axis Bank", "Kotak Bank", "Yes Bank"];

const EMI_PLANS = [
  { months: 3,  emi: "₹1,433/mo", interest: "No cost", noFee: true },
  { months: 6,  emi: "₹730/mo",   interest: "13% p.a.", noFee: false },
  { months: 12, emi: "₹385/mo",   interest: "15% p.a.", noFee: false },
];

// Realistic-looking demo QR SVG
const QRCodeSVG = () => (
  <svg viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
    <rect width="21" height="21" fill="white" />
    {/* Finder squares */}
    <rect x="0" y="0" width="7" height="7" fill="#111" />
    <rect x="1" y="1" width="5" height="5" fill="white" />
    <rect x="2" y="2" width="3" height="3" fill="#111" />
    <rect x="14" y="0" width="7" height="7" fill="#111" />
    <rect x="15" y="1" width="5" height="5" fill="white" />
    <rect x="16" y="2" width="3" height="3" fill="#111" />
    <rect x="0" y="14" width="7" height="7" fill="#111" />
    <rect x="1" y="15" width="5" height="5" fill="white" />
    <rect x="2" y="16" width="3" height="3" fill="#111" />
    {/* Data modules */}
    {[
      [8,0],[10,0],[12,0],[9,1],[13,1],[8,2],[11,2],[12,2],[10,3],[12,3],[9,4],[11,4],[13,4],[8,5],[10,5],
      [7,7],[8,7],[10,7],[12,7],[14,7],[16,7],[18,7],[20,7],
      [7,8],[9,8],[11,8],[13,8],[15,8],[17,8],[19,8],
      [7,9],[8,9],[10,9],[14,9],[16,9],[18,9],[20,9],
      [7,10],[9,10],[11,10],[13,10],[15,10],[17,10],[19,10],
      [7,11],[8,11],[12,11],[14,11],[16,11],[18,11],
      [7,12],[9,12],[11,12],[13,12],[17,12],[19,12],
      [14,14],[16,14],[17,14],[19,14],[20,14],
      [15,15],[18,15],[20,15],
      [14,16],[16,16],[18,16],[19,16],
      [15,17],[17,17],[20,17],
      [14,18],[16,18],[17,18],[19,18],[20,18],
      [14,19],[15,19],[18,19],
      [14,20],[17,20],[18,20],[20,20],
    ].map(([x, y]) => (
      <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#111" />
    ))}
  </svg>
);

const TABS: { id: PaymentTab; label: string; sub: string; icon: React.ReactNode }[] = [
  { id: "upi",        label: "UPI Apps",          sub: "Pay with your favourite UPI app",    icon: <Smartphone className="w-4 h-4" /> },
  { id: "card",       label: "Credit/Debit Card",  sub: "Visa, Mastercard, Rupay & more",     icon: <CreditCard  className="w-4 h-4" /> },
  { id: "netbanking", label: "NetBanking",          sub: "Pay through your favourite bank",    icon: <Building2   className="w-4 h-4" /> },
  { id: "emi",        label: "EMI",                sub: "Easy installments",                  icon: <Calendar    className="w-4 h-4" /> },
];

function formatCard(v: string) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
}
function formatExpiry(v: string) {
  return v.replace(/\D/g, "").slice(0, 4).replace(/(\d{2})(?=\d)/, "$1/");
}

export function ZwitchPaymentDemo({ compact = false }: { compact?: boolean }) {
  const [tab, setTab]               = useState<PaymentTab>("upi");
  const [upiId, setUpiId]           = useState("");
  const [saveUpi, setSaveUpi]       = useState(true);
  const [cardNum, setCardNum]       = useState("");
  const [expiry, setExpiry]         = useState("");
  const [cvv, setCvv]               = useState("");
  const [showCvv, setShowCvv]       = useState(false);
  const [bank, setBank]             = useState("");
  const [emiPlan, setEmiPlan]       = useState<number | null>(null);
  const [state, setState]           = useState<PaymentState>("idle");

  const handlePay = () => {
    if (state !== "idle") return;
    setState("processing");
    setTimeout(() => setState("success"), 1500);
    setTimeout(() => setState("idle"),    3500);
  };

  return (
    <div className={`relative w-full ${compact ? "max-w-sm" : "max-w-[500px]"}`}>
      {/* Ambient glow */}
      <div className="absolute inset-0 rounded-3xl blur-3xl" style={{ background: `${OG}33` }} />

      <div className="relative bg-white rounded-2xl overflow-hidden shadow-2xl text-gray-900 border border-gray-100">
        {/* LIVE DEMO badge */}
        <div className="absolute top-3 right-3 z-10 text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full border" style={{ color: OG, borderColor: `${OG}66`, background: `${OG}11` }}>
          LIVE DEMO
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0">t</div>
            <div>
              <p className="text-xs font-semibold leading-none">TechCorp Solutions Pvt. Ltd.</p>
              <p className="text-[10px] text-gray-400 mt-0.5">+91 78231313111</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-base font-bold">₹4,260.00</p>
          </div>
        </div>

        {/* Body */}
        <div className="flex" style={{ minHeight: compact ? 260 : 300 }}>
          {/* Left — tabs */}
          <div className="border-r border-gray-100 flex-shrink-0" style={{ width: compact ? 140 : 172 }}>
            <div className="px-3 py-2 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 flex-shrink-0" style={{ color: OG }} />
              <span className="text-[10px] font-semibold text-gray-500">Recommended</span>
            </div>
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full text-left px-3 py-2.5 flex items-start gap-2 border-l-2 transition-all ${
                  tab === t.id ? "bg-orange-50" : "border-transparent hover:bg-gray-50"
                }`}
                style={tab === t.id ? { borderLeftColor: OG } : {}}
              >
                <span className="mt-0.5 flex-shrink-0" style={{ color: tab === t.id ? OG : "#9CA3AF" }}>
                  {t.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-gray-800 leading-tight">{t.label}</p>
                  {!compact && <p className="text-[9px] text-gray-400 leading-snug mt-0.5">{t.sub}</p>}
                </div>
              </button>
            ))}
          </div>

          {/* Right — content */}
          <div className="flex-1 px-3.5 py-3 overflow-hidden">
            <AnimatePresence mode="wait">

              {tab === "upi" && (
                <motion.div key="upi" initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }} transition={{ duration: 0.13 }}>
                  <p className="text-[9px] font-bold tracking-widest text-gray-400 mb-2">SCAN WITH UPI QR</p>
                  <div className="flex gap-3 items-start">
                    <div className="relative w-[68px] h-[68px] flex-shrink-0 border border-gray-200 rounded-lg p-1 cursor-pointer group">
                      <QRCodeSVG />
                      <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-[8px] font-bold text-gray-600">SHOW QR</span>
                      </div>
                      <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 rounded-tl"  style={{ borderColor: OG }} />
                      <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 rounded-tr" style={{ borderColor: OG }} />
                      <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 rounded-bl" style={{ borderColor: OG }} />
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 rounded-br" style={{ borderColor: OG }} />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-500 leading-relaxed">Scan with any UPI App to pay</p>
                      <div className="flex gap-1.5 mt-2">
                        {UPI_APPS.map((a) => (
                          <div key={a.name} title={a.name} className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[8px] font-bold" style={{ background: a.bg }}>
                            {a.letter}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 my-2.5">
                    <div className="flex-1 h-px bg-gray-100" />
                    <span className="text-[10px] text-gray-400">or</span>
                    <div className="flex-1 h-px bg-gray-100" />
                  </div>

                  <p className="text-[9px] font-bold tracking-widest text-gray-400 mb-1.5">ENTER UPI ID MANUALLY</p>
                  <input
                    className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-orange-400 transition-colors"
                    placeholder="Eg: test@okicici"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                  <label className="flex items-center gap-1.5 mt-2 cursor-pointer">
                    <div
                      className="w-3.5 h-3.5 rounded flex items-center justify-center flex-shrink-0 transition-colors"
                      style={{ background: saveUpi ? OG : "white", border: `1.5px solid ${saveUpi ? OG : "#D1D5DB"}` }}
                      onClick={() => setSaveUpi(!saveUpi)}
                    >
                      {saveUpi && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                    </div>
                    <span className="text-[10px] text-gray-600">Save this UPI ID</span>
                  </label>
                </motion.div>
              )}

              {tab === "card" && (
                <motion.div key="card" initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }} transition={{ duration: 0.13 }}>
                  <p className="text-[9px] font-bold tracking-widest text-gray-400 mb-2">CARD DETAILS</p>
                  <div className="space-y-2">
                    <input
                      className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-orange-400 transition-colors"
                      placeholder="Card Number"
                      value={cardNum}
                      onChange={(e) => setCardNum(formatCard(e.target.value))}
                    />
                    <div className="flex gap-2">
                      <input
                        className="flex-1 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-orange-400 transition-colors"
                        placeholder="MM/YY"
                        value={expiry}
                        onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      />
                      <div className="relative flex-1">
                        <input
                          type={showCvv ? "text" : "password"}
                          className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-orange-400 transition-colors pr-6"
                          placeholder="CVV"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        />
                        <button
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
                          onClick={() => setShowCvv(!showCvv)}
                        >
                          {showCvv ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>
                    <input
                      className="w-full border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-orange-400 transition-colors"
                      placeholder="Name on Card"
                    />
                  </div>
                </motion.div>
              )}

              {tab === "netbanking" && (
                <motion.div key="netbanking" initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }} transition={{ duration: 0.13 }}>
                  <p className="text-[9px] font-bold tracking-widest text-gray-400 mb-2">SELECT YOUR BANK</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {BANKS.map((b) => (
                      <button
                        key={b}
                        onClick={() => setBank(b)}
                        className={`text-[10px] font-medium px-2 py-2 rounded-lg border text-left transition-all ${
                          bank === b ? "bg-orange-50" : "border-gray-200 text-gray-700 hover:bg-gray-50"
                        }`}
                        style={bank === b ? { borderColor: OG, color: OG } : {}}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {tab === "emi" && (
                <motion.div key="emi" initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }} transition={{ duration: 0.13 }}>
                  <p className="text-[9px] font-bold tracking-widest text-gray-400 mb-2">CHOOSE EMI PLAN</p>
                  <div className="space-y-1.5">
                    {EMI_PLANS.map((p) => (
                      <button
                        key={p.months}
                        onClick={() => setEmiPlan(p.months)}
                        className="w-full text-left px-3 py-2 rounded-lg border transition-all"
                        style={emiPlan === p.months
                          ? { borderColor: OG, background: `${OG}0D` }
                          : { borderColor: "#E5E7EB" }}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-semibold text-gray-700">{p.months} months · {p.emi}</span>
                          <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${p.noFee ? "bg-green-100 text-green-700" : "text-gray-400"}`}>
                            {p.interest}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-4 py-3">
          <button
            onClick={handlePay}
            disabled={state !== "idle"}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
            style={{ background: OG, opacity: state !== "idle" ? 0.9 : 1 }}
          >
            <AnimatePresence mode="wait">
              {state === "idle" && (
                <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  Verify &amp; Pay
                </motion.span>
              )}
              {state === "processing" && (
                <motion.span key="proc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing…
                </motion.span>
              )}
              {state === "success" && (
                <motion.span key="ok" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  Payment Successful!
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="text-[9px] text-gray-400">Powered by</span>
            <span className="text-[10px] font-bold tracking-wide" style={{ color: OG }}>ZWITCH</span>
            <span className="text-gray-300">·</span>
            <span className="text-[9px] text-gray-400 cursor-pointer hover:text-gray-600 transition-colors">Terms &amp; Conditions</span>
          </div>
        </div>
      </div>
    </div>
  );
}
