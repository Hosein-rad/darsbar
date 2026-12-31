"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  identifier,
  countdownStart,
  failureLimit,
} from "@/features/auth/policy";

function normalized(name: string) {
  return identifier(name)?.key ?? name.trim().normalize("NFC");
}

export function LoginFields({
  state,
  children,
  submit,
  message,
  timerLabel,
  locale,
}: {
  state?: { name: string; count: number; ms: number };
  children: ReactNode;
  submit: string;
  message: string;
  timerLabel: string;
  locale: string;
}) {
  const [name, setName] = useState(state?.name ?? "");
  const [ms, setMs] = useState(state?.ms ?? 0);
  useEffect(() => {
    if (!state) return;
    const end = Date.now() + state.ms;
    const interval = setInterval(() => {
      const left = Math.max(0, end - Date.now());
      setMs(left);
      if (!left) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [state]);
  const active = state && ms > 0 && normalized(name) === normalized(state.name);
  const seconds = Math.ceil(ms / 1000);
  const digits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  return (
    <div
      className="space-y-5"
      onChange={(event) => {
        const input = event.target;
        if (input instanceof HTMLInputElement && input.name === "username")
          setName(input.value);
      }}
    >
      {children}
      {message && (!state || active) && (
        <div className="text-red-800 dark:text-red-200">
          <p role="alert">
            {message} {active && state.count >= countdownStart && timerLabel}
          </p>
          {active && state.count >= countdownStart && (
            <bdi role="timer" dir="ltr" className="font-bold tabular-nums">
              {digits.format(Math.floor(seconds / 60))}:
              {digits.format(seconds % 60)}
            </bdi>
          )}
        </div>
      )}
      <button
        type="submit"
        disabled={active && state.count >= failureLimit}
        className="disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submit}
      </button>
    </div>
  );
}
