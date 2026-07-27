import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin-Anmeldung",
  robots: { index: false },
};

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="text-2xl font-semibold">Admin-Anmeldung</h1>
      <p className="mt-2 text-sm text-muted">
        Zugang zum Solarkon-Adminbereich. Im Entwicklungsmodus finden Sie das
        Passwort in Ihrer .env.local.
      </p>
      <div className="mt-6">
        <LoginForm />
      </div>
    </div>
  );
}
