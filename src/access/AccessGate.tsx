import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Check, LockKeyhole, X } from "lucide-react";

type Theme = "dark" | "light";

interface AccessGateContextValue {
  requirePaidAccess: (actionName: string) => boolean;
}

interface AccessGateProviderProps {
  children: React.ReactNode;
  theme: Theme;
}

interface AccessPlan {
  id: "fourteen-day" | "monthly" | "lifetime";
  name: string;
  price: string;
  cadence: string;
  description: string;
}

const PLANS: AccessPlan[] = [
  {
    id: "fourteen-day",
    name: "14-Day Access",
    price: "$15",
    cadence: "one-time",
    description: "Full Expansion IQ access for 14 consecutive days.",
  },
  {
    id: "monthly",
    name: "Monthly Access",
    price: "$19",
    cadence: "per month",
    description: "Ongoing access billed monthly until canceled.",
  },
  {
    id: "lifetime",
    name: "Lifetime Purchase",
    price: "$95",
    cadence: "one-time",
    description: "One purchase for continued access to Expansion IQ.",
  },
];

const AccessGateContext = createContext<AccessGateContextValue | null>(null);

function PricingDialog({
  actionName,
  onClose,
  theme,
}: {
  actionName: string | null;
  onClose: () => void;
  theme: Theme;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (actionName && !dialog.open) {
      dialog.showModal();
    } else if (!actionName && dialog.open) {
      dialog.close();
    }
  }, [actionName]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="access-pricing-title"
      aria-describedby="access-pricing-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      className={`m-auto w-[min(920px,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto border p-0 shadow-2xl backdrop:bg-black/80 ${
        theme === "dark"
          ? "border-[#2A2A2A] bg-[#0D0D0D] text-white"
          : "border-[#d6d6d6] bg-white text-[#0D0D0D]"
      }`}
    >
      <div className="border-b border-[#EC5B13]/35 px-5 py-5 sm:px-7">
        <div className="flex items-start justify-between gap-5">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center border border-[#EC5B13]/50 bg-[#EC5B13]/10 text-[#EC5B13]">
              <LockKeyhole aria-hidden="true" className="size-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase text-[#EC5B13]">
                Guest preview
              </p>
              <h2 id="access-pricing-title" className="text-balance text-2xl font-black uppercase sm:text-3xl">
                Activate Expansion IQ
              </h2>
              <p id="access-pricing-description" className="mt-1 max-w-2xl text-pretty text-sm opacity-70">
                You can explore every workspace without signing in. Choose access when you are ready to run a tool or save work.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pricing"
            className="flex size-10 shrink-0 items-center justify-center border border-current/20 opacity-65 transition-colors hover:border-[#EC5B13] hover:text-[#EC5B13] hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#EC5B13]"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        {actionName && (
          <div className="mt-4 border-l-2 border-[#EC5B13] bg-[#EC5B13]/8 px-3 py-2 font-mono text-xs">
            Unlock to continue: <span className="font-bold">{actionName}</span>
          </div>
        )}
      </div>

      <div className="grid gap-3 p-5 sm:grid-cols-3 sm:p-7">
        {PLANS.map((plan) => (
          <section
            key={plan.id}
            aria-label={plan.name}
            className={`relative flex min-h-64 flex-col border p-5 ${
              theme === "dark"
                ? "border-[#2A2A2A] bg-[#141414]"
                : "border-[#d6d6d6] bg-[#f7f7f7]"
            }`}
          >
            <h3 className="pr-20 text-balance text-lg font-black uppercase">{plan.name}</h3>
            <div className="mt-5 flex items-end gap-2">
              <span className="font-mono text-4xl font-black tabular-nums">{plan.price}</span>
              <span className="pb-1 font-mono text-[10px] uppercase opacity-60">{plan.cadence}</span>
            </div>
            <p className="mt-4 text-pretty text-sm opacity-70">{plan.description}</p>
            <div className="mt-auto flex items-center gap-2 border-t border-current/10 pt-5 text-xs font-bold">
              <Check aria-hidden="true" className="size-4 text-[#EC5B13]" />
              Expansion IQ access
            </div>
          </section>
        ))}
      </div>

      <div className={`border-t px-5 py-4 text-pretty text-xs sm:px-7 ${
        theme === "dark" ? "border-[#2A2A2A] bg-[#141414] text-white/60" : "border-[#d6d6d6] bg-[#f7f7f7] text-black/60"
      }`}>
        No sign-in is required to preview. Access is required to run tools or save work.
      </div>
    </dialog>
  );
}

export function AccessGateProvider({ children, theme }: AccessGateProviderProps) {
  const [requestedAction, setRequestedAction] = useState<string | null>(null);

  const requirePaidAccess = useCallback((actionName: string) => {
    setRequestedAction(actionName);
    return false;
  }, []);

  return (
    <AccessGateContext.Provider value={{ requirePaidAccess }}>
      {children}
      <PricingDialog
        actionName={requestedAction}
        onClose={() => setRequestedAction(null)}
        theme={theme}
      />
    </AccessGateContext.Provider>
  );
}

export function useAccessGate(): AccessGateContextValue {
  const context = useContext(AccessGateContext);
  if (!context) {
    throw new Error("useAccessGate must be used inside AccessGateProvider");
  }
  return context;
}
