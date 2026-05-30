import { motion, AnimatePresence } from "framer-motion";
import {
  Zap,
  CreditCard,
  Smartphone,
  Building2,
  Calendar,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCcw,
} from "lucide-react";
import { useZwitchCheckout } from "@/hooks/use-zwitch-checkout";

const METHODS = [
  { icon: Smartphone, label: "UPI" },
  { icon: CreditCard, label: "Cards" },
  { icon: Building2, label: "Net Banking" },
  { icon: Calendar, label: "EMI" },
];

export function ZwitchDemoCard() {
  const { state, errorMsg, launch, reset } = useZwitchCheckout();

  return (
    <div className="relative w-full max-w-[360px]">
      {/* Ambient glow */}
      <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-3xl pointer-events-none" />

      <div className="relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
        {/* Sandbox badge */}
        <div className="absolute top-4 right-4">
          <span className="text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full border border-primary/40 text-primary bg-primary/10">
            SANDBOX
          </span>
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 bg-primary/15 rounded-xl flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-white/40 uppercase tracking-wider">
                Interactive Demo
              </p>
              <p className="text-sm font-bold text-white leading-tight">
                Try the real checkout
              </p>
            </div>
          </div>

          {/* Amount */}
          <div className="text-center py-6 border-y border-white/10 mb-6">
            <p className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-2">
              Demo Amount
            </p>
            <p className="text-6xl font-display font-bold text-white leading-none">
              ₹<span className="gradient-text">1</span>
            </p>
            <p className="text-xs text-white/30 mt-2">No real money charged</p>
          </div>

          {/* Payment methods */}
          <div className="grid grid-cols-4 gap-2 mb-6">
            {METHODS.map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-white/50" />
                </div>
                <span className="text-[9px] text-white/30 text-center leading-tight">{label}</span>
              </div>
            ))}
          </div>

          {/* CTA area */}
          <AnimatePresence mode="wait">
            {state === "success" ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-1"
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  <span className="text-sm font-semibold text-green-400">
                    Payment Successful!
                  </span>
                </div>
                <p className="text-xs text-white/30 mb-3">
                  Sandbox transaction complete
                </p>
                <button
                  onClick={reset}
                  className="text-xs text-white/40 hover:text-white/70 flex items-center gap-1 mx-auto transition-colors"
                >
                  <RefreshCcw className="w-3 h-3" /> Try again
                </button>
              </motion.div>
            ) : state === "error" ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-1"
              >
                <div className="flex items-center justify-center gap-1.5 mb-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <span className="text-xs text-red-400 text-left">{errorMsg}</span>
                </div>
                <button
                  onClick={reset}
                  className="text-xs text-white/40 hover:text-white/70 flex items-center gap-1 mx-auto mt-2 transition-colors"
                >
                  <RefreshCcw className="w-3 h-3" /> Try again
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="cta"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={launch}
                disabled={state === "loading"}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-80"
              >
                {state === "loading" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Opening checkout…
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Launch ₹1 Demo Checkout
                  </>
                )}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
