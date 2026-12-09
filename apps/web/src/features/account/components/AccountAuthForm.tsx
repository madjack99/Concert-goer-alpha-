import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AccountMode } from "../hooks/useAccount";

type AccountAuthFormProps = {
  mode: AccountMode;
  email: string;
  password: string;
  busy: boolean;
  onModeChange: (mode: AccountMode) => void;
  onEmailChange: (email: string) => void;
  onPasswordChange: (password: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function AccountAuthForm({
  mode,
  email,
  password,
  busy,
  onModeChange,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: AccountAuthFormProps) {
  return (
    <>
      <div className="mb-4 flex gap-2" role="group" aria-label="Account action">
        <Button
          type="button"
          variant={mode === "register" ? "default" : "outline"}
          className={mode === "register" ? "bg-fuchsia-300 text-slate-950" : ""}
          onClick={() => onModeChange("register")}
        >
          Create account
        </Button>
        <Button
          type="button"
          variant={mode === "login" ? "default" : "outline"}
          className={mode === "login" ? "bg-fuchsia-300 text-slate-950" : ""}
          onClick={() => onModeChange("login")}
        >
          Sign in
        </Button>
      </div>

      <form className="space-y-3" onSubmit={onSubmit}>
        <div>
          <label htmlFor="account-email" className="mb-2 block text-sm font-medium text-slate-200">
            Email
          </label>
          <Input
            id="account-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label
            htmlFor="account-password"
            className="mb-2 block text-sm font-medium text-slate-200"
          >
            Password
          </label>
          <Input
            id="account-password"
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            minLength={mode === "register" ? 10 : undefined}
            required
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            placeholder={mode === "register" ? "At least 10 characters" : "Your password"}
          />
        </div>
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"}
        </Button>
      </form>
    </>
  );
}
