"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/context/store";
import { CITIES, GLOW } from "@/data/audience";

export function AuthForm({ onSuccess, intro }: { onSuccess: () => void; intro?: string }) {
  const { login, register } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState<string>("Pune");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result =
      mode === "login" ? await login(email, password) : await register({ name, email, password, phone, city });
    setBusy(false);
    if (result.ok) onSuccess();
    else setError(result.error);
  };

  return (
    <div>
      <div className="grid grid-cols-2 border border-border text-[11px] uppercase tracking-[0.14em]">
        {(["login", "register"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              setMode(value);
              setError("");
            }}
            className={`h-11 ${mode === value ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            {value === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>
      {intro && <p className="mt-4 text-sm text-muted-foreground">{intro}</p>}
      {mode === "register" && (
        <p className="mt-4 inline-flex items-center gap-2 bg-secondary/60 px-3 py-2 text-xs text-foreground">
          <Sparkles className="size-3.5 text-primary" /> Join today and receive {GLOW.welcomeBonus} Velmora Glow Points.
        </p>
      )}
      <form onSubmit={submit} className="mt-5 space-y-3">
        {mode === "register" && <AuthField label="Full name" value={name} onChange={setName} autoComplete="name" />}
        <AuthField label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <AuthField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
        {mode === "register" && (
          <div className="grid grid-cols-2 gap-3">
            <AuthField label="Phone" type="tel" value={phone} onChange={setPhone} autoComplete="tel" />
            <label className="block text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              City
              <select
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="mt-1.5 h-11 w-full border border-border bg-background px-3 text-sm normal-case tracking-normal text-foreground outline-none"
              >
                {CITIES.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>
        )}
        {error && <p className="text-xs text-[#9C3B4A]">{error}</p>}
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-none text-xs uppercase tracking-[0.14em]">
          {busy ? "One moment…" : mode === "login" ? "Sign in" : "Create my account"}
        </Button>
      </form>
    </div>
  );
}

function AuthField({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
      {label}
      <input
        required
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 h-11 w-full border border-border bg-background px-3 text-sm normal-case tracking-normal text-foreground outline-none focus:border-primary"
      />
    </label>
  );
}

export function AuthModal() {
  const router = useRouter();
  const { authOpen, authIntent, closeAuth } = useStore();

  useEffect(() => {
    if (!authOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAuth();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authOpen, closeAuth]);

  if (!authOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[oklch(15%_0.02_350_/_0.5)] px-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeAuth();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="relative w-full max-w-[440px] border border-border bg-background p-7 shadow-[0_24px_60px_oklch(25%_0.04_350_/_0.2)]"
      >
        <button
          type="button"
          aria-label="Close sign in"
          className="absolute right-3 top-3 inline-flex size-9 items-center justify-center text-muted-foreground hover:text-foreground"
          onClick={closeAuth}
        >
          <X className="size-4" />
        </button>
        <p className="eyebrow inline-flex items-center gap-2">
          <Lock className="size-3" /> Members checkout
        </p>
        <h2 id="auth-title" className="font-display mt-2 text-4xl leading-none">
          {authIntent === "checkout" ? "Sign in to order" : "Welcome to Velmora"}
        </h2>
        <div className="mt-6">
          <AuthForm
            intro={
              authIntent === "checkout"
                ? "Your bag is saved. Orders are placed by signed-in members so we can track delivery and add Glow Points."
                : undefined
            }
            onSuccess={() => {
              const intent = authIntent;
              closeAuth();
              if (intent === "checkout") router.push("/checkout");
            }}
          />
        </div>
      </div>
    </div>
  );
}
