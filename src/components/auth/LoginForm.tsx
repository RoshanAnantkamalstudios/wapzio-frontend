/* eslint-disable react-hooks/set-state-in-effect */
import { ROUTES } from "@/src/constants/route";
import AuthPanelBackdrop from "@/src/components/auth/common/AuthPanelBackdrop";
import { STORAGE_KEYS } from "@/src/constants/storageKeys";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { useGetIsDemoModeQuery, useGetRolesQuery, useInitiateLoginMutation, useResendLoginOtpMutation } from "@/src/redux/api/authApi";
import { useLazyGetWorkspacesQuery } from "@/src/redux/api/workspaceApi";
import { useAppSelector } from "@/src/redux/hooks";
import { useHydrated } from "@/src/hooks/useHydrated";
import { getStorage } from "@/src/utils";
import { getRecaptchaToken } from "@/src/utils/recaptcha";
import { trackLogin } from "@/src/lib/analytics";
import { useFormAnalytics } from "@/src/hooks/useFormAnalytics";
import { Label } from "@radix-ui/react-label";
import { Eye, EyeOff, Lock, Mail, MessageSquare, Shield, ShieldCheck, TrendingUp, User, Users } from "lucide-react";
import { getSession, signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { DynamicLogo } from "./common/DynamicLogo";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { AuthControls } from "./common/AuthControls";

// Only ever forwarded to the workspace picker, never used as a generic open
// redirect — an attacker-crafted callbackUrl pointing off-site would otherwise
// let a login link send a signed-in user anywhere.
const isSafeCallbackUrl = (url: string | null): url is string => !!url && url.startsWith("/oauth/consent");

export const LoginPage = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const [getWorkspaces] = useLazyGetWorkspacesQuery();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleType, setRoleType] = useState<"user" | "agent">("user");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  // Set when the previous session was revoked (single-session enforcement) and the app bounced back here
  const [sessionEndedNotice, setSessionEndedNotice] = useState("");

  // Login email-OTP step (AiSensy-style two-step login)
  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [otp, setOtp] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [initiateLogin] = useInitiateLoginMutation();
  const [resendLoginOtp, { isLoading: isResending }] = useResendLoginOtpMutation();

  const { onFieldInteraction, onSubmitSuccess, onSubmitError } = useFormAnalytics({
    formId: "auth_login_form",
    formName: "User Login Form",
    formDestination: "/auth/login",
  });

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);
  const { data: demoModeRes } = useGetIsDemoModeQuery();
  const isDemoMode = demoModeRes?.is_demo_mode ?? false;
  const { authRedirectField } = useAppSelector((state) => state.auth);
  const { allow_user_signup } = useAppSelector((state) => state.setting);
  const hydrated = useHydrated();

  const { data: rolesRes } = useGetRolesQuery();
  const roles = rolesRes?.data?.roles || [];

  const { authPageSetup } = useAppSelector((state) => state.setting);
  const authContent = authPageSetup?.login_page;
  const isAuthSetupLoading = !authPageSetup;

  // Fallback content
  const content = {
    title: authContent?.title || t("welcome_back"),
    subtitle: authContent?.subtitle || t("sign_in_description"),
    button_text: authContent?.button_text || t("sign_in"),
    forgot_password_text: authContent?.forgot_password_text || t("forgot_password"),
    signup_text: authContent?.signup_text || t("new_to_platform"),
    signup_link_text: authContent?.signup_link_text || t("create_account"),
    side_panel: {
      title: authContent?.side_panel?.title || t("streamline_communications"),
      description: authContent?.side_panel?.description || t("powerful_tools_description"),
      bullets: authContent?.side_panel?.bullets || [
        { title: t("active_users"), points: [] },
        { title: t("messages_sent"), points: [] },
        { title: t("uptime"), points: [] },
        { title: t("bank_security"), points: [] },
      ],
      footer: authContent?.side_panel?.footer || [],
    },
  };

  const userRole = roles.find((r) => r.name.toLowerCase() === "user");
  const agentRole = roles.find((r) => r.name.toLowerCase() === "agent");

  useEffect(() => {
    setEmail(authRedirectField);
  }, [authRedirectField]);

  // Explain why the user landed back on the login screen (one active session per account)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const reason = params.get("session_ended");
    if (!reason) return;

    const notices: Record<string, string> = {
      concurrent_login: t("session_ended_concurrent_login", "You were signed out because this account was signed in on another device. Only one active session is allowed at a time."),
      password_changed: t("session_ended_password_changed", "Your password was changed. Please sign in again."),
      impersonation: t("session_ended_impersonation", "An administrator has taken over this account session."),
      admin_revoke: t("session_ended_admin_revoke", "Your session was ended by an administrator."),
      account_blocked: t("session_ended_account_blocked", "This account has been blocked. Please contact support."),
      workspace_closed: t("session_ended_workspace_closed", "The account this login belongs to has been blocked. Please contact your account owner or support."),
    };

    setSessionEndedNotice(notices[reason] || t("session_ended_generic", "Your session has ended. Please sign in again."));

    params.delete("session_ended");
    const query = params.toString();
    window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [t]);

  useEffect(() => {
    const storage = getStorage();
    const rememberMeEnabled = storage.getItem(STORAGE_KEYS.REMEMBER_ME);
    if (rememberMeEnabled === true || rememberMeEnabled === "true") {
      setRememberMe(true);
      const savedEmail = storage.getItem(STORAGE_KEYS.REMEMBER_EMAIL);
      const savedPassword = storage.getItem(STORAGE_KEYS.REMEMBER_PASSWORD);
      const savedRole = storage.getItem(STORAGE_KEYS.REMEMBER_ROLE);

      if (savedEmail) setEmail(savedEmail);
      if (savedPassword) {
        try {
          setPassword(atob(savedPassword));
        } catch {
          setPassword(savedPassword);
        }
      }
      if (savedRole === "user" || savedRole === "agent") setRoleType(savedRole);
    }
  }, []);

  // Final step: establish the NextAuth session (backend re-checks password and, when provided, the OTP)
  const completeLogin = async (otpValue?: string) => {
    setIsLoading(true);
    setError("");

    const selectedRoleId = roleType === "user" ? userRole?._id : agentRole?._id;

    if (!selectedRoleId) {
      setError("Role information not loaded yet. Please try again.");
      setIsLoading(false);
      return;
    }

    const result = await signIn("credentials", {
      email,
      password,
      role: selectedRoleId,
      ...(otpValue ? { otp: otpValue } : {}),
      redirect: false,
    });

    if (result?.error) {
      onSubmitError(result?.error, "credentials");
      setError(result?.error);
      setIsLoading(false);
      return;
    }

    // Past this point the session exists, so this is the one place that knows a
    // login actually succeeded. getSession() is read from the just-set cookie
    // (no network round trip) purely to attach the account id; a failure here
    // must never block the redirect, hence the catch-and-continue.
    try {
      const session = await getSession();
      onSubmitSuccess({ method: otpValue ? "otp" : "credentials", role: roleType });
      trackLogin({
        method: otpValue ? "otp" : "credentials",
        role: roleType,
        userId: session?.user?.id,
      });
    } catch {
      onSubmitSuccess({ method: otpValue ? "otp" : "credentials", role: roleType });
      trackLogin({ method: otpValue ? "otp" : "credentials", role: roleType });
    }

    const storage = getStorage();
    if (rememberMe) {
      storage.setItem(STORAGE_KEYS.REMEMBER_ME, true);
      storage.setItem(STORAGE_KEYS.REMEMBER_EMAIL, email);
      storage.setItem(STORAGE_KEYS.REMEMBER_PASSWORD, btoa(password));
      storage.setItem(STORAGE_KEYS.REMEMBER_ROLE, roleType);
    } else {
      storage.removeItem(STORAGE_KEYS.REMEMBER_ME);
      storage.removeItem(STORAGE_KEYS.REMEMBER_EMAIL);
      storage.removeItem(STORAGE_KEYS.REMEMBER_PASSWORD);
      storage.removeItem(STORAGE_KEYS.REMEMBER_ROLE);
    }

    try {
      const workspacesRes = await getWorkspaces().unwrap();
      const workspaces = workspacesRes.data || [];

      if (roleType === "user" && workspaces.length === 0) {
        // Business profile never completed — force the setup step (form works via session, no token needed)
        router.push(ROUTES.BusinessRegistration);
      } else {
        router.push(
          `${ROUTES.Workspace}?login_success=true${isSafeCallbackUrl(callbackUrl) ? `&callback_url=${encodeURIComponent(callbackUrl)}` : ""}`
        );
      }
    } catch {
      router.push(
        `${ROUTES.Workspace}?login_success=true${isSafeCallbackUrl(callbackUrl) ? `&callback_url=${encodeURIComponent(callbackUrl)}` : ""}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1: verify password on the backend; it emails an OTP and tells us to show the OTP screen
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const selectedRoleId = roleType === "user" ? userRole?._id : agentRole?._id;

    if (!selectedRoleId) {
      const roleErr = "Role information not loaded yet. Please try again.";
      onSubmitError(roleErr);
      setError(roleErr);
      setIsLoading(false);
      return;
    }

    try {
      const recaptcha_token = await getRecaptchaToken("login");
      const res = await initiateLogin({ identifier: email, password, role_id: selectedRoleId, recaptcha_token }).unwrap();

      if (res.otp_required) {
        setOtpEmail(res.email || email);
        setDemoOtp(res.demo_otp || null);
        setOtp("");
        setStep("otp");
        setResendCooldown(60);
        setIsLoading(false);
        return;
      }

      // OTP gate disabled or email delivery unavailable — backend already allowed direct login
      await completeLogin();
    } catch (err) {
      const apiError = err as { data?: { message?: string } };
      const errMsg = apiError?.data?.message || "Failed to login";
      onSubmitError(errMsg);
      setError(errMsg);
      setIsLoading(false);
    }
  };

  // Step 2: submit the OTP together with the credentials to get the session
  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Please enter the 6-digit code");
      return;
    }
    await completeLogin(otp);
  };

  const handleResendOtp = async () => {
    try {
      setError("");
      const res = await resendLoginOtp({ email: otpEmail }).unwrap();
      setDemoOtp(res.demo_otp || null);
      setResendCooldown(60);
    } catch (err) {
      const apiError = err as { data?: { message?: string } };
      setError(apiError?.data?.message || "Failed to resend code");
    }
  };

  const handleBackToLogin = () => {
    setStep("credentials");
    setOtp("");
    setDemoOtp(null);
    setError("");
  };

  const maskEmail = (val: string) => {
    const [local, domain] = val.split("@");
    if (!domain) return val;
    return `${local.slice(0, 2)}***@${domain}`;
  };

  const onNavigateToRegister = () => {
    router.push(ROUTES.SignUp);
  };

  const onNavigateToForgetPass = () => {
    router.push(ROUTES.ForgotPassword);
  };

  const fillDemoCredentials = () => {
    setEmail(demoModeRes?.demo_user_email || "john@example.com");
    setPassword(demoModeRes?.demo_user_password || "123456789");
    setRoleType("user");
  };

  const fillAgentCredentials = () => {
    setEmail(demoModeRes?.demo_agent_email || "jack@example.com");
    setPassword(demoModeRes?.demo_agent_password || "123456789");
    setRoleType("agent");
  };

  const features = content.side_panel.bullets.map((bullet, index) => {
    const icons = [Users, MessageSquare, TrendingUp, Shield];
    const colors = ["bg-primary", "bg-blue-500", "bg-purple-500", "bg-orange-500"];
    return {
      icon: icons[index % icons.length],
      label: bullet.title,
      color: colors[index % colors.length],
    };
  });

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-100 via-white-50 to-primary/5 flex items-center dark:bg-none dark:bg-(--page-body-bg) justify-center p-4 relative overflow-hidden">
      <AuthControls />
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[var(--primary-opacity-30)]/30 dark:bg-primary/15 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-200/30 dark:bg-blue-600/15 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-md lg:max-w-6xl">
        <div className="grid lg:grid-cols-2 gap-0 items-center">
          <div className="hidden lg:flex flex-col justify-center p-12 bg-linear-to-br from-emerald-600 via-emerald-700 to-teal-800 h-full rounded-tr-none rounded-br-none rounded-3xl relative overflow-hidden min-h-175">
            <AuthPanelBackdrop
              imageUrl={authContent?.side_panel?.image_url}
              overlay={authContent?.side_panel?.image_overlay}
              gradientClass="bg-linear-to-br from-emerald-600 via-emerald-700 to-teal-800"
            />
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 rounded-full -ml-40 -mb-40"></div>
            <div className="absolute top-1/2 right-10 w-2 h-32 bg-white/10 rotate-12"></div>
            <div className="absolute top-1/3 left-10 w-2 h-24 bg-white/10 -rotate-12"></div>

            <div className="relative z-10 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <DynamicLogo logoType="dark" />
                </div>
                <h2 className="text-4xl text-white mt-8 leading-tight">
                  {isAuthSetupLoading ? (
                    <div className="space-y-2">
                      <Skeleton className="h-10 w-3/4 bg-white/20" />
                      <Skeleton className="h-10 w-1/2 bg-white/20" />
                    </div>
                  ) : (
                    content.side_panel.title
                  )}
                </h2>
                <div className="text-white/70 text-lg">{isAuthSetupLoading ? <Skeleton className="h-6 w-full bg-white/20" /> : content.side_panel.description}</div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-8">
                {isAuthSetupLoading
                  ? Array(4)
                    .fill(0)
                    .map((_, i) => (
                      <div key={i} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-4 transition-all duration-300">
                        <Skeleton className="w-10 h-10 rounded-lg bg-white/20 mb-3" />
                        <Skeleton className="h-4 w-20 bg-white/20" />
                      </div>
                    ))
                  : features.map((feature, index) => {
                    const Icon = feature.icon;
                    return (
                      <div key={index} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg p-4 hover:bg-white/15 transition-all duration-300 hover:-translate-y-1">
                        <div className={`w-10 h-10 ${feature.color} rounded-lg flex items-center justify-center mb-3`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <p className="text-white text-sm font-medium">{feature.label}</p>
                        {content.side_panel.bullets[index]?.points.map((point, pIndex) => (
                          <p key={pIndex} className="text-[var(--primary-opacity-20)] text-xs mt-1">
                            {point}
                          </p>
                        ))}
                      </div>
                    );
                  })}
              </div>

              {/* content.side_panel.footer comes from authPageSetup, which redux
                  receives from DynamicSettingsProvider's effect — same pre-hydration
                  timing hazard as allow_user_signup below, and it adds/removes a
                  grid rather than swapping text, so it needs the same guard. */}
              {hydrated && content.side_panel.footer.length > 0 && (
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                  {content.side_panel.footer.map((item, index) => (
                    <div key={index} className="space-y-1">
                      <p className="text-white text-xl font-bold">{item.title}</p>
                      <p className="text-[var(--primary-opacity-20)] text-xs opacity-80">{item.points[0]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-(--card-color) rounded-3xl lg:rounded-l-none lg:rounded-r-3xl shadow-2xl p-4 sm:p-12 min-h-175 flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-br from-primary/20 to-primary/10 dark:from-primary/30 dark:to-primary/20 opacity-50 dark:opacity-100 rounded-bl-full"></div>
            <div className="relative z-10 max-w-md mx-auto w-full">
              <div className="lg:hidden flex items-center gap-3 mb-8">
                <DynamicLogo logoType="light" width={140} height={40} className="h-10 w-auto object-contain" skeletonClassName="h-10 w-32" />
              </div>
              <div className="mb-8">
                <h2 className="text-3xl text-slate-900 dark:text-white font-bold mb-2">{isAuthSetupLoading ? <Skeleton className="h-9 w-48" /> : content.title}</h2>
                <div className="text-slate-500 dark:text-slate-400">{isAuthSetupLoading ? <Skeleton className="h-5 w-64" /> : content.subtitle}</div>
              </div>

              {sessionEndedNotice && <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-700 rounded-lg text-sm dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-400">{sessionEndedNotice}</div>}

              {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{error}</div>}

              {step === "otp" ? (
                <form onSubmit={handleOtpSubmit} className="space-y-5">
                  <div className="flex flex-col items-center text-center space-y-2 mb-2">
                    <div className="w-14 h-14 rounded-2xl bg-(--light-primary) dark:bg-(--page-body-bg) flex items-center justify-center">
                      <ShieldCheck className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">{t("verify_your_login", "Verify your login")}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {t("login_otp_sent_to", "We sent a 6-digit code to")}{" "}
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{maskEmail(otpEmail)}</span>
                    </p>
                  </div>

                  {demoOtp && (
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-sm text-center dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-400">
                      {t("demo_otp_hint", "Demo mode — your code is")}: <span className="font-bold tracking-widest">{demoOtp}</span>
                    </div>
                  )}

                  <div className="space-y-2 flex flex-col">
                    <Label htmlFor="login-otp" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t("verification_code", "Verification code")}
                    </Label>
                    <Input
                      id="login-otp"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      placeholder="••••••"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                      className="h-13 text-center text-2xl tracking-[0.5em] font-bold bg-(--input-color) dark:bg-(--page-body-bg) border border-(--input-border-color) focus:border-primary rounded-lg"
                      autoFocus
                      required
                    />
                  </div>

                  <Button type="submit" className="px-4.5 py-5 h-13 bg-primary hover:to-teal-700 text-white rounded-lg shadow-lg shadow-emerald-500/30 transition-all w-full text-sm font-semibold mb-0!" disabled={isLoading || otp.length !== 6}>
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        {t("verifying", "Verifying...")}
                      </div>
                    ) : (
                      t("verify_and_sign_in", "Verify & Sign In")
                    )}
                  </Button>

                  <div className="flex items-center justify-between text-sm">
                    <Button type="button" onClick={handleBackToLogin} className="bg-transparent hover:bg-transparent p-0 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                      {t("back_to_login", "Back to login")}
                    </Button>
                    {resendCooldown > 0 ? (
                      <span className="text-slate-400">
                        {t("resend_code_in", "Resend code in")} {resendCooldown}s
                      </span>
                    ) : (
                      <Button type="button" onClick={handleResendOtp} disabled={isResending} className="bg-transparent hover:bg-transparent p-0 font-semibold text-primary hover:text-emerald-700">
                        {isResending ? t("sending", "Sending...") : t("resend_code", "Resend code")}
                      </Button>
                    )}
                  </div>
                </form>
              ) : (
                <>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-3 flex flex-col">
                  <Label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("select_role", "Choose your workspace")}</Label>
                  <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 dark:bg-(--page-body-bg) rounded-xl relative">
                    <Button type="button" onClick={() => setRoleType("user")} className={`relative z-10! flex items-center justify-center gap-2! py-2.5! rounded-lg! text-sm! font-medium! transition-all duration-300 ${roleType === "user" ? "text-primary! dark:text-primary! bg-white! dark:bg-(--card-color)! shadow-sm!" : "text-slate-500! dark:text-slate-400! bg-[unset]! hover:text-slate-700! dark:hover:text-slate-300!"}`}>
                      <User className={`w-4 h-4 transition-transform duration-300 ${roleType === "user" ? "scale-110" : "scale-100"}`} />
                      User
                    </Button>
                    <Button type="button" onClick={() => setRoleType("agent")} className={`relative z-10! flex items-center justify-center gap-2! py-2.5! rounded-lg! text-sm! font-medium! transition-all duration-300 ${roleType === "agent" ? "  bg-white! text-violet-700! dark:bg-(--card-color)! dark:text-violet-400! shadow-sm!" : "text-slate-500! dark:text-slate-400! bg-[unset]! hover:text-slate-700! dark:hover:text-slate-300!"}`}>
                      <ShieldCheck className={`w-4 h-4 transition-transform duration-300 ${roleType === "agent" ? "scale-110" : "scale-100"}`} />
                      Agent
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 flex flex-col">
                  <Label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t("email_address")}
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 transition-colors" />
                    <Input
                      id="email"
                      type="email"
                      placeholder={t("email_placeholder")}
                      value={email}
                      onChange={(e) => {
                        onFieldInteraction("email");
                        setEmail(e.target.value);
                      }}
                      className="pl-12 h-11 bg-(--input-color) dark:bg-(--page-body-bg) border border-(--input-border-color) focus:border-primary rounded-lg text-base"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2 flex flex-col">
                  <Label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t("password")}
                  </Label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 transition-colors" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder={t("password_placeholder")}
                      value={password}
                      onChange={(e) => {
                        onFieldInteraction("password");
                        setPassword(e.target.value);
                      }}
                      className="pl-12 pr-12 bg-(--input-color) dark:bg-(--page-body-bg) h-11 border border-(--input-border-color) focus:border-primary rounded-lg text-base"
                      required
                    />
                    <Button type="button" onClick={() => setShowPassword(!showPassword)} className="bg-transparent hover:bg-transparent absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </Button>
                  </div>
                </div>

                <div className="flex items-center flex-wrap justify-between">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="remember" className="flex items-center gap-2 cursor-pointer select-none">
                      <span className="relative inline-flex items-center justify-center">
                        <Input type="checkbox" id="remember" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="sr-only peer" />
                        <span className={`w-4.5 h-4.5 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${rememberMe ? "bg-primary border-primary" : "bg-white border-slate-300 dark:bg-slate-700 dark:border-slate-500"}`}>
                          {rememberMe && (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 10" className="w-3 h-3 fill-none stroke-white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="1.5,5 4.5,8 10.5,1.5" />
                            </svg>
                          )}
                        </span>
                      </span>
                      <span className="text-sm text-slate-600 dark:text-slate-400">{t("keep_signed_in")}</span>
                    </Label>
                  </div>
                  <Button type="button" onClick={onNavigateToForgetPass} className="bg-transparent hover:bg-transparent text-sm font-medium text-primary hover:text-primary transition-colors">
                    {isAuthSetupLoading ? <Skeleton className="h-4 w-24" /> : content.forgot_password_text}
                  </Button>
                </div>

                <Button type="submit" className="px-4.5 py-5 h-13 bg-primary hover:bg-primary text-white rounded-lg shadow-lg shadow-primary/30 transition-all w-full text-sm font-semibold mb-0!" disabled={isLoading || isAuthSetupLoading}>
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {t("signing_in")}
                    </div>
                  ) : isAuthSetupLoading ? (
                    <Skeleton className="h-5 w-20 bg-white/20 mx-auto" />
                  ) : (
                    content.button_text
                  )}
                </Button>

                {/* isDemoMode resolves from an RTK Query result, so it is false in
                    the server HTML and may flip before this subtree hydrates. */}
                {hydrated && isDemoMode && (
                  <>
                    <div className="relative my-8">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-white dark:bg-(--card-color) text-slate-500 dark:text-slate-400">{t("or_continue_with")}</span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="flex-1 p-3 bg-(--light-primary) rounded-lg border border-primary-opacity-20 justify-center flex cursor-pointer dark:bg-transparent dark:border-(--card-border-color)" onClick={fillDemoCredentials}>
                        <p className="text-sm font-semibold text-primary dark:text-gray-400">Demo User</p>
                      </div>
                      <div className="flex-1 p-3 bg-violet-500/10 text-violet-500 rounded-lg border border-violet-200 justify-center flex cursor-pointer dark:bg-transparent dark:border-(--card-border-color)" onClick={fillAgentCredentials}>
                        <p className="text-sm font-semibold text-violet-500 dark:text-gray-400">Demo Agent</p>
                      </div>
                    </div>
                  </>
                )}
              </form>

              {/* Gated on hydration as well as the setting: allow_user_signup is
                  false until settings load, so this block is absent from the
                  server HTML and present on the client, which changes the DOM
                  structure rather than just its text and trips hydration. */}
              {hydrated && allow_user_signup && (
                <div className="mt-8 text-center">
                  <div className="text-slate-600 dark:text-slate-400">
                    {isAuthSetupLoading ? <Skeleton className="h-4 w-32 inline-block mr-2" /> : content.signup_text}{" "}
                    <Button onClick={onNavigateToRegister} className="p-0 bg-transparent hover:bg-transparent font-semibold text-primary hover:text-primary transition-colors">
                      {isAuthSetupLoading ? <Skeleton className="h-4 w-24 inline-block" /> : content.signup_link_text}
                    </Button>
                  </div>
                </div>
              )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
