import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Settings2, X } from "lucide-react";
import { RestaurantConcept } from "../types";

export const ONBOARDING_PROFILE_KEY = "bca_expansion_iq_onboarding_profile";
const ONBOARDING_DISMISSED_KEY = "bca_expansion_iq_onboarding_dismissed";

export interface OnboardingProfile {
  organizationName: string;
  operatorName: string;
  conceptName: string;
  conceptType: string;
  cuisine: string;
  targetMarket: string;
  primaryMarket: string;
  unitSize: string;
  budget: string;
  timeline: string;
}

const EMPTY_PROFILE: OnboardingProfile = {
  organizationName: "",
  operatorName: "",
  conceptName: "",
  conceptType: "",
  cuisine: "",
  targetMarket: "",
  primaryMarket: "",
  unitSize: "",
  budget: "",
  timeline: "",
};

export function readOnboardingProfile(): OnboardingProfile | null {
  try {
    const saved = localStorage.getItem(ONBOARDING_PROFILE_KEY);
    return saved ? (JSON.parse(saved) as OnboardingProfile) : null;
  } catch {
    return null;
  }
}

interface OnboardingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  theme: "dark" | "light";
}

export default function OnboardingDialog({ isOpen, onClose, theme }: OnboardingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<OnboardingProfile>(() => readOnboardingProfile() ?? EMPTY_PROFILE);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const updateField = (field: keyof OnboardingProfile, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
    setError(null);
  };

  const validateStep = () => {
    const requiredByStep: Array<Array<keyof OnboardingProfile>> = [
      ["organizationName", "operatorName"],
      ["conceptName", "conceptType", "cuisine", "targetMarket"],
      ["primaryMarket", "unitSize", "budget", "timeline"],
    ];
    const missing = requiredByStep[step].some((field) => !profile[field].trim());
    if (missing) {
      setError("Complete every required field before continuing.");
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((current) => Math.min(current + 1, 2));
  };

  const handleComplete = () => {
    if (!validateStep()) return;

    const activeConcept: RestaurantConcept = {
      name: profile.conceptName.trim(),
      type: profile.conceptType.trim(),
      cuisine: profile.cuisine.trim(),
      targetMarket: profile.targetMarket.trim(),
      location: profile.primaryMarket.trim(),
      size: profile.unitSize.trim(),
      budget: profile.budget.trim(),
      timeline: profile.timeline.trim(),
    };

    localStorage.setItem(ONBOARDING_PROFILE_KEY, JSON.stringify(profile));
    localStorage.setItem("bca_real_estate_iq_active_concept", JSON.stringify(activeConcept));
    localStorage.removeItem(ONBOARDING_DISMISSED_KEY);
    window.location.reload();
  };

  const handleSkip = () => {
    localStorage.setItem(ONBOARDING_DISMISSED_KEY, "true");
    onClose();
  };

  const inputClass = `w-full border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#EC5B13] ${
    theme === "dark"
      ? "border-[#2A2A2A] bg-[#141414] text-white placeholder:text-white/35"
      : "border-[#d6d6d6] bg-white text-[#0D0D0D] placeholder:text-black/35"
  }`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="onboarding-title"
      aria-describedby="onboarding-description"
      onCancel={(event) => {
        event.preventDefault();
        handleSkip();
      }}
      onClose={onClose}
      className={`m-auto w-[min(720px,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto border p-0 shadow-2xl backdrop:bg-black/80 ${
        theme === "dark"
          ? "border-[#2A2A2A] bg-[#0D0D0D] text-white"
          : "border-[#d6d6d6] bg-white text-[#0D0D0D]"
      }`}
    >
      <div className="border-b border-[#EC5B13]/35 px-5 py-5 sm:px-7">
        <div className="flex items-start justify-between gap-5">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center border border-[#EC5B13]/50 bg-[#EC5B13]/10 text-[#EC5B13]">
              <Settings2 aria-hidden="true" className="size-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] font-bold uppercase text-[#EC5B13]">
                Workspace setup · Step {step + 1} of 3
              </p>
              <h2 id="onboarding-title" className="text-balance text-2xl font-black uppercase sm:text-3xl">
                Build your expansion workspace
              </h2>
              <p id="onboarding-description" className="mt-1 text-pretty text-sm opacity-70">
                Enter your operating details once. Expansion IQ will reload with your concept and market profile applied.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            aria-label="Skip onboarding for now"
            className="flex size-10 shrink-0 items-center justify-center border border-current/20 opacity-65 transition-colors hover:border-[#EC5B13] hover:text-[#EC5B13] hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#EC5B13]"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2" aria-label="Onboarding progress">
          {[0, 1, 2].map((index) => (
            <div key={index} className={`h-1 ${index <= step ? "bg-[#EC5B13]" : "bg-current/15"}`} />
          ))}
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (step < 2) handleNext();
          else handleComplete();
        }}
        className="p-5 sm:p-7"
      >
        {step === 0 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-xs font-black uppercase">
              Organization name
              <input
                autoFocus
                required
                value={profile.organizationName}
                onChange={(event) => updateField("organizationName", event.target.value)}
                className={inputClass}
                placeholder="Your company or operating group"
              />
            </label>
            <label className="grid gap-2 text-xs font-black uppercase">
              Your name
              <input
                required
                value={profile.operatorName}
                onChange={(event) => updateField("operatorName", event.target.value)}
                className={inputClass}
                placeholder="Workspace owner"
              />
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-xs font-black uppercase sm:col-span-2">
              Concept name
              <input
                autoFocus
                required
                value={profile.conceptName}
                onChange={(event) => updateField("conceptName", event.target.value)}
                className={inputClass}
                placeholder="The concept you are expanding"
              />
            </label>
            <label className="grid gap-2 text-xs font-black uppercase">
              Service model
              <input
                required
                value={profile.conceptType}
                onChange={(event) => updateField("conceptType", event.target.value)}
                className={inputClass}
                placeholder="Full service, fast casual, retail, or another model"
              />
            </label>
            <label className="grid gap-2 text-xs font-black uppercase">
              Cuisine or category
              <input
                required
                value={profile.cuisine}
                onChange={(event) => updateField("cuisine", event.target.value)}
                className={inputClass}
                placeholder="Cuisine or operating category"
              />
            </label>
            <label className="grid gap-2 text-xs font-black uppercase sm:col-span-2">
              Target customer
              <input
                required
                value={profile.targetMarket}
                onChange={(event) => updateField("targetMarket", event.target.value)}
                className={inputClass}
                placeholder="The customers this concept serves"
              />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-2 text-xs font-black uppercase sm:col-span-2">
              Primary expansion market
              <input
                autoFocus
                required
                value={profile.primaryMarket}
                onChange={(event) => updateField("primaryMarket", event.target.value)}
                className={inputClass}
                placeholder="City, state, or operating region"
              />
            </label>
            <label className="grid gap-2 text-xs font-black uppercase">
              Target unit size
              <input
                required
                value={profile.unitSize}
                onChange={(event) => updateField("unitSize", event.target.value)}
                className={inputClass}
                placeholder="Seats, square footage, or operating footprint"
              />
            </label>
            <label className="grid gap-2 text-xs font-black uppercase">
              Project budget
              <input
                required
                value={profile.budget}
                onChange={(event) => updateField("budget", event.target.value)}
                className={inputClass}
                placeholder="Target project investment"
              />
            </label>
            <label className="grid gap-2 text-xs font-black uppercase sm:col-span-2">
              Opening timeline
              <input
                required
                value={profile.timeline}
                onChange={(event) => updateField("timeline", event.target.value)}
                className={inputClass}
                placeholder="Target opening window"
              />
            </label>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-4 border-l-2 border-red-500 bg-red-500/10 px-3 py-2 text-sm text-red-500">
            {error}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-current/10 pt-5">
          <button
            type="button"
            onClick={handleSkip}
            className="text-xs font-bold uppercase opacity-60 hover:text-[#EC5B13] hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-[#EC5B13]"
          >
            Explore first
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep((current) => current - 1);
                }}
                className="inline-flex items-center gap-2 border border-current/25 px-4 py-2.5 text-xs font-black uppercase hover:border-[#EC5B13] focus:outline-none focus:ring-2 focus:ring-[#EC5B13]"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Back
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#EC5B13] px-4 py-2.5 text-xs font-black uppercase text-white hover:bg-[#c84b0d] focus:outline-none focus:ring-2 focus:ring-[#EC5B13] focus:ring-offset-2"
            >
              {step === 2 ? (
                <>
                  Apply and reload
                  <Check aria-hidden="true" className="size-4" />
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight aria-hidden="true" className="size-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}

export function shouldOpenOnboarding(): boolean {
  return !readOnboardingProfile() && localStorage.getItem(ONBOARDING_DISMISSED_KEY) !== "true";
}
