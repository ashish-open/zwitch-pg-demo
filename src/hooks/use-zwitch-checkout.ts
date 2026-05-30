import { useState, useCallback } from "react";
import { trackEvent } from "@/lib/analytics";

export type CheckoutState = "idle" | "loading" | "success" | "error";

export function useZwitchCheckout() {
  const [state, setState] = useState<CheckoutState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const launch = useCallback(async () => {
    if (state === "loading") return;

    setState("loading");
    setErrorMsg("");
    trackEvent("demo_checkout_started", { amount: 1 });

    try {
      // Step 1: backend creates the token (secret key never leaves server)
      const res = await fetch("/api/create-payment-token", { method: "POST" });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to create payment token");

      const token: string = data.token;
      const accessKey = import.meta.env.VITE_ZWITCH_ACCESS_KEY;

      if (!accessKey) throw new Error("VITE_ZWITCH_ACCESS_KEY not set in environment");

      // Step 2: Layer.js must be loaded (injected via index.html script tag)
      if (!window.Layer) throw new Error("Payment SDK not loaded — please refresh and try again");

      setState("idle");

      // Step 3: open checkout — callbacks are POSITIONAL (never inside config object)
      // Putting them inside config causes DataCloneError via postMessage
      window.Layer.checkout(
        {
          token,
          accesskey: accessKey,
          theme: {
            logo: `${window.location.origin}/zwitch-logo.png`,
            color: "#E55525",
          },
        },
        (response) => {
          // onSuccess — "authorized" ≠ fully settled; only "captured" is safe to fulfil
          setState("success");
          const eventName =
            response.status === "captured" ? "demo_payment_captured" : "demo_payment_authorized";
          trackEvent(eventName, { payment_id: response.payment_id, status: response.status });
        },
        (error) => {
          // onFailure
          setState("error");
          setErrorMsg(error.message || "Payment was not completed");
          trackEvent("demo_payment_failed", { reason: error.message });
        }
      );
    } catch (err) {
      setState("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
    }
  }, [state]);

  const reset = useCallback(() => {
    setState("idle");
    setErrorMsg("");
  }, []);

  return { state, errorMsg, launch, reset };
}
