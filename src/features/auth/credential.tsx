"use client";
import { useState } from "react";

export function Credential({
  staff,
  pin,
  password,
}: {
  staff: string;
  pin: string;
  password: string;
}) {
  const [privileged, setPrivileged] = useState(false);
  return (
    <>
      <label className="block">
        {privileged ? password : pin}
        <input
          key={String(privileged)}
          className="field"
          name="password"
          dir="ltr"
          type="password"
          autoComplete="current-password"
          inputMode={privileged ? "text" : "numeric"}
          maxLength={privileged ? 128 : 6}
          required
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="size-5 accent-violet-600"
          checked={privileged}
          onChange={(event) => setPrivileged(event.target.checked)}
        />
        {staff}
      </label>
    </>
  );
}
