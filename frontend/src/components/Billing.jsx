import { useState } from "react";
import { useSelector } from "react-redux";
import {
  Crown,
  X,
  Coins,
  Check,
  Sparkles,
  Zap,
  ShieldCheck,
  Loader2,
  CalendarDays,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { createOrder } from "../features/createOrder";
import { verifyPayment } from "../features/verifyPayment";

// To Load Razorpay Checkout script only when required.
const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

//PLANS configuration.
const PLANS = [
  {
    id: "plus",
    name: "Plus",
    amount: 199,
    credits: 500,
    validity: 30,
    description: "More credits for everyday productivity.",
    features: [
      "500 AI credits",
      "AI Chat assistance",
      "Code generation",
      "PDF generation",
      "30 days validity",
    ],
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    amount: 499,
    credits: 1000,
    validity: 30,
    description: "More power for advanced AI productivity.",
    features: [
      "1,000 AI credits",
      "Everything in Plus",
      "Advanced AI assistance",
      "Code and document generation",
      "30 days validity",
    ],
    popular: true,
  },
];

function Billing({ open, onClose }) {
  const { userData } = useSelector((state) => state.user);
  const [processingPlan, setProcessingPlan] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentPlan = userData?.plan || "free";
  const currentCredits = userData?.credits ?? 0;
  const totalCredits = userData?.totalCredits ?? 100;

  const creditPercentage =
    totalCredits > 0 ? Math.min((currentCredits / totalCredits) * 100, 100) : 0;

  // Start the payment process
  const handlePurchase = async (planId) => {
    if (processingPlan) return;
    try {
      setProcessingPlan(planId);
      setError("");
      setSuccess("");
      //Load Razorpay Checkout
      const isLoaded = await loadRazorpay();
      if (!isLoaded) {
        throw new Error("Unable to load Razorpay. Please try again.");
      }
      //Create order using your billing service
      const orderData = await createOrder(planId);
      if (!orderData?.success || !orderData?.order) {
        throw new Error("Unable to create payment order.");
      }
      const { order, plan } = orderData;
      //Configure Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "NivanAI",
        description: `${plan.name} Plan - ${plan.credits} Credits`,
        order_id: order.id,
        prefill: {
          name: userData?.name || "",
          email: userData?.email || "",
        },
        theme: {
          color: "#8B5CF6",
        },
        modal: {
          ondismiss: () => {
            setProcessingPlan(null);
          },
        },

        //Razorpay returns payment details
        handler: async (response) => {
          try {
            // Verify payment using verifyPayment() API
            const verification = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (!verification?.success) {
              throw new Error(
                verification?.message || "Payment verification failed.",
              );
            }
            setSuccess(`${plan.name} plan activated successfully!`);

            //Refresh the application to fetch the latest user session.
            window.location.reload();
          } catch (verificationError) {
            console.error("Payment Verification Error:", verificationError);
            setError(
              verificationError?.response?.data?.message ||
                verificationError.message ||
                "Payment verification failed.",
            );
            setProcessingPlan(null);
          }
        },
      };

      //Open Razorpay payment window
      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on("payment.failed", (response) => {
        setError(
          response?.error?.description || "Payment failed. Please try again.",
        );
        setProcessingPlan(null);
      });
      razorpayInstance.open();
    } catch (err) {
      console.error("Billing Error:", err);
      setError(
        err?.response?.data?.message ||
          err.message ||
          "Something went wrong. Please try again.",
      );
      setProcessingPlan(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Background overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!processingPlan) onClose();
            }}
            className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm"
          />

          {/* Billing panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed right-0 top-0 z-50 flex h-dvh w-full flex-col overflow-hidden border-l border-[#272735] bg-[#09090F] shadow-2xl sm:w-[90%] sm:max-w-[560px] lg:w-[520px]"
          >
            {/* HEADER */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#272735] px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#8B5CF6]/20 bg-[#8B5CF6]/10">
                  <Coins size={21} className="text-[#A78BFA]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#F4F4F5]">
                    Billing & Credits
                  </h2>
                  <p className="mt-0.5 text-xs text-[#9292A5]">
                    Manage your subscription
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={!!processingPlan}
                aria-label="Close billing"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#272735] bg-[#13131D] transition-colors hover:bg-[#272735] disabled:opacity-40"
              >
                <X size={18} className="text-[#9292A5]" />
              </button>
            </div>

            {/* SCROLLABLE CONTENT */}
            <div className="flex-1 overflow-x-hidden overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-[#272735] sm:p-7">
              {/* ERROR MESSAGE */}
              {error && (
                <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              {/* SUCCESS MESSAGE */}
              {success && (
                <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
                  {success}
                </div>
              )}

              {/* CURRENT PLAN */}
              <section className="mb-8">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#F4F4F5]">
                    Current Subscription
                  </h3>
                  <span className="rounded-full border border-[#8B5CF6]/20 bg-[#8B5CF6]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A78BFA]">
                    Active
                  </span>
                </div>
                <div className="relative overflow-hidden rounded-2xl border border-[#8B5CF6]/30 bg-linear-to-br from-[#1C1530] via-[#13131D] to-[#0D0D15] p-5 sm:p-6">
                  <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#8B5CF6]/10 blur-3xl" />
                  <div className="relative flex items-start justify-between">
                    <div>
                      <p className="text-sm text-[#9292A5]">
                        Your current plan
                      </p>
                      <h2 className="mt-1 text-2xl font-bold capitalize text-white">
                        {currentPlan}
                      </h2>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/15">
                      <Crown size={23} className="text-[#C4B5FD]" />
                    </div>
                  </div>

                  {/* CREDIT USAGE */}
                  <div className="relative mt-7">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Coins size={16} className="text-[#A78BFA]" />
                        <span className="text-sm text-[#C4C4D0]">
                          Available Credits
                        </span>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-white">
                        {currentCredits.toLocaleString()} /{" "}
                        {totalCredits.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#272735]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#A78BFA] transition-all duration-500"
                        style={{ width: `${creditPercentage}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[11px] text-[#9292A5]">
                      {Math.round(creditPercentage)}% credits remaining
                    </p>
                  </div>
                </div>
              </section>

              {/* AVAILABLE PLANS */}
              <section>
                <div className="mb-5">
                  <h3 className="text-sm font-semibold text-[#F4F4F5]">
                    Choose Your Plan
                  </h3>
                  <p className="mt-1 text-xs text-[#9292A5]">
                    Get more credits and unlock greater productivity.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {PLANS.map((plan) => {
                    const isCurrentPlan = currentPlan === plan.id;
                    const isProcessing = processingPlan === plan.id;

                    return (
                      <div
                        key={plan.id}
                        className={`relative rounded-2xl border p-4 transition-all duration-200 sm:p-5 ${plan.popular ? "border-[#8B5CF6]/50 bg-gradient-to-b from-[#211735] to-[#13131D]" : "border-[#272735] bg-[#11111A] hover:border-[#8B5CF6]/30"}`}
                      >
                        {plan.popular && (
                          <div className="absolute -top-3 right-4 flex items-center gap-1 rounded-full bg-[#8B5CF6] px-2.5 py-1 text-[10px] font-semibold text-white">
                            <Sparkles size={11} />
                            POPULAR
                          </div>
                        )}
                        <h4 className="text-base font-semibold text-white">
                          {plan.name}
                        </h4>
                        <p className="mt-1 text-xs text-[#9292A5]">
                          {plan.description}
                        </p>
                        <div className="mt-5 flex items-end gap-1">
                          <span className="text-3xl font-bold text-white">
                            ₹{plan.amount}
                          </span>
                          <span className="mb-1 text-xs text-[#9292A5]">
                            / {plan.validity} days
                          </span>
                        </div>

                        {/* PLAN CREDITS */}
                        <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#8B5CF6]/15 bg-[#8B5CF6]/10 p-3">
                          <Coins size={17} className="text-[#A78BFA]" />
                          <span className="text-sm font-semibold text-[#C4B5FD]">
                            {plan.credits.toLocaleString()} Credits
                          </span>
                        </div>

                        {/* PLAN FEATURES */}
                        <div className="mt-5 space-y-3">
                          {plan.features.map((feature) => (
                            <div
                              key={feature}
                              className="flex items-start gap-2"
                            >
                              <Check
                                size={15}
                                className="mt-0.5 shrink-0 text-[#A78BFA]"
                              />
                              <span className="text-xs text-[#B4B4C2]">
                                {feature}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* PURCHASE BUTTON */}
                        <button
                          type="button"
                          disabled={!!processingPlan || isCurrentPlan}
                          onClick={() => handlePurchase(plan.id)}
                          className={`mt-6 flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${plan.popular ? "bg-[#8B5CF6] text-white hover:bg-[#7C3AED]" : "border border-[#3f3f52] bg-[#272735] text-[#F4F4F5] hover:bg-[#353547]"}`}
                        >
                          {isProcessing ? (
                            <>
                              <Loader2 size={16} className="animate-spin" />
                              Processing...
                            </>
                          ) : isCurrentPlan ? (
                            <>
                              <Check size={16} />
                              Current Plan
                            </>
                          ) : (
                            <>
                              <Zap size={16} />
                              Upgrade to {plan.name}
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* PAYMENT INFORMATION */}
              <div className="mt-7 flex items-start gap-3 rounded-xl border border-[#272735] bg-[#11111A] p-4">
                <ShieldCheck
                  size={18}
                  className="mt-0.5 shrink-0 text-[#A78BFA]"
                />
                <div>
                  <p className="text-xs font-semibold text-[#F4F4F5]">
                    Secure Payments
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#9292A5]">
                    Payments are processed securely through Razorpay. Your plan
                    and credits are updated after successful payment
                    verification.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-center gap-2 text-[#9292A5]">
                <CalendarDays size={13} />
                <span className="text-[11px]">
                  All paid plans are valid for 30 days.
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default Billing;
