"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { getIsLoggedIn, setLoggedIn, subscribeAuth } from "@/features/auth/auth-session";
import { NEW_MEMBER_DEMO_ACCOUNT, seedDemoProfileIfNeeded } from "@/features/auth/demo-accounts";
import { BrandLogo } from "@/components/brand-logo";
import {
  BdFlagIcon,
  CloseIcon,
  EyeClosedIcon,
  EyeOpenIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
} from "@/components/icons";

const land =
  "motion-safe:animate-[cb-land-in_0.42s_ease-out_both] motion-reduce:animate-none";

type DropdownOption = {
  value: string;
  label: string;
};

type DobSelectProps = {
  placeholder: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  fieldId?: string;
  onHover?: (
    fieldId: string,
    event: React.MouseEvent<HTMLButtonElement> | React.FocusEvent<HTMLButtonElement>,
  ) => void;
  onHide?: () => void;
  minTypeaheadLength?: number;
  typeaheadPattern?: RegExp;
  disabled?: boolean;
  onMouseEnter?: (event: React.MouseEvent) => void;
  onMouseLeave?: () => void;
  onMouseMove?: (event: React.MouseEvent) => void;
};

function DobSelect({
  placeholder,
  value,
  options,
  onChange,
  fieldId,
  onHover,
  onHide,
  minTypeaheadLength = 1,
  typeaheadPattern,
  disabled = false,
  onMouseEnter,
  onMouseLeave,
  onMouseMove,
}: DobSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchBufferRef = useRef("");
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const selectedLabel = options.find((option) => option.value === value)?.label;

  const runTypeahead = (typedChar: string) => {
    if (typeaheadPattern && !typeaheadPattern.test(typedChar)) return;
    const nextBuffer = `${searchBufferRef.current}${typedChar.toLowerCase()}`;
    const normalizedBuffer =
      minTypeaheadLength > 1 ? nextBuffer.slice(-minTypeaheadLength) : nextBuffer;
    searchBufferRef.current = normalizedBuffer;
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      searchBufferRef.current = "";
    }, 650);

    if (normalizedBuffer.length < minTypeaheadLength) return;

    const match = options.find((option) =>
      option.label.toLowerCase().startsWith(normalizedBuffer),
    );
    if (match) onChange(match.value);
  };

  return (
    <div className="relative z-20 pointer-events-auto" ref={rootRef}>
      <button
        type="button"
        data-dob-trigger="true"
        {...(disabled ? {
          onMouseEnter,
          onMouseLeave,
          onMouseMove
        } : {
          onMouseEnter: (e) => fieldId && onHover?.(fieldId, e),
          onMouseLeave: () => onHide?.(),
          onMouseMove: undefined
        })}
        onFocus={(e) => !disabled && fieldId && onHover?.(fieldId, e)}
        onBlur={() => onHide?.()}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const currentIndex = options.findIndex((option) => option.value === value);
            const direction = e.key === "ArrowDown" ? 1 : -1;
            const nextIndex =
              currentIndex === -1
                ? e.key === "ArrowDown"
                  ? 0
                  : options.length - 1
                : (currentIndex + direction + options.length) % options.length;
            onChange(options[nextIndex].value);
            setOpen(true);
            return;
          }

          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((prev) => !prev);
            return;
          }

          if (e.key === "Escape") {
            setOpen(false);
            return;
          }

          if (e.key === "Backspace") {
            e.preventDefault();
            searchBufferRef.current = searchBufferRef.current.slice(0, -1);
            return;
          }

          if (e.key.length === 1 && /\S/.test(e.key)) {
            e.preventDefault();
            runTypeahead(e.key);
          }
        }}
        className={`relative h-12 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 px-3.5 pr-9 text-left font-sans text-[14px] outline-none transition-colors duration-200 ease-out focus-visible:ring-2 focus-visible:ring-[#027559]/35 dark:border-white/15 dark:bg-[#0e0e0e] dark:focus-visible:ring-[#03bf93]/35 ${
          disabled
            ? "cursor-not-allowed opacity-50"
            : "cursor-pointer hover:border-[#027559] focus:border-[#027559] dark:hover:border-[#03bf93] dark:focus:border-[#03bf93]"
        } ${selectedLabel ? "text-zinc-950 dark:text-white" : "text-zinc-400 dark:text-neutral-500"}`}
      >
        <span className="block truncate">{selectedLabel ?? placeholder}</span>
      </button>
      <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-zinc-500 dark:text-neutral-400">
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
          <path
            d="m5 7 5 6 5-6"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>

      {open ? (
        <div className="scrollbar-hide absolute bottom-full left-0 right-0 z-30 mb-1.5 max-h-48 overflow-auto rounded-xl border border-[#DEDCD5] bg-white py-1 shadow-xl shadow-black/15 dark:border-white/15 dark:bg-[#141414] dark:shadow-black/60">
          <button
            type="button"
            className="block w-full cursor-pointer px-3 py-2 text-center font-sans text-[13px] text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-neutral-400 dark:hover:bg-white/[0.06]"
            role="option"
            aria-selected={!value}
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
          >
            {placeholder}
          </button>
          {options.map((option) => {
            const isSelected = value === option.value;
            return (
              <button
                key={option.value}
                type="button"
                className={`block w-full cursor-pointer px-3 py-2 text-center font-sans text-[13.5px] transition-colors ${
                  isSelected
                    ? "bg-[#027559]/10 font-semibold text-[#027559] dark:bg-[#03bf93]/15 dark:text-[#03bf93]"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-neutral-200 dark:hover:bg-white/[0.06]"
                }`}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

const fieldTooltips: Record<string, string> = {
  "signup-name": "Write your full name here.",
  "signup-email": "We'll not send you any unwanted emails",
  "signup-phone": "Enter a valid 10-digit Bangladesh mobile number (13–19…).",
  "signup-birth-day": "Select the day you were born",
  "signup-birth-month": "Choose the month you were born",
  "signup-birth-year": "Pick the year you were born (minimum age 13).",
  "signup-username": "3–20 characters: letters, numbers, single . or _ separators.",
  "signup-password": "Create a password (minimum 6 characters).",
  "signup-confirm-password": "Confirm your password",
};

const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "classified",
  "help",
  "mod",
  "moderator",
  "official",
  "owner",
  "root",
  "staff",
  "store",
  "support",
  "system",
]);

const MONTH_INDEX_MAP: Record<string, number> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

function getDaysInMonth(monthValue: string, yearValue: string): number {
  const monthIdx = MONTH_INDEX_MAP[monthValue];
  if (monthIdx === undefined) return 31;
  if (monthIdx === 1) {
    if (!yearValue) return 29;
    const yearNum = Number(yearValue);
    const isLeap = (yearNum % 4 === 0 && yearNum % 100 !== 0) || yearNum % 400 === 0;
    return isLeap ? 29 : 28;
  }
  return [3, 5, 8, 10].includes(monthIdx) ? 30 : 31;
}

function normalizeBdPhoneInput(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length > 10) {
    digits = digits.slice(3);
  }
  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

type UsernameRuleResult =
  | { status: "idle"; normalized: ""; message: "" }
  | { status: "invalid"; normalized: string; message: string }
  | { status: "reserved"; normalized: string; message: string }
  | { status: "format-ok"; normalized: string; message: "" };

function evaluateUsername(raw: string): UsernameRuleResult {
  if (!raw.length) return { status: "idle", normalized: "", message: "" };
  const normalized = raw.trim().toLowerCase();
  if (!normalized) {
    return { status: "invalid", normalized: "", message: "Spaces aren't allowed in usernames." };
  }
  if (/\s/.test(raw.trim())) {
    return { status: "invalid", normalized, message: "Spaces aren't allowed in usernames." };
  }
  if (normalized.length < 3) {
    return {
      status: "invalid",
      normalized,
      message: `Enter at least 3 characters (${normalized.length}/3).`,
    };
  }
  if (normalized.length > 20) {
    return { status: "invalid", normalized, message: "Keep usernames to 20 characters or fewer." };
  }
  if (/^[._]|[._]$/.test(normalized)) {
    return { status: "invalid", normalized, message: "Can't start or end with a dot or underscore." };
  }
  if (/[._]{2}/.test(normalized)) {
    return { status: "invalid", normalized, message: "Avoid consecutive dots or underscores." };
  }
  if (!/^[a-z0-9._]+$/.test(normalized)) {
    return { status: "invalid", normalized, message: "Use only letters, numbers, dots, or underscores." };
  }
  if (RESERVED_USERNAMES.has(normalized)) {
    return { status: "reserved", normalized, message: `@${normalized} is reserved.` };
  }
  return { status: "format-ok", normalized, message: "" };
}

export function LoginForm({ onLoginSuccess }: { onLoginSuccess?: () => void } = {}) {
  const loginEmailId = useId();
  const loginPasswordId = useId();
  const isLoggedIn = useSyncExternalStore(subscribeAuth, getIsLoggedIn, () => false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [signupPreviewNotice, setSignupPreviewNotice] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [signupStep, setSignupStep] = useState<1 | 2>(1);
  const [signupName, setSignupName] = useState("");
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const [tooltipArrowLeft, setTooltipArrowLeft] = useState(16);
  const [disabledTooltipVisible, setDisabledTooltipVisible] = useState(false);
  const [disabledTooltipPos, setDisabledTooltipPos] = useState({ top: 0, left: 0 });
  const [disabledTooltipArrowLeft, setDisabledTooltipArrowLeft] = useState(16);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const disabledTooltipRef = useRef<HTMLDivElement>(null);
  const activeFieldRef = useRef<
    HTMLInputElement | HTMLSelectElement | HTMLButtonElement | null
  >(null);

  const getCaretLeft = (input: HTMLInputElement) => {
    const style = window.getComputedStyle(input);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) return input.getBoundingClientRect().left + 12;

    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const value = input.value.slice(0, input.selectionStart ?? input.value.length);
    const textWidth = context.measureText(value).width;
    const paddingLeft = parseFloat(style.paddingLeft || "0") || 0;
    return input.getBoundingClientRect().left + paddingLeft + textWidth - input.scrollLeft;
  };

  const updateTooltipPosition = (
    field: HTMLInputElement | HTMLSelectElement | HTMLButtonElement,
  ) => {
    const rect = field.getBoundingClientRect();
    const fieldLeft = field instanceof HTMLInputElement ? getCaretLeft(field) : rect.left + 12;
    const tooltipWidth = tooltipRef.current?.offsetWidth ?? 280;
    const tooltipHeight = tooltipRef.current?.offsetHeight ?? 72;

    const panelRect = createModalPanelRef.current?.getBoundingClientRect();
    const minLeft = panelRect ? panelRect.left + 12 : 12;
    const maxLeft = panelRect ? panelRect.right - tooltipWidth - 12 : window.innerWidth - tooltipWidth - 12;
    const naturalLeft = fieldLeft - 8;
    const clampedLeft = Math.min(Math.max(naturalLeft, minLeft), maxLeft);
    const arrowLeft = Math.min(Math.max(fieldLeft - clampedLeft, 12), tooltipWidth - 12);

    const minTop = panelRect ? panelRect.top + 12 : 12;
    const maxTop = panelRect ? panelRect.bottom - tooltipHeight - 12 : window.innerHeight - tooltipHeight - 12;
    const clampedTop = Math.min(Math.max(rect.bottom + 12, minTop), maxTop);

    setTooltipPos({
      top: clampedTop,
      left: clampedLeft,
    });
    setTooltipArrowLeft(arrowLeft);
  };

  const updateDisabledTooltipPosition = (event: React.MouseEvent) => {
    const tooltipWidth = disabledTooltipRef.current?.offsetWidth ?? 280;
    const tooltipHeight = disabledTooltipRef.current?.offsetHeight ?? 72;

    const panelRect = createModalPanelRef.current?.getBoundingClientRect();
    const minLeft = panelRect ? panelRect.left + 12 : 12;
    const maxLeft = panelRect ? panelRect.right - tooltipWidth - 12 : window.innerWidth - tooltipWidth - 12;
    const clampedLeft = Math.min(Math.max(event.clientX - 8, minLeft), maxLeft);
    const arrowLeft = Math.min(Math.max(event.clientX - clampedLeft, 12), tooltipWidth - 12);

    const minTop = panelRect ? panelRect.top + 12 : 12;
    const maxTop = panelRect ? panelRect.bottom - tooltipHeight - 12 : window.innerHeight - tooltipHeight - 12;
    const clampedTop = Math.min(Math.max(event.clientY + 12, minTop), maxTop);

    setDisabledTooltipPos({
      top: clampedTop,
      left: clampedLeft,
    });
    setDisabledTooltipArrowLeft(arrowLeft);
  };

  const handleDisabledFieldMouseEnter = (event: React.MouseEvent) => {
    setDisabledTooltipVisible(true);
    updateDisabledTooltipPosition(event);
  };

  const handleDisabledFieldMouseLeave = () => {
    setDisabledTooltipVisible(false);
  };

  const handleDisabledFieldMouseMove = (event: React.MouseEvent) => {
    if (disabledTooltipVisible) {
      updateDisabledTooltipPosition(event);
    }
  };

  const handleFieldFocus = (
    fieldId: string,
    event: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLButtonElement> | React.MouseEvent<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>,
  ) => {
    setActiveFieldId(fieldId);
    activeFieldRef.current = event.currentTarget;
    updateTooltipPosition(event.currentTarget);
  };

  const handleFieldBlur = () => {
    setActiveFieldId(null);
    activeFieldRef.current = null;
  };

  const handleTooltipActivity = (
    event: React.SyntheticEvent<HTMLInputElement | HTMLSelectElement | HTMLButtonElement>,
  ) => {
    updateTooltipPosition(event.currentTarget);
  };

  useEffect(() => {
    if (!activeFieldRef.current) return;
    const panel = createModalPanelRef.current;

    const handleInputCursorChange = () => {
      if (!activeFieldRef.current) return;
      updateTooltipPosition(activeFieldRef.current);
    };

    document.addEventListener("selectionchange", handleInputCursorChange);
    document.addEventListener("keydown", handleInputCursorChange);
    document.addEventListener("keyup", handleInputCursorChange);
    window.addEventListener("resize", handleInputCursorChange);
    panel?.addEventListener("scroll", handleInputCursorChange, { passive: true });

    return () => {
      document.removeEventListener("selectionchange", handleInputCursorChange);
      document.removeEventListener("keydown", handleInputCursorChange);
      document.removeEventListener("keyup", handleInputCursorChange);
      window.removeEventListener("resize", handleInputCursorChange);
      panel?.removeEventListener("scroll", handleInputCursorChange);
    };
  }, [activeFieldId]);

  const moveFocusToNextField = (form: HTMLFormElement, current: HTMLElement) => {
    const fields = Array.from(
      form.querySelectorAll<HTMLElement>(
        'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [data-dob-trigger="true"]:not([disabled])',
      ),
    ).filter((field) => field.offsetParent !== null);

    const currentIndex = fields.findIndex((field) => field === current);
    const nextField = fields[currentIndex + 1];

    if (nextField) {
      nextField.focus();
      return true;
    }

    return false;
  };

  const handleFormKeyDown = (event: ReactKeyboardEvent<HTMLFormElement>) => {
    if (event.key !== "Enter") return;
    const target = event.target as HTMLElement;
    if (
      !target ||
      !(target instanceof HTMLElement) ||
      !["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)
    ) {
      return;
    }

    const form = event.currentTarget;
    if (!moveFocusToNextField(form, target)) {
      return;
    }

    event.preventDefault();
  };
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthDay, setBirthDay] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [signupUsername, setSignupUsername] = useState("");
  const [verifiedUsername, setVerifiedUsername] = useState<string | null>(null);
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [verificationPopupOpen, setVerificationPopupOpen] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [resendTimer, setResendTimer] = useState(60);
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const usedPhoneNumbers = ["1555123456", "1712345678", "1888123456"];
  const isPhoneNumberTaken = signupPhone.length === 10 && usedPhoneNumbers.includes(signupPhone);
  const createModalPanelRef = useRef<HTMLDivElement>(null);
  const createAccountTriggerRef = useRef<HTMLButtonElement>(null);
  const signupPhoneInputRef = useRef<HTMLInputElement>(null);
  const verificationInputRef = useRef<HTMLInputElement>(null);
  const verificationPopupOpenRef = useRef(false);

  useEffect(() => {
    verificationPopupOpenRef.current = verificationPopupOpen;
    if (verificationPopupOpen) {
      const id = window.setTimeout(() => verificationInputRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
  }, [verificationPopupOpen]);

  const monthOptions: DropdownOption[] = [
    { value: "january", label: "January" },
    { value: "february", label: "February" },
    { value: "march", label: "March" },
    { value: "april", label: "April" },
    { value: "may", label: "May" },
    { value: "june", label: "June" },
    { value: "july", label: "July" },
    { value: "august", label: "August" },
    { value: "september", label: "September" },
    { value: "october", label: "October" },
    { value: "november", label: "November" },
    { value: "december", label: "December" },
  ];

  const maxDayForSelection = getDaysInMonth(birthMonth, birthYear);
  const dayOptions: DropdownOption[] = useMemo(
    () =>
      Array.from({ length: maxDayForSelection }, (_, i) => ({
        value: String(i + 1),
        label: String(i + 1),
      })),
    [maxDayForSelection],
  );

  const yearOptions: DropdownOption[] = useMemo(() => {
    const maxYear = new Date().getFullYear() - 13;
    return Array.from({ length: 88 }, (_, i) => {
      const year = String(maxYear - i);
      return { value: year, label: year };
    });
  }, []);

  const isSignupNameValid = signupName.trim().length >= 2;
  const isSignupEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(signupEmail.trim());
  const isSignupPhoneValid = /^1[3-9]\d{8}$/.test(signupPhone);
  const isSignupPhoneAvailable = isSignupPhoneValid && !isPhoneNumberTaken;
  const isBirthDateComplete = Boolean(
    birthDay &&
      birthMonth &&
      birthYear &&
      Number(birthDay) >= 1 &&
      Number(birthDay) <= maxDayForSelection,
  );
  const canContinueSignupStep1 =
    isSignupNameValid && isSignupEmailValid && isSignupPhoneAvailable && isBirthDateComplete;

  const signupEmailTooltipError =
    signupEmail.trim().length >= 5 && !isSignupEmailValid
      ? "Email format is invalid."
      : undefined;
  const signupEmailTooltipInfo =
    signupEmail.trim().length >= 5 && !isSignupEmailValid
      ? "A valid email has an @ symbol, such as name@example.com."
      : undefined;

  const signupPhoneTooltipError =
    signupPhone.length > 0 && !isSignupPhoneValid
      ? "Phone number format is invalid."
      : isPhoneNumberTaken
        ? "Number unavailable in preview."
        : undefined;
  const signupPhoneTooltipInfo =
    signupPhone.length > 0 && !isSignupPhoneValid
      ? "Enter 10 digits starting with 13–19 (e.g. 17XXXXXXXX)."
      : isPhoneNumberTaken
        ? "Try a different mobile number."
        : undefined;

  const usernameRule = useMemo(() => evaluateUsername(signupUsername), [signupUsername]);
  const usernameStatus: "idle" | "checking" | "invalid" | "reserved" | "available" =
    usernameRule.status !== "format-ok"
      ? usernameRule.status
      : verifiedUsername === usernameRule.normalized
        ? "available"
        : "checking";

  useEffect(() => {
    if (usernameRule.status !== "format-ok") return;
    if (verifiedUsername === usernameRule.normalized) return;
    const candidate = usernameRule.normalized;
    const timer = window.setTimeout(() => {
      setVerifiedUsername(candidate);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [usernameRule, verifiedUsername]);

  const isUsernameValid = usernameStatus === "available";
  const isPasswordValid = signupPassword.length >= 6;
  const isConfirmPasswordValid =
    signupPassword === signupConfirmPassword && signupConfirmPassword.length > 0;
  const canContinueSignupStep2 =
    isUsernameValid && isPasswordValid && isConfirmPasswordValid;

  const signupUsernameTooltipError =
    usernameStatus === "invalid" || usernameStatus === "reserved"
      ? usernameRule.message
      : undefined;
  const signupUsernameTooltipInfo =
    usernameStatus === "invalid"
      ? "Use 3–20 letters, numbers, or single . / _ separators."
      : usernameStatus === "reserved"
        ? "Choose another handle not reserved by the store."
        : undefined;
  const signupPasswordTooltipError =
    signupPassword.length > 0 && !isPasswordValid
      ? "Password must be at least 6 characters."
      : undefined;
  const signupPasswordTooltipInfo =
    signupPassword.length > 0 && !isPasswordValid
      ? "Use a longer password with numbers or symbols for better security."
      : undefined;
  const signupConfirmPasswordTooltipError =
    signupConfirmPassword.length > 0 && !isConfirmPasswordValid
      ? "Passwords do not match."
      : undefined;
  const signupConfirmPasswordTooltipInfo =
    signupConfirmPassword.length > 0 && !isConfirmPasswordValid
      ? "Re-enter your password exactly as above."
      : undefined;
  const canContinueSignup =
    signupStep === 1 ? canContinueSignupStep1 : canContinueSignupStep2;

  const closeCreateModal = () => {
    setActiveFieldId(null);
    setDisabledTooltipVisible(false);
    setVerificationPopupOpen(false);
    setCreateModalOpen(false);
  };

  const handleSignupSubmit = () => {
    if (signupStep === 1) {
      if (!canContinueSignupStep1) return;
      setActiveFieldId(null);
      setDisabledTooltipVisible(false);
      setSignupStep(2);
      return;
    }
    if (!canContinueSignupStep2) return;
    closeCreateModal();
    setSignupPreviewNotice(true);
  };

  const closeVerificationPopup = () => {
    setVerificationPopupOpen(false);
    setVerificationCode("");
    window.setTimeout(() => signupPhoneInputRef.current?.focus(), 0);
  };

  const confirmPhoneVerification = () => {
    if (verificationCode.length !== 4) return;
    setIsPhoneVerified(true);
    setVerificationPopupOpen(false);
    setVerificationCode("");
    window.setTimeout(() => {
      createModalPanelRef.current
        ?.querySelector<HTMLElement>('[data-dob-trigger="true"]:not([disabled])')
        ?.focus();
    }, 0);
  };

  const startPhoneVerification = () => {
    if (!isSignupPhoneAvailable) return;
    setActiveFieldId(null);
    setVerificationCode("");
    setVerificationPopupOpen(true);
    setResendTimer(60);
  };

  useEffect(() => {
    if (!createModalOpen) return;
    const triggerEl = createAccountTriggerRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: globalThis.globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (verificationPopupOpenRef.current) {
          setVerificationPopupOpen(false);
          setVerificationCode("");
          window.setTimeout(() => signupPhoneInputRef.current?.focus(), 0);
          return;
        }
        setActiveFieldId(null);
        setDisabledTooltipVisible(false);
        setVerificationPopupOpen(false);
        setCreateModalOpen(false);
      }
      if (verificationPopupOpenRef.current || e.key !== "Tab") return;
      const panel = createModalPanelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => {
      createModalPanelRef.current
        ?.querySelector<HTMLElement>("input:not([disabled]), button:not([disabled])")
        ?.focus();
    }, 0);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      triggerEl?.focus();
    };
  }, [createModalOpen]);

  useEffect(() => {
    if (verificationPopupOpen && resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [verificationPopupOpen, resendTimer]);

  const handleLoginSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedEmail = loginEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLoginError("Enter a valid email address.");
      return;
    }
    if (!loginPassword.trim()) {
      setLoginError("Enter your password.");
      return;
    }
    setLoginError(null);
    if (trimmedEmail.toLowerCase() === NEW_MEMBER_DEMO_ACCOUNT.email) {
      seedDemoProfileIfNeeded(NEW_MEMBER_DEMO_ACCOUNT);
    }
    setLoggedIn(true, { remember: rememberMe });
    onLoginSuccess?.();
  };

  if (isLoggedIn && !onLoginSuccess) {
    return (
      <div className="login-form relative w-full min-w-0 max-w-md overflow-hidden rounded-2xl border border-[#DEDCD5] bg-white p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.14)] motion-safe:animate-[cb-modal-in_0.42s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none dark:border-white/12 dark:bg-[#141414] dark:shadow-[0_24px_70px_rgba(0,0,0,0.72)] sm:rounded-3xl sm:p-8">
        <div className="mb-5 leading-none">
          <Link
            href="/"
            aria-label="Classified home"
            className="inline-flex items-center justify-center transition-opacity hover:opacity-85"
          >
            <BrandLogo showMark={false} className="text-[2rem] tracking-tight text-zinc-950 dark:text-white" />
          </Link>
        </div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
          Account · Signed In Preview
        </p>
        <h1 className="mt-2 font-serif text-[2.25rem] font-medium leading-[0.98] tracking-[-0.02em] text-zinc-950 dark:text-white">
          You&apos;re signed in.
        </h1>
        <p className="mx-auto mt-3 max-w-xs font-sans text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-400">
          This session is stored locally in your browser only. No live account backend is connected.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href="/profile/"
            className="flex h-12 w-full items-center justify-center rounded-xl !bg-black px-5 font-sans text-[12px] font-bold uppercase tracking-[0.16em] !text-white transition-colors duration-150 hover:!bg-zinc-800 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
          >
            Open profile
          </Link>
          <Link
            href="/"
            className="flex h-11 w-full items-center justify-center rounded-xl border border-[#DEDCD5] bg-transparent px-5 font-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-zinc-700 transition-colors hover:border-zinc-950 hover:text-zinc-950 dark:border-white/15 dark:text-neutral-300 dark:hover:border-white dark:hover:text-white"
          >
            Back to store
          </Link>
          <button
            type="button"
            onClick={() => {
              setLoggedIn(false);
              setLoginPassword("");
            }}
            className="flex h-10 w-full cursor-pointer items-center justify-center rounded-xl font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 transition-colors hover:text-zinc-950 dark:text-neutral-400 dark:hover:text-white"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <form
        noValidate
        onKeyDown={handleFormKeyDown}
        onSubmit={handleLoginSubmit}
        suppressHydrationWarning
        className="login-form relative w-full min-w-0 max-w-md overflow-hidden rounded-2xl border border-[#DEDCD5] bg-white p-6 shadow-[0_24px_70px_rgba(0,0,0,0.14)] transition-shadow duration-300 ease-out motion-safe:animate-[cb-modal-in_0.42s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none dark:border-white/12 dark:bg-[#141414] dark:shadow-[0_24px_70px_rgba(0,0,0,0.72)] sm:rounded-3xl sm:p-8"
      >
        <div
          suppressHydrationWarning
          className={`${land} mb-6 text-center motion-safe:[animation-delay:40ms]`}
        >
        <div className="mb-5 leading-none">
          <Link
            href="/"
            aria-label="Classified home"
            className="inline-flex items-center justify-center transition-opacity hover:opacity-85"
          >
            <BrandLogo showMark={false} className="text-[2rem] tracking-tight text-zinc-950 dark:text-white" />
          </Link>
        </div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
          Account · Sign In
        </p>
        <h1 className="mt-2 font-serif text-[2.25rem] font-medium leading-[0.98] tracking-[-0.02em] text-zinc-950 dark:text-white">
          Back to the drop.
        </h1>
        <p className="mx-auto mt-2.5 w-full max-w-xs font-sans text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-400">
          Sign in to preview your saved pieces, bag, and profile state.
        </p>
        </div>

      <div suppressHydrationWarning className={`${land} motion-safe:[animation-delay:90ms]`}>
        <label
          className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300"
          htmlFor={loginEmailId}
        >
          Email address
        </label>
        <div className="relative mb-4">
          <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-zinc-500 dark:text-neutral-400">
            <MailIcon className="h-[18px] w-[18px]" />
          </div>
          <input
            id={loginEmailId}
            name="email"
            type="email"
            autoComplete="email"
            value={loginEmail}
            onChange={(e) => {
              setLoginEmail(e.target.value);
              if (loginError) setLoginError(null);
            }}
            placeholder="you@example.com"
            aria-invalid={Boolean(loginError && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim()))}
            className="h-12 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 pl-11 pr-4 font-sans text-[14.5px] text-zinc-950 outline-none transition-colors duration-200 ease-out placeholder:text-zinc-400 focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:bg-[#101010]"
            required
          />
        </div>
      </div>

      <div suppressHydrationWarning className={`${land} motion-safe:[animation-delay:140ms]`}>
        <label
          className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300"
          htmlFor={loginPasswordId}
        >
          Password
        </label>
        <div className="relative mb-4">
          <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-zinc-500 dark:text-neutral-400">
            <LockIcon className="h-[18px] w-[18px]" />
          </div>
          <input
            id={loginPasswordId}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={loginPassword}
            onChange={(e) => {
              setLoginPassword(e.target.value);
              if (loginError) setLoginError(null);
            }}
            placeholder="Enter your password"
            aria-invalid={Boolean(loginError && !loginPassword.trim())}
            className="h-12 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 pl-11 pr-11 font-sans text-[14.5px] text-zinc-950 outline-none transition-colors duration-200 ease-out placeholder:text-zinc-400 focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:bg-[#101010]"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center justify-center rounded-md px-1.5 text-zinc-500 transition-colors duration-150 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559]/40 dark:text-neutral-400 dark:hover:text-white dark:focus-visible:ring-[#03bf93]/40"
          >
            {showPassword ? (
              <EyeOpenIcon className="h-[18px] w-[18px]" />
            ) : (
              <EyeClosedIcon className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>
      </div>

      <div
        suppressHydrationWarning
        className={`${land} mb-5 mt-2 flex items-center justify-between gap-4 font-sans text-[13px] motion-safe:[animation-delay:190ms]`}
      >
        <label className="flex cursor-pointer items-center gap-2.5 text-zinc-700 dark:text-neutral-300">
          <span className="remember-box">
            <input
              type="checkbox"
              name="remember"
              aria-label="Remember me"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <svg viewBox="0 0 64 64" height="1.15em" width="1.15em" aria-hidden="true">
              <path
                d="M 0 16 V 56 A 8 8 90 0 0 8 64 H 56 A 8 8 90 0 0 64 56 V 8 A 8 8 90 0 0 56 0 H 8 A 8 8 90 0 0 0 8 V 16 L 32 48 L 64 16 V 8 A 8 8 90 0 0 56 0 H 8 A 8 8 90 0 0 0 8 V 56 A 8 8 90 0 0 8 64 H 56 A 8 8 90 0 0 64 56 V 16"
                pathLength="575.0541381835938"
                className="remember-path"
              />
            </svg>
          </span>
          Remember me
        </label>
        <button
          type="button"
          onClick={() => setForgotNotice(true)}
          className="relative inline-block cursor-pointer whitespace-nowrap font-medium text-zinc-700 transition-colors duration-150 after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[#027559] after:transition-transform after:duration-200 hover:text-[#027559] hover:after:scale-x-100 dark:text-neutral-300 dark:after:bg-[#03bf93] dark:hover:text-[#03bf93]"
        >
          Forgot password?
        </button>
      </div>

      {loginError ? (
        <p
          role="alert"
          aria-live="assertive"
          className="mb-4 rounded-xl border border-red-500/30 bg-red-500/[0.06] px-3.5 py-2.5 text-center font-sans text-[12px] text-red-700 dark:border-red-400/35 dark:bg-red-500/10 dark:text-red-300"
        >
          {loginError}
        </p>
      ) : null}

      {forgotNotice ? (
        <p
          role="status"
          aria-live="polite"
          className="mb-4 rounded-xl border border-[#027559]/30 bg-[#027559]/[0.06] px-3.5 py-2.5 text-center font-sans text-[12px] text-zinc-700 dark:border-[#03bf93]/35 dark:bg-[#03bf93]/10 dark:text-neutral-200"
        >
          Password reset isn&apos;t live yet in this preview.
        </p>
      ) : null}

        <div suppressHydrationWarning className={`${land} motion-safe:[animation-delay:240ms]`}>
          <button
            type="submit"
            className="flex h-12 w-full cursor-pointer items-center justify-center rounded-xl !bg-black px-5 font-sans text-[12px] font-bold uppercase tracking-[0.16em] !text-white transition-colors duration-150 hover:!bg-zinc-800 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200 dark:focus-visible:ring-[#03bf93] dark:focus-visible:ring-offset-[#141414]"
          >
            Log in
          </button>
        </div>

      <div
        suppressHydrationWarning
        className={`${land} mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#DEDCD5] bg-zinc-50/70 px-3.5 py-2.5 motion-safe:[animation-delay:265ms] dark:border-white/10 dark:bg-white/[0.03]`}
      >
        <div className="min-w-0">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#027559] dark:text-[#03bf93]">
            Demo Account · {NEW_MEMBER_DEMO_ACCOUNT.label}
          </p>
          <p className="mt-0.5 truncate font-mono text-[10.5px] text-zinc-600 dark:text-neutral-400">
            {NEW_MEMBER_DEMO_ACCOUNT.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoginEmail(NEW_MEMBER_DEMO_ACCOUNT.email);
            setLoginPassword(NEW_MEMBER_DEMO_ACCOUNT.previewPasscode);
            setLoginError(null);
            setForgotNotice(false);
          }}
          className="shrink-0 cursor-pointer rounded-lg border border-[#DEDCD5] bg-white px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-900 transition-colors hover:border-zinc-950 dark:border-white/15 dark:bg-[#141414] dark:text-white dark:hover:border-[#03bf93]"
        >
          Fill demo
        </button>
      </div>

      {signupPreviewNotice ? (
        <p
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-[#027559]/30 bg-[#027559]/[0.06] px-3.5 py-2.5 text-center font-sans text-[12px] text-zinc-700 dark:border-[#03bf93]/35 dark:bg-[#03bf93]/10 dark:text-neutral-200"
        >
          Account preview complete · No backend is connected, so no account was created.
        </p>
      ) : null}

      <p
        className={`${land} mt-5 text-center font-sans text-[13px] text-zinc-600 motion-safe:[animation-delay:290ms] dark:text-neutral-400`}
      >
        New here?{" "}
        <button
          type="button"
          ref={createAccountTriggerRef}
          onClick={() => {
            setSignupPreviewNotice(false);
            setSignupStep(1);
            setCreateModalOpen(true);
          }}
          className="relative inline-block cursor-pointer font-semibold text-[#027559] transition-colors duration-150 after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-100 after:bg-[#027559] hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559]/40 dark:text-[#03bf93] dark:after:bg-[#03bf93] dark:focus-visible:ring-[#03bf93]/40"
        >
          Create an account
        </button>
      </p>

        <div
          suppressHydrationWarning
          className={`${land} mt-5 border-t border-[#DEDCD5] pt-4 text-center font-mono text-[9.5px] uppercase tracking-[0.12em] text-zinc-500 motion-safe:[animation-delay:330ms] dark:border-white/10 dark:text-neutral-500`}
        >
          Preview login only · Account backend not connected
        </div>
      </form>

      {createModalOpen && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-[85] flex items-end justify-center p-2 sm:items-center sm:p-4">
              <button
                type="button"
                className="absolute inset-0 bg-black/55 backdrop-blur-md backdrop-saturate-150 transition-[backdrop-filter,filter,background-color] duration-300 ease-out motion-safe:animate-[cb-backdrop-in_0.22s_ease-out_both]"
                aria-label="Close create account popup"
                onClick={closeCreateModal}
              />
              <div
                ref={createModalPanelRef}
                role="dialog"
                aria-modal="true"
                data-nested-auth-modal="true"
                aria-labelledby="create-account-title"
                className="relative z-10 flex max-h-[92dvh] w-full max-w-[30rem] flex-col overflow-y-auto rounded-2xl border border-[#DEDCD5] bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] pt-4 text-zinc-900 shadow-[0_24px_80px_rgba(0,0,0,0.28)] transition-[box-shadow,transform] duration-300 ease-out motion-safe:animate-[cb-modal-in_0.36s_cubic-bezier(0.16,1,0.3,1)_0.06s_both] motion-reduce:animate-none dark:border-white/12 dark:bg-[#141414] dark:text-zinc-100 dark:shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:max-h-[90dvh] sm:rounded-3xl sm:px-8 sm:pb-7 sm:pt-5"
              >
                <div className="mb-4 grid grid-cols-3 items-center">
                  {signupStep === 2 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFieldId(null);
                        setDisabledTooltipVisible(false);
                        setSignupStep(1);
                      }}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center justify-self-start rounded-full border border-[#DEDCD5] text-zinc-600 transition-colors hover:border-zinc-950 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559]/40 dark:border-white/15 dark:text-neutral-300 dark:hover:border-[#03bf93] dark:hover:text-white dark:focus-visible:ring-[#03bf93]/40"
                      aria-label="Go back"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                        <path
                          d="m14.5 6.5-5 5 5 5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  ) : (
                    <span className="h-9 w-9 justify-self-start" aria-hidden="true" />
                  )}
                  <Link
                    href="/"
                    aria-label="Classified home"
                    className="inline-flex items-center justify-center justify-self-center transition-opacity hover:opacity-85"
                  >
                    <BrandLogo showMark={false} className="text-[1.9rem] tracking-tight text-zinc-950 dark:text-white" />
                  </Link>
                  <button
                    type="button"
                    onClick={closeCreateModal}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center justify-self-end rounded-full border border-[#DEDCD5] text-zinc-600 transition-colors hover:border-zinc-950 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559]/40 dark:border-white/15 dark:text-neutral-300 dark:hover:border-[#03bf93] dark:hover:text-white dark:focus-visible:ring-[#03bf93]/40"
                    aria-label="Close create account dialog"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className="mb-5 flex flex-col items-center gap-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#027559] dark:text-[#03bf93]">
                    Account · Step 0{signupStep} of 02
                  </p>
                  <div className="h-[2px] w-full max-w-[12rem] overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
                    <div
                      className="h-full bg-[#027559] transition-[width] duration-300 ease-out dark:bg-[#03bf93]"
                      style={{ width: signupStep === 1 ? "50%" : "100%" }}
                    />
                  </div>
                </div>

                <form
                  id="create-account-form"
                  className="mx-auto w-full"
                  noValidate
                  onKeyDown={handleFormKeyDown}
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSignupSubmit();
                  }}
                >
                  <div className="overflow-x-hidden">
                    <div
                      className={`flex w-[200%] transition-transform duration-500 ease-out ${
                        signupStep === 1 ? "translate-x-0" : "-translate-x-1/2"
                      }`}
                    >
                      <div className="relative w-1/2 px-0.5">
                        <h2 id="create-account-title" className="text-center font-serif text-[2rem] font-medium leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
                          Create your account.
                        </h2>
                        <p className="mx-auto mt-2 max-w-sm text-center font-sans text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                          Create a preview profile to save pieces, track your bag, and manage preferences.
                        </p>

                        <div className="mt-5 space-y-3.5">
                          <div>
                            <label
                              htmlFor="signup-name"
                              className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300"
                            >
                              Full name
                            </label>
                            <div className="relative">
                              <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-zinc-500 dark:text-neutral-400">
                                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
                                  <path
                                    d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.25 7.5a7.25 7.25 0 0 1 14.5 0"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </div>
                              <input
                                id="signup-name"
                                type="text"
                                placeholder="Your full name"
                                aria-invalid={signupName.length > 0 && !isSignupNameValid}
                                autoComplete="name"
                                value={signupName}
                                onChange={(e) => setSignupName(e.target.value)}
                                onFocus={(e) => handleFieldFocus("signup-name", e)}
                                onInput={handleTooltipActivity}
                                onKeyUp={handleTooltipActivity}
                                onClick={handleTooltipActivity}
                                onBlur={handleFieldBlur}
                                required
                                className="h-12 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 pl-11 pr-4 font-sans text-[14.5px] text-zinc-950 outline-none transition-colors duration-200 ease-out placeholder:text-zinc-400 focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:bg-[#101010]"
                              />
                            </div>
                          </div>
                          <div>
                            <label
                              htmlFor="signup-email"
                              className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300"
                            >
                              Email address
                            </label>
                            <div
                              className="relative"
                              onMouseEnter={!isSignupNameValid ? handleDisabledFieldMouseEnter : undefined}
                              onMouseLeave={!isSignupNameValid ? handleDisabledFieldMouseLeave : undefined}
                              onMouseMove={!isSignupNameValid ? handleDisabledFieldMouseMove : undefined}
                            >
                              <div className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-zinc-500 dark:text-neutral-400">
                                <MailIcon className="h-[18px] w-[18px]" />
                              </div>
                              <input
                                id="signup-email"
                                type="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                aria-invalid={signupEmail.length > 0 && !isSignupEmailValid}
                                value={signupEmail}
                                onChange={(e) => setSignupEmail(e.target.value)}
                                onFocus={(e) => handleFieldFocus("signup-email", e)}
                                onInput={handleTooltipActivity}
                                onKeyUp={handleTooltipActivity}
                                onClick={handleTooltipActivity}
                                onBlur={handleFieldBlur}
                                disabled={!isSignupNameValid}
                                required
                                className={`h-12 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 pl-11 pr-4 font-sans text-[14.5px] text-zinc-950 outline-none transition-colors duration-200 ease-out placeholder:text-zinc-400 focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:bg-[#101010] ${
                                  !isSignupNameValid ? "cursor-not-allowed opacity-55" : ""
                                }`}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="mb-1.5 flex items-center justify-between">
                              <label
                                htmlFor="signup-phone"
                                className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300"
                              >
                                Phone number
                              </label>
                              {isPhoneVerified ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsPhoneVerified(false);
                                    window.setTimeout(() => signupPhoneInputRef.current?.focus(), 0);
                                  }}
                                  className="cursor-pointer font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#027559] hover:underline dark:text-[#03bf93]"
                                >
                                  Change
                                </button>
                              ) : null}
                            </div>
                            <div
                              className="relative"
                              onMouseEnter={(!isSignupEmailValid || isPhoneVerified) ? handleDisabledFieldMouseEnter : undefined}
                              onMouseLeave={(!isSignupEmailValid || isPhoneVerified) ? handleDisabledFieldMouseLeave : undefined}
                              onMouseMove={(!isSignupEmailValid || isPhoneVerified) ? handleDisabledFieldMouseMove : undefined}
                            >
                              <div className="pointer-events-none absolute inset-y-2 left-3.5 flex items-center gap-2 border-r border-[#DEDCD5] pr-2.5 text-zinc-700 dark:border-white/12 dark:text-neutral-300">
                                <PhoneIcon className="h-[17px] w-[17px]" />
                                <BdFlagIcon className="h-3.5 w-5 shrink-0 rounded-[2px]" />
                                <span className="font-mono text-[12px] font-medium">+880</span>
                              </div>
                              <input
                                ref={signupPhoneInputRef}
                                id="signup-phone"
                                type="tel"
                                placeholder="17XXXXXXXX"
                                autoComplete="tel"
                                aria-label="Bangladesh phone number"
                                aria-invalid={signupPhone.length > 0 && (!isSignupPhoneValid || isPhoneNumberTaken)}
                                value={signupPhone}
                                onChange={(e) => {
                                  const digits = normalizeBdPhoneInput(e.target.value);
                                  setSignupPhone(digits);
                                  if (isPhoneVerified) setIsPhoneVerified(false);
                                }}
                                onFocus={(e) => handleFieldFocus("signup-phone", e)}
                                onInput={handleTooltipActivity}
                                onKeyUp={handleTooltipActivity}
                                onClick={handleTooltipActivity}
                                onBlur={handleFieldBlur}
                                disabled={!isSignupEmailValid || isPhoneVerified}
                                inputMode="numeric"
                                maxLength={14}
                                pattern="1[3-9]\d{8}"
                                required
                                className={`h-12 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 pl-[7.5rem] pr-20 font-sans text-[14.5px] text-zinc-950 outline-none transition-colors duration-200 ease-out placeholder:text-zinc-400 focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:bg-[#101010] ${
                                  !isSignupEmailValid || isPhoneVerified ? "cursor-not-allowed opacity-55" : ""
                                }`}
                              />
                              {isSignupPhoneAvailable && !isPhoneVerified && (
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={startPhoneVerification}
                                  className="absolute right-2 top-1/2 flex h-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg !bg-black px-3 font-sans text-[11px] font-bold uppercase tracking-[0.1em] !text-white transition-colors duration-150 hover:!bg-zinc-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559]/50 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200 dark:focus-visible:ring-[#03bf93]/50"
                                >
                                  Verify
                                </button>
                              )}
                              {isPhoneVerified && (
                                <div
                                  aria-label="Phone verified"
                                  className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#027559] text-white motion-safe:animate-[cb-pop-in_0.25s_cubic-bezier(0.22,1,0.36,1)_both] dark:bg-[#03bf93] dark:text-black"
                                >
                                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            {isPhoneNumberTaken ? (
                              <p className="mt-1.5 font-sans text-[11.5px] text-red-600 dark:text-red-400">
                                This sample number is reserved in preview. Try another number.
                              </p>
                            ) : signupPhone.length >= 2 && !/^1[3-9]/.test(signupPhone) ? (
                              <p className="mt-1.5 font-sans text-[11.5px] text-red-600 dark:text-red-400">
                                Bangladesh mobile numbers start with 13–19 after +880.
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <div className="mt-5">
                          <h3 className="font-serif text-[1.4rem] font-medium leading-tight tracking-[-0.015em] text-zinc-950 dark:text-white">Date of birth</h3>
                          <p className="mt-1 font-sans text-[12.5px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                            Not shown publicly. Used only to confirm age in this preview.
                          </p>

                          <div className="pointer-events-auto relative z-20 mt-3 grid grid-cols-3 gap-2 sm:gap-2.5">
                            <div
                              onMouseEnter={!isSignupPhoneAvailable ? handleDisabledFieldMouseEnter : undefined}
                              onMouseLeave={!isSignupPhoneAvailable ? handleDisabledFieldMouseLeave : undefined}
                              onMouseMove={!isSignupPhoneAvailable ? handleDisabledFieldMouseMove : undefined}
                            >
                              <DobSelect
                                fieldId="signup-birth-day"
                                placeholder="Day"
                                value={birthDay}
                                options={dayOptions}
                                onChange={setBirthDay}
                                onHover={handleFieldFocus}
                                onHide={handleFieldBlur}
                                disabled={!isSignupPhoneAvailable}
                              />
                            </div>
                            <div
                              onMouseEnter={!isSignupPhoneAvailable ? handleDisabledFieldMouseEnter : undefined}
                              onMouseLeave={!isSignupPhoneAvailable ? handleDisabledFieldMouseLeave : undefined}
                              onMouseMove={!isSignupPhoneAvailable ? handleDisabledFieldMouseMove : undefined}
                            >
                              <DobSelect
                                fieldId="signup-birth-month"
                                placeholder="Month"
                                value={birthMonth}
                                options={monthOptions}
                                onChange={(nextMonth) => {
                                  setBirthMonth(nextMonth);
                                  if (birthDay && Number(birthDay) > getDaysInMonth(nextMonth, birthYear)) {
                                    setBirthDay("");
                                  }
                                }}
                                onHover={handleFieldFocus}
                                onHide={handleFieldBlur}
                                disabled={!isSignupPhoneAvailable}
                              />
                            </div>
                            <div
                              onMouseEnter={!isSignupPhoneAvailable ? handleDisabledFieldMouseEnter : undefined}
                              onMouseLeave={!isSignupPhoneAvailable ? handleDisabledFieldMouseLeave : undefined}
                              onMouseMove={!isSignupPhoneAvailable ? handleDisabledFieldMouseMove : undefined}
                            >
                              <DobSelect
                                fieldId="signup-birth-year"
                                placeholder="Year"
                                value={birthYear}
                                options={yearOptions}
                                onChange={(nextYear) => {
                                  setBirthYear(nextYear);
                                  if (birthDay && Number(birthDay) > getDaysInMonth(birthMonth, nextYear)) {
                                    setBirthDay("");
                                  }
                                }}
                                onHover={handleFieldFocus}
                                onHide={handleFieldBlur}
                                minTypeaheadLength={4}
                                typeaheadPattern={/\d/}
                                disabled={!isSignupPhoneAvailable}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="w-1/2 px-0.5">
                        <h2 className="text-center font-serif text-[2rem] font-medium leading-[1.02] tracking-[-0.02em] text-zinc-950 dark:text-white">
                          Secure your account.
                        </h2>
                        <p className="mx-auto mt-2 max-w-sm text-center font-sans text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                          Choose a username and password to finish your preview account setup.
                        </p>

                        <div className="mt-5 space-y-3.5">
                          <div>
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <label
                                htmlFor="signup-username"
                                className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300"
                              >
                                Username
                              </label>
                              {usernameStatus === "checking" ? (
                                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#027559] motion-safe:animate-pulse dark:text-[#03bf93]">
                                  Verifying…
                                </span>
                              ) : usernameStatus === "available" ? (
                                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#027559] motion-safe:animate-[cb-pop-in_0.22s_ease-out_both] dark:text-[#03bf93]">
                                  Available
                                </span>
                              ) : usernameStatus === "reserved" ? (
                                <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-red-600 motion-safe:animate-[cb-pop-in_0.22s_ease-out_both] dark:text-red-400">
                                  Reserved
                                </span>
                              ) : null}
                            </div>
                            <div
                              className="relative"
                              onMouseEnter={!isBirthDateComplete ? handleDisabledFieldMouseEnter : undefined}
                              onMouseLeave={!isBirthDateComplete ? handleDisabledFieldMouseLeave : undefined}
                              onMouseMove={!isBirthDateComplete ? handleDisabledFieldMouseMove : undefined}
                            >
                              <div
                                className={`relative overflow-hidden rounded-xl ${
                                  usernameStatus === "available"
                                    ? "motion-safe:animate-[cb-field-pulse-ok_0.55s_ease-out]"
                                    : usernameStatus === "invalid" || usernameStatus === "reserved"
                                      ? "motion-safe:animate-[cb-field-shake_0.34s_ease-out]"
                                      : ""
                                }`}
                              >
                                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center font-mono text-[13px] font-semibold text-zinc-400 dark:text-neutral-500">
                                  @
                                </span>
                                <input
                                  id="signup-username"
                                  type="text"
                                  autoComplete="username"
                                  autoCapitalize="none"
                                  spellCheck={false}
                                  placeholder="your_handle"
                                  value={signupUsername}
                                  aria-invalid={usernameStatus === "invalid" || usernameStatus === "reserved"}
                                  aria-describedby="signup-username-status"
                                  onChange={(e) => setSignupUsername(e.target.value)}
                                  onFocus={(e) => handleFieldFocus("signup-username", e)}
                                  onInput={handleTooltipActivity}
                                  onKeyUp={handleTooltipActivity}
                                  onClick={handleTooltipActivity}
                                  onBlur={handleFieldBlur}
                                  disabled={!isBirthDateComplete}
                                  className={`h-12 w-full rounded-xl border bg-zinc-50/70 pl-8 pr-11 font-sans text-[14.5px] text-zinc-950 outline-none transition-colors duration-200 ease-out placeholder:text-zinc-400 focus:bg-white dark:bg-[#0e0e0e] dark:text-white dark:placeholder:text-neutral-500 dark:focus:bg-[#101010] ${
                                    !isBirthDateComplete ? "cursor-not-allowed opacity-55" : ""
                                  } ${
                                    usernameStatus === "available"
                                      ? "border-[#027559] focus:border-[#027559] dark:border-[#03bf93] dark:focus:border-[#03bf93]"
                                      : usernameStatus === "invalid" || usernameStatus === "reserved"
                                        ? "border-red-500 focus:border-red-500 dark:border-red-400 dark:focus:border-red-400"
                                        : usernameStatus === "checking"
                                          ? "border-[#027559]/60 dark:border-[#03bf93]/60"
                                          : "border-[#DEDCD5] focus:border-[#027559] dark:border-white/15 dark:focus:border-[#03bf93]"
                                  }`}
                                />
                                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                                  {usernameStatus === "checking" ? (
                                    <span
                                      aria-hidden="true"
                                      className="inline-block h-4 w-4 rounded-full border-2 border-[#027559]/25 border-t-[#027559] motion-safe:animate-spin dark:border-[#03bf93]/25 dark:border-t-[#03bf93]"
                                    />
                                  ) : usernameStatus === "available" ? (
                                    <span
                                      aria-hidden="true"
                                      className="flex h-6 w-6 items-center justify-center rounded-full bg-[#027559] text-white motion-safe:animate-[cb-pop-in_0.26s_cubic-bezier(0.22,1,0.36,1)_both] dark:bg-[#03bf93] dark:text-black"
                                    >
                                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
                                        <path
                                          d="M5 12.5 10 17.5 19 7.5"
                                          stroke="currentColor"
                                          strokeWidth="2.8"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeDasharray="24"
                                          className="motion-safe:animate-[cb-check-draw_0.34s_ease-out_both]"
                                        />
                                      </svg>
                                    </span>
                                  ) : usernameStatus === "invalid" || usernameStatus === "reserved" ? (
                                    <span
                                      aria-hidden="true"
                                      className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500/12 text-red-600 motion-safe:animate-[cb-pop-in_0.22s_ease-out_both] dark:bg-red-400/15 dark:text-red-400"
                                    >
                                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
                                        <path
                                          d="M7 7l10 10M17 7 7 17"
                                          stroke="currentColor"
                                          strokeWidth="2.5"
                                          strokeLinecap="round"
                                        />
                                      </svg>
                                    </span>
                                  ) : null}
                                </div>
                                {usernameStatus === "checking" ? (
                                  <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-[#027559]/15 dark:bg-[#03bf93]/15"
                                  >
                                    <div className="h-full w-1/2 bg-[#027559] motion-safe:animate-[cb-verify-sweep_0.85s_ease-in-out_infinite] dark:bg-[#03bf93]" />
                                  </div>
                                ) : null}
                              </div>
                              <p
                                id="signup-username-status"
                                role="status"
                                aria-live="polite"
                                className={`mt-1.5 min-h-[1rem] font-sans text-[11.5px] leading-snug transition-colors duration-200 ${
                                  usernameStatus === "available"
                                    ? "text-[#027559] dark:text-[#03bf93]"
                                    : usernameStatus === "invalid" || usernameStatus === "reserved"
                                      ? "text-red-600 dark:text-red-400"
                                      : usernameStatus === "checking"
                                        ? "text-zinc-500 dark:text-neutral-400"
                                        : "text-zinc-500 dark:text-neutral-500"
                                }`}
                              >
                                {usernameStatus === "checking"
                                  ? `Checking rules for @${usernameRule.normalized} (preview only)…`
                                  : usernameStatus === "available"
                                    ? `@${usernameRule.normalized} · Available in preview.`
                                    : usernameStatus === "invalid" || usernameStatus === "reserved"
                                      ? usernameRule.message
                                      : "3–20 characters · letters, numbers, single . or _"}
                              </p>
                            </div>
                          </div>
                          <div>
                            <label
                              htmlFor="signup-password"
                              className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300"
                            >
                              Password
                            </label>
                            <div
                              className="relative"
                              onMouseEnter={!isUsernameValid ? handleDisabledFieldMouseEnter : undefined}
                              onMouseLeave={!isUsernameValid ? handleDisabledFieldMouseLeave : undefined}
                              onMouseMove={!isUsernameValid ? handleDisabledFieldMouseMove : undefined}
                            >
                              <input
                                id="signup-password"
                                type={showSignupPassword ? "text" : "password"}
                                autoComplete="new-password"
                                placeholder="Minimum 6 characters"
                                value={signupPassword}
                                onChange={(e) => setSignupPassword(e.target.value)}
                                onFocus={(e) => handleFieldFocus("signup-password", e)}
                                onInput={handleTooltipActivity}
                                onKeyUp={handleTooltipActivity}
                                onClick={handleTooltipActivity}
                                onBlur={handleFieldBlur}
                                disabled={!isUsernameValid}
                                className={`h-12 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 pl-4 pr-11 font-sans text-[14.5px] text-zinc-950 outline-none transition-colors duration-200 ease-out placeholder:text-zinc-400 focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:bg-[#101010] ${
                                  !isUsernameValid ? "cursor-not-allowed opacity-55" : ""
                                }`}
                              />
                              <button
                                type="button"
                                disabled={!isUsernameValid}
                                onClick={() => setShowSignupPassword((v) => !v)}
                                aria-label={showSignupPassword ? "Hide password" : "Show password"}
                                aria-pressed={showSignupPassword}
                                className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center justify-center rounded-md px-1.5 text-zinc-500 transition-colors duration-150 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559]/40 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-400 dark:hover:text-white dark:focus-visible:ring-[#03bf93]/40"
                              >
                                {showSignupPassword ? (
                                  <EyeOpenIcon className="h-[18px] w-[18px]" />
                                ) : (
                                  <EyeClosedIcon className="h-[18px] w-[18px]" />
                                )}
                              </button>
                            </div>
                          </div>
                          <div>
                            <label
                              htmlFor="signup-confirm-password"
                              className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-neutral-300"
                            >
                              Confirm password
                            </label>
                            <div
                              className="relative"
                              onMouseEnter={!isPasswordValid ? handleDisabledFieldMouseEnter : undefined}
                              onMouseLeave={!isPasswordValid ? handleDisabledFieldMouseLeave : undefined}
                              onMouseMove={!isPasswordValid ? handleDisabledFieldMouseMove : undefined}
                            >
                              <input
                                id="signup-confirm-password"
                                type={showSignupConfirmPassword ? "text" : "password"}
                                autoComplete="new-password"
                                placeholder="Re-enter your password"
                                value={signupConfirmPassword}
                                onChange={(e) => setSignupConfirmPassword(e.target.value)}
                                onFocus={(e) => handleFieldFocus("signup-confirm-password", e)}
                                onInput={handleTooltipActivity}
                                onKeyUp={handleTooltipActivity}
                                onClick={handleTooltipActivity}
                                onBlur={handleFieldBlur}
                                disabled={!isPasswordValid}
                                className={`h-12 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 pl-4 pr-11 font-sans text-[14.5px] text-zinc-950 outline-none transition-colors duration-200 ease-out placeholder:text-zinc-400 focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-[#03bf93] dark:focus:bg-[#101010] ${
                                  !isPasswordValid ? "cursor-not-allowed opacity-55" : ""
                                }`}
                              />
                              <button
                                type="button"
                                disabled={!isPasswordValid}
                                onClick={() => setShowSignupConfirmPassword((v) => !v)}
                                aria-label={showSignupConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                aria-pressed={showSignupConfirmPassword}
                                className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center justify-center rounded-md px-1.5 text-zinc-500 transition-colors duration-150 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559]/40 disabled:cursor-not-allowed disabled:opacity-40 dark:text-neutral-400 dark:hover:text-white dark:focus-visible:ring-[#03bf93]/40"
                              >
                                {showSignupConfirmPassword ? (
                                  <EyeOpenIcon className="h-[18px] w-[18px]" />
                                ) : (
                                  <EyeClosedIcon className="h-[18px] w-[18px]" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>

                <div className="mx-auto mt-6 w-full">
                  <button
                    type="submit"
                    form="create-account-form"
                    aria-disabled={!canContinueSignup}
                    className={`flex h-12 w-full items-center justify-center rounded-xl px-5 font-sans text-[12px] font-bold uppercase tracking-[0.16em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#027559] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-[#03bf93] dark:focus-visible:ring-offset-[#141414] ${
                      canContinueSignup
                        ? "cursor-pointer !bg-black !text-white hover:!bg-zinc-800 active:scale-[0.99] dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                        : "cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-white/10 dark:text-neutral-400"
                    }`}
                  >
                    {signupStep === 1 ? "Continue" : "Create account"}
                  </button>
                  <div className="mt-4 border-t border-[#DEDCD5] pt-3.5 text-center font-mono text-[9.5px] uppercase tracking-[0.12em] text-zinc-500 dark:border-white/10 dark:text-neutral-500">
                    Preview signup only · Account backend not connected
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {verificationPopupOpen
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              data-nested-auth-modal="true"
              aria-label="Verify phone number"
              className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 backdrop-blur-md"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeVerificationPopup();
              }}
            >
              <div className="mx-4 w-full max-w-sm rounded-3xl border border-[#DEDCD5] bg-white p-6 shadow-2xl dark:border-white/12 dark:bg-[#141414] dark:shadow-[0_24px_70px_rgba(0,0,0,0.72)]">
                <div className="text-center">
                  <h3 className="font-serif text-[1.6rem] font-medium leading-tight tracking-[-0.015em] text-zinc-950 dark:text-white">
                    Verify phone number.
                  </h3>
                  <p className="mt-2 font-sans text-[13px] leading-relaxed text-zinc-600 dark:text-neutral-400">
                    Preview only · Enter any 4 digits to simulate verifying +880{signupPhone}
                  </p>
                  <div className="mt-4">
                    <input
                      ref={verificationInputRef}
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter 4-digit code"
                      value={verificationCode}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "").slice(0, 4);
                        setVerificationCode(value);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && verificationCode.length === 4) {
                          e.preventDefault();
                          confirmPhoneVerification();
                        }
                      }}
                      className="h-12 w-full rounded-xl border border-[#DEDCD5] bg-zinc-50/70 px-3 text-center font-mono text-lg tracking-[0.25em] text-zinc-950 outline-none transition-colors duration-200 focus:border-[#027559] focus:bg-white dark:border-white/15 dark:bg-[#0e0e0e] dark:text-white dark:focus:border-[#03bf93]"
                      maxLength={4}
                    />
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={closeVerificationPopup}
                      className="flex-1 cursor-pointer rounded-xl border border-[#DEDCD5] bg-transparent px-4 py-2.5 font-sans text-[12px] font-semibold uppercase tracking-[0.12em] text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-white/15 dark:text-neutral-200 dark:hover:bg-white/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={confirmPhoneVerification}
                      disabled={verificationCode.length !== 4}
                      className="flex-1 cursor-pointer rounded-xl !bg-black px-4 py-2.5 font-sans text-[12px] font-bold uppercase tracking-[0.12em] !text-white transition-colors hover:!bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:!bg-white dark:!text-black dark:hover:!bg-zinc-200"
                    >
                      Verify
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      if (resendTimer === 0) {
                        setResendTimer(60);
                        // Handle resend logic here
                      }
                    }}
                    disabled={resendTimer > 0}
                    className="mt-4 w-full text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend Code"}
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {activeFieldId && (fieldTooltips[activeFieldId] || activeFieldId === "signup-name" || activeFieldId === "signup-email" || activeFieldId === "signup-phone") && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={tooltipRef}
              className="fixed z-[95] max-w-[18rem] min-w-0 !bg-zinc-950/95 backdrop-blur-md text-xs rounded-xl px-3 py-2.5 shadow-xl pointer-events-none animate-in fade-in duration-200 break-words"
              style={{
                top: `${tooltipPos.top}px`,
                left: `${tooltipPos.left}px`,
                border: "1px solid rgba(3, 191, 147, 0.45)",
                color: "#ffffff",
              }}
            >
              <div className="flex items-start gap-2 whitespace-normal">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#03bf93]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 281.488 281.488" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                    <path d="M140.744 0C63.138 0 0 63.138 0 140.744s63.138 140.744 140.744 140.744 140.744-63.138 140.744-140.744S218.351 0 140.744 0m0 263.488C73.063 263.488 18 208.426 18 140.744S73.063 18 140.744 18s122.744 55.063 122.744 122.744-55.063 122.744-122.744 122.744" />
                    <path d="m163.374 181.765-16.824 9.849v-71.791a9 9 0 0 0-13.143-7.989l-23.981 12.436a9 9 0 0 0-3.847 12.132 9 9 0 0 0 12.133 3.847l10.838-5.62v72.684a9.003 9.003 0 0 0 9 9 9 9 0 0 0 4.546-1.232l30.371-17.778a9 9 0 0 0 3.221-12.314c-2.511-4.29-8.025-5.734-12.314-3.224" />
                    <circle cx="137.549" cy="86.612" r="12.435" />
                  </svg>
                </span>
                <div className="leading-5 whitespace-normal">
                  {activeFieldId === "signup-name" ? (
                    <div className="space-y-3 break-words max-w-[16rem] sm:max-w-[18rem]">
                      {/* Validation Errors */}
                      {signupName.trim().length > 0 && !isSignupNameValid && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-red-400">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Error</span>
                          </div>
                          <div className="pl-1.5 border-l border-red-400/40 space-y-0.5">
                            <p className="text-xs font-medium text-red-400">Name too short</p>
                            <p className="text-xs text-white/70">Enter at least 2 characters</p>
                          </div>
                        </div>
                      )}

                      {/* Status */}
                      {signupName.trim().length > 0 && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-[#03bf93]">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Status</span>
                          </div>
                          <div className="pl-1.5 border-l border-[#03bf93]/40 space-y-1">
                            {isSignupNameValid ? (
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 text-[#03bf93]">
                                  <span className="text-xs">✓</span>
                                  <span className="text-xs font-medium">Valid name</span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1">
                                <div className="flex-1 bg-white/15 rounded-full h-0.5">
                                  <div
                                    className="bg-[#03bf93] h-0.5 rounded-full transition-all duration-300"
                                    style={{ width: `${(signupName.trim().length / 2) * 100}%` }}
                                  />
                                </div>
                                <span className="text-[9px] text-white/50 ml-1">{signupName.trim().length}/2</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Privacy */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Privacy</span>
                        </div>
                        <div className="pl-1.5 border-l border-white/20">
                          <p className="text-xs text-white/70">Your name stays private</p>
                        </div>
                      </div>
                    </div>
                  ) : activeFieldId === "signup-email" ? (
                    <div className="space-y-3 break-words max-w-[16rem] sm:max-w-[18rem]">
                      {/* Validation Errors */}
                      {signupEmailTooltipError && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-red-400">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Error</span>
                          </div>
                          <div className="pl-1.5 border-l border-red-400/40 space-y-0.5">
                            <p className="text-xs font-medium text-red-400">{signupEmailTooltipError}</p>
                            <p className="text-xs text-white/70">{signupEmailTooltipInfo}</p>
                          </div>
                        </div>
                      )}

                      {/* Status */}
                      {signupEmail.length > 0 && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-[#03bf93]">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Status</span>
                          </div>
                          <div className="pl-1.5 border-l border-[#03bf93]/40 space-y-1">
                            {isSignupEmailValid ? (
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 text-[#03bf93]">
                                  <span className="text-xs">✓</span>
                                  <span className="text-xs font-medium">Valid email</span>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <p className="text-xs text-white/70">Enter valid email</p>
                                <div className="flex items-center gap-1 mt-1">
                                  <div className="flex-1 bg-white/15 rounded-full h-0.5">
                                    <div
                                      className="bg-[#03bf93] h-0.5 rounded-full transition-all duration-300"
                                      style={{ width: `${Math.min((signupEmail.length / 20) * 100, 100)}%` }}
                                    />
                                  </div>
                                  <span className="text-[9px] text-white/50 ml-1">{signupEmail.length}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Privacy */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Privacy</span>
                        </div>
                        <div className="pl-1.5 border-l border-white/20">
                          <p className="text-xs text-white/70">Your email stays private</p>
                        </div>
                      </div>
                    </div>
                  ) : activeFieldId === "signup-username" ? (
                    <div className="space-y-3 break-words max-w-[16rem] sm:max-w-[18rem]">
                      {signupUsernameTooltipError && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-red-400">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Error</span>
                          </div>
                          <div className="pl-1.5 border-l border-red-400/40 space-y-0.5">
                            <p className="text-xs font-medium text-red-400">{signupUsernameTooltipError}</p>
                            <p className="text-xs text-white/70">{signupUsernameTooltipInfo}</p>
                          </div>
                        </div>
                      )}
                      {signupUsername.trim().length > 0 && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-[#03bf93]">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Status</span>
                          </div>
                          <div className="pl-1.5 border-l border-[#03bf93]/40 space-y-1">
                            {usernameStatus === "checking" ? (
                              <p className="text-xs text-white/70">Checking rules for @{usernameRule.normalized}…</p>
                            ) : usernameStatus === "available" ? (
                              <div className="flex items-center gap-1.5 text-[#03bf93]">
                                <span className="text-xs">✓</span>
                                <span className="text-xs font-medium">Available in preview</span>
                              </div>
                            ) : usernameStatus === "reserved" ? (
                              <p className="text-xs text-red-400">Reserved handle</p>
                            ) : (
                              <div className="space-y-1">
                                <p className="text-xs text-white/70">{usernameRule.message}</p>
                                {usernameRule.normalized.length < 3 ? (
                                  <div className="flex items-center gap-1">
                                    <div className="flex-1 bg-white/15 rounded-full h-0.5">
                                      <div
                                        className="bg-[#03bf93] h-0.5 rounded-full transition-all duration-300"
                                        style={{ width: `${Math.min((usernameRule.normalized.length / 3) * 100, 100)}%` }}
                                      />
                                    </div>
                                    <span className="text-[9px] text-white/50 ml-1">{usernameRule.normalized.length}/3</span>
                                  </div>
                                ) : null}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Preview Check</span>
                        </div>
                        <div className="pl-1.5 border-l border-white/20">
                          <p className="text-xs text-white/70">Format and reserved names checked locally only.</p>
                        </div>
                      </div>
                    </div>
                  ) : activeFieldId === "signup-password" ? (
                    <div className="space-y-3 break-words max-w-[16rem] sm:max-w-[18rem]">
                      {signupPasswordTooltipError && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-red-400">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Error</span>
                          </div>
                          <div className="pl-1.5 border-l border-red-400/40 space-y-0.5">
                            <p className="text-xs font-medium text-red-400">{signupPasswordTooltipError}</p>
                            <p className="text-xs text-white/70">{signupPasswordTooltipInfo}</p>
                          </div>
                        </div>
                      )}
                      {signupPassword.length > 0 && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-[#03bf93]">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Status</span>
                          </div>
                          <div className="pl-1.5 border-l border-[#03bf93]/40 space-y-1">
                            {isPasswordValid ? (
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 text-[#03bf93]">
                                  <span className="text-xs">✓</span>
                                  <span className="text-xs font-medium">Strong enough</span>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <p className="text-xs text-white/70">Add at least 6 characters</p>
                                <div className="flex items-center gap-1">
                                  <div className="flex-1 bg-white/15 rounded-full h-0.5">
                                    <div
                                      className="bg-[#03bf93] h-0.5 rounded-full transition-all duration-300"
                                      style={{ width: `${Math.min((signupPassword.length / 6) * 100, 100)}%` }}
                                    />
                                  </div>
                                  <span className="text-[9px] text-white/50 ml-1">{signupPassword.length}/6</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Privacy</span>
                        </div>
                        <div className="pl-1.5 border-l border-white/20">
                          <p className="text-xs text-white/70">Preview only · Nothing is stored or transmitted.</p>
                        </div>
                      </div>
                    </div>
                  ) : activeFieldId === "signup-confirm-password" ? (
                    <div className="space-y-3 break-words max-w-[16rem] sm:max-w-[18rem]">
                      {signupConfirmPasswordTooltipError && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-red-400">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Error</span>
                          </div>
                          <div className="pl-1.5 border-l border-red-400/40 space-y-0.5">
                            <p className="text-xs font-medium text-red-400">{signupConfirmPasswordTooltipError}</p>
                            <p className="text-xs text-white/70">{signupConfirmPasswordTooltipInfo}</p>
                          </div>
                        </div>
                      )}
                      {signupConfirmPassword.length > 0 && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-[#03bf93]">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Status</span>
                          </div>
                          <div className="pl-1.5 border-l border-[#03bf93]/40 space-y-1">
                            {isConfirmPasswordValid ? (
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 text-[#03bf93]">
                                  <span className="text-xs">✓</span>
                                  <span className="text-xs font-medium">Passwords match</span>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <p className="text-xs text-white/70">Confirm password to match.</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Privacy</span>
                        </div>
                        <div className="pl-1.5 border-l border-white/20">
                          <p className="text-xs text-white/70">Only you can see your password values.</p>
                        </div>
                      </div>
                    </div>
                  ) : activeFieldId === "signup-phone" ? (
                    <div className="space-y-3 break-words max-w-[16rem] sm:max-w-[18rem]">
                      {/* Validation Errors */}
                      {signupPhoneTooltipError && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-red-400">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Error</span>
                          </div>
                          <div className="pl-1.5 border-l border-red-400/40 space-y-0.5">
                            <p className="text-xs font-medium text-red-400">{signupPhoneTooltipError}</p>
                            <p className="text-xs text-white/70">{signupPhoneTooltipInfo}</p>
                          </div>
                        </div>
                      )}

                      {/* Status */}
                      {signupPhone.length > 0 && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-[#03bf93]">
                            <span className="text-[10px] font-bold uppercase tracking-wider">Status</span>
                          </div>
                          <div className="pl-1.5 border-l border-[#03bf93]/40 space-y-1">
                            {signupPhone.length === 10 && isSignupPhoneValid && !isPhoneNumberTaken ? (
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 text-[#03bf93]">
                                  <span className="text-xs">✓</span>
                                  <span className="text-xs font-medium">Valid number</span>
                                </div>
                                <p className="text-xs text-white/70">Optional: click Verify to simulate</p>
                              </div>
                            ) : signupPhone.length === 10 && isSignupPhoneValid && isPhoneNumberTaken ? (
                              <div className="space-y-0.5">
                                <div className="flex items-center gap-1.5 text-red-400">
                                  <span className="text-xs">✗</span>
                                  <span className="text-xs font-medium">Number taken</span>
                                </div>
                                <p className="text-xs text-white/70">Use different number</p>
                              </div>
                            ) : signupPhone.length > 0 && signupPhone.length < 10 ? (
                              <div className="space-y-1">
                                <p className="text-xs text-white/70">Enter 10 digits</p>
                                <div className="flex items-center gap-1">
                                  <div className="flex-1 bg-white/15 rounded-full h-0.5">
                                    <div
                                      className="bg-[#03bf93] h-0.5 rounded-full transition-all duration-300"
                                      style={{ width: `${(signupPhone.length / 10) * 100}%` }}
                                    />
                                  </div>
                                  <span className="text-[9px] text-white/50 ml-1">{signupPhone.length}/10</span>
                                </div>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      )}

                      {/* Privacy */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-zinc-400">
                          <span className="text-[10px] font-bold uppercase tracking-wider">Privacy</span>
                        </div>
                        <div className="pl-1.5 border-l border-white/20">
                          <p className="text-xs text-white/70">Your phone number stays private</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    fieldTooltips[activeFieldId]
                  )}
                </div>
              </div>
              <div
                className="absolute -top-2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-l-transparent border-r-transparent"
                style={{ left: `${tooltipArrowLeft}px`, borderBottomColor: "#03bf93" }}
              />
            </div>,
            document.body,
          )
        : null}

      {disabledTooltipVisible && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={disabledTooltipRef}
              className="fixed z-[95] max-w-[18rem] min-w-0 !bg-zinc-950/95 backdrop-blur-md text-xs rounded-xl px-3 py-2.5 shadow-xl pointer-events-none animate-in fade-in duration-200 break-words"
              style={{
                top: `${disabledTooltipPos.top}px`,
                left: `${disabledTooltipPos.left}px`,
                border: "1px solid rgba(3, 191, 147, 0.45)",
                color: "#ffffff",
              }}
            >
              <div className="flex items-start gap-2 whitespace-normal">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#03bf93]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 281.488 281.488" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                    <path d="M140.744 0C63.138 0 0 63.138 0 140.744s63.138 140.744 140.744 140.744 140.744-63.138 140.744-140.744S218.351 0 140.744 0m0 263.488C73.063 263.488 18 208.426 18 140.744S73.063 18 140.744 18s122.744 55.063 122.744 122.744-55.063 122.744-122.744 122.744" />
                    <path d="m163.374 181.765-16.824 9.849v-71.791a9 9 0 0 0-13.143-7.989l-23.981 12.436a9 9 0 0 0-3.847 12.132 9 9 0 0 0 12.133 3.847l10.838-5.62v72.684a9.003 9.003 0 0 0 9 9 9 9 0 0 0 4.546-1.232l30.371-17.778a9 9 0 0 0 3.221-12.314c-2.511-4.29-8.025-5.734-12.314-3.224" />
                    <circle cx="137.549" cy="86.612" r="12.435" />
                  </svg>
                </span>
                <div className="leading-5 whitespace-normal">
                  <p className="text-sm text-white/80">
                    {isPhoneVerified ? "This field is locked after verification" : "Complete the previous field to unlock this"}
                  </p>
                </div>
              </div>
              <div
                className="absolute -top-2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-l-transparent border-r-transparent"
                style={{ left: `${disabledTooltipArrowLeft}px`, borderBottomColor: "#03bf93" }}
              />
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
