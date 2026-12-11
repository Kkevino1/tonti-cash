import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, MailCheck, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/tc/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

type Mode = "connexion" | "inscription" | "oubli";
type Errors = Partial<Record<"name" | "email" | "password" | "confirm" | "accept" | "form", string>>;

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode: Mode } => ({
    mode: s["mode"] === "inscription" || s["mode"] === "oubli" ? s["mode"] : "connexion",
  }),
  head: () => ({
    meta: [
      { title: "Connexion et inscription | TONTI CASH" },
      { name: "description", content: "Connectez-vous ou créez votre compte TONTI CASH, version pilote en Côte d'Ivoire." },
      { property: "og:title", content: "Accéder à TONTI CASH" },
      { property: "og:description", content: "Connexion et création de compte TONTI CASH." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const configOk = Boolean(import.meta.env["VITE_SUPABASE_URL"] && import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"]);

function translate(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login")) return "E-mail ou mot de passe incorrect.";
  if (m.includes("not confirmed") || m.includes("confirm")) return "Votre adresse e-mail n'est pas encore confirmée. Ouvrez le lien reçu par e-mail.";
  if (m.includes("already registered") || m.includes("already exists")) return "Un compte existe déjà avec cet e-mail. Connectez-vous plutôt.";
  if (m.includes("rate limit") || m.includes("too many")) return "Trop de tentatives. Patientez quelques minutes puis réessayez.";
  if (m.includes("pwned") || m.includes("weak") || m.includes("leaked")) return "Ce mot de passe est trop faible ou déjà exposé. Choisissez-en un autre.";
  if (m.includes("fetch") || m.includes("network")) return "Connexion au serveur impossible. Vérifiez votre réseau internet.";
  return "Une erreur est survenue. Réessayez dans un instant.";
}

function PasswordField({ id, label, value, onChange, error, autoComplete, extra }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string | undefined; autoComplete: string; extra?: React.ReactNode;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between"><Label htmlFor={id}>{label}</Label>{extra}</div>
      <div className="relative">
        <Input id={id} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className="h-12 pr-12 text-base" />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground hover:text-foreground">
          {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      </div>
      {error && <p id={`${id}-err`} className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accept, setAccept] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (!configOk) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/tableau-de-bord" });
    });
  }, [navigate]);

  useEffect(() => { setErrors({}); setSent(null); setPassword(""); setConfirm(""); }, [mode]);

  function validate(): Errors {
    const e: Errors = {};
    const mail = email.trim();
    if (!mail) e.email = "Indiquez votre adresse e-mail.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) || mail.length > 255) e.email = "Adresse e-mail invalide (ex. : awa.kone@exemple.ci).";
    if (mode === "connexion" && !password) e.password = "Indiquez votre mot de passe.";
    if (mode === "inscription") {
      if (name.trim().length < 2) e.name = "Indiquez votre nom complet.";
      else if (name.trim().length > 100) e.name = "Le nom est trop long (100 caractères maximum).";
      if (password.length < 8) e.password = "Au moins 8 caractères.";
      else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) e.password = "Utilisez au moins une lettre et un chiffre.";
      if (confirm !== password) e.confirm = "Les deux mots de passe ne correspondent pas.";
      if (!accept) e.accept = "Vous devez accepter les conditions pour continuer.";
    }
    return e;
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    if (!configOk) return setErrors({ form: "Le service de connexion n'est pas configuré." });
    setLoading(true);
    const mail = email.trim().toLowerCase();
    try {
      if (mode === "connexion") {
        const { error } = await supabase.auth.signInWithPassword({ email: mail, password });
        if (error) throw error;
        toast.success("Connexion réussie. Bienvenue !");
        navigate({ to: "/tableau-de-bord" });
      } else if (mode === "inscription") {
        const { data, error } = await supabase.auth.signUp({
          email: mail, password,
          options: { emailRedirectTo: window.location.origin + "/tableau-de-bord", data: { full_name: name.trim() } },
        });
        if (error) throw error;
        if (data.session) navigate({ to: "/tableau-de-bord" });
        else setSent(`Un e-mail de confirmation a été envoyé à ${mail}. Cliquez sur le lien pour activer votre compte.`);
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: window.location.origin + "/reinitialiser" });
        if (error) throw error;
        setSent("Si un compte existe pour cet e-mail, un lien de réinitialisation vient d'être envoyé.");
      }
    } catch (err) {
      setErrors({ form: translate(err instanceof Error ? err.message : "") });
    } finally {
      setLoading(false);
    }
  }

  const titles: Record<Mode, string> = { connexion: "Connexion", inscription: "Créer un compte", oubli: "Mot de passe oublié" };
  const subtitles: Record<Mode, string> = {
    connexion: "Retrouvez vos groupes et vos cotisations.",
    inscription: "Rejoignez la version pilote en Côte d'Ivoire.",
    oubli: "Recevez un lien pour choisir un nouveau mot de passe.",
  };

  return (
    <div className="grid min-h-[calc(100vh-32px)] md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-hero pattern-dots p-10 text-primary-foreground md:flex">
        <Logo light />
        <div>
          <h2 className="text-3xl font-bold">Des règles claires.<br />Un suivi transparent.</h2>
          <p className="mt-3 max-w-sm text-primary-foreground/75">Aucun rendement promis. Aucun recrutement exigé. Votre mot de passe n'est jamais stocké en clair.</p>
        </div>
        <p className="text-xs text-primary-foreground/60">Version démo — aucun paiement réel n'est effectué.</p>
      </div>
      <div className="flex justify-center px-5 py-8 md:items-center md:py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 md:hidden"><Logo /></div>

          {mode !== "oubli" && !sent && (
            <div role="tablist" className="mb-6 grid grid-cols-2 rounded-xl bg-muted p-1">
              {(["connexion", "inscription"] as const).map((m) => (
                <Link key={m} to="/auth" search={{ mode: m }} role="tab" aria-selected={mode === m}
                  className={`rounded-lg py-2.5 text-center text-sm font-semibold transition ${mode === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
                  {m === "connexion" ? "Connexion" : "Inscription"}
                </Link>
              ))}
            </div>
          )}

          <h1 className="text-2xl font-bold">{titles[mode]}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitles[mode]}</p>

          {!configOk && (
            <div role="alert" className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              Configuration manquante : renseignez les variables publiques <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> (clé publique uniquement, jamais la clé service_role).
            </div>
          )}

          {sent ? (
            <div className="mt-6 rounded-2xl border border-border bg-card p-6 text-center shadow-card">
              <MailCheck className="mx-auto size-8 text-accent" />
              <p className="mt-3 text-sm">{sent}</p>
              <Button variant="link" asChild><Link to="/auth" search={{ mode: "connexion" }}>Retour à la connexion</Link></Button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              {mode === "inscription" && (
                <div className="space-y-1.5">
                  <Label htmlFor="name">Nom complet</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Awa Koné" aria-invalid={!!errors.name} className="h-12 text-base" />
                  {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="vous@exemple.ci" aria-invalid={!!errors.email} className="h-12 text-base" />
                {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
              </div>
              {mode !== "oubli" && (
                <PasswordField id="pw" label="Mot de passe" value={password} onChange={setPassword} error={errors.password}
                  autoComplete={mode === "inscription" ? "new-password" : "current-password"}
                  extra={mode === "connexion" ? <Link to="/auth" search={{ mode: "oubli" }} className="text-sm font-medium text-primary hover:underline">Mot de passe oublié ?</Link> : null} />
              )}
              {mode === "inscription" && (
                <>
                  <p className="-mt-2 text-xs text-muted-foreground">8 caractères minimum, avec au moins une lettre et un chiffre.</p>
                  <PasswordField id="pw2" label="Confirmer le mot de passe" value={confirm} onChange={setConfirm} error={errors.confirm} autoComplete="new-password" />
                  <div>
                    <label className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Checkbox checked={accept} onCheckedChange={(v) => setAccept(v === true)} className="mt-0.5" />
                      <span>J'accepte les <Link to="/conditions" className="text-primary underline">conditions</Link> et j'ai lu l'<Link to="/risques" className="text-primary underline">avertissement de risque</Link>.</span>
                    </label>
                    {errors.accept && <p className="mt-1 text-sm text-destructive">{errors.accept}</p>}
                  </div>
                </>
              )}
              {errors.form && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{errors.form}</p>}
              <Button type="submit" className="h-12 w-full text-base" disabled={loading}>
                {loading ? "Patientez…" : mode === "connexion" ? "Se connecter" : mode === "inscription" ? "Créer mon compte" : "Envoyer le lien"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                {mode === "oubli" ? <Link to="/auth" search={{ mode: "connexion" }} className="font-medium text-primary">← Retour à la connexion</Link>
                  : mode === "inscription" ? <>Déjà inscrit ? <Link to="/auth" search={{ mode: "connexion" }} className="font-medium text-primary">Se connecter</Link></>
                  : <>Pas encore de compte ? <Link to="/auth" search={{ mode: "inscription" }} className="font-medium text-primary">S'inscrire</Link></>}
              </p>
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="size-3.5" /> Version démo — aucun paiement réel.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
