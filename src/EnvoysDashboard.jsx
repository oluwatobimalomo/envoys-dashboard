// ─────────────────────────────────────────────────────────────────────────────
// THE ENVOYS — Membership Retention Dashboard  v5.4
// Geist Variable typography · Envoys forest green and gold palette
// Changes v5.4:
//   • Research Team module — service-feedback viewer with date filter + CSV download
//   • New "research" role added across ROLE_META, NAV, AdminAddUser
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback, useRef } from "react";
import countryTelephoneData from "country-telephone-data";
import {
  Home, Users, UserPlus, Phone, RefreshCw, BarChart2, MessageSquare,
  Flag, QrCode, LogOut, Menu, X, Heart, MapPin, Calendar, ChevronRight,
  AlertCircle, CheckCircle, Clock, Clipboard, Upload, Search, ArrowLeft,
  Star, TrendingUp, Activity, Shield, Edit3, UserCheck, ArrowUpDown,
  FileText, Filter, Download, ChevronDown, Info, Zap, Camera,
  MessageCircle, Gift, Maximize2, Bell, Award, Trophy, Moon,
} from "lucide-react";

import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, AreaChart, Area,
} from "recharts";
import { CREDS_MISSING, sb, uploadVisitPhoto, hashPassword, cascadeRename } from "./lib/supabase.js";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";
import { IonApp, IonButton, IonInput, IonTextarea } from "@ionic/react";
import { Button as UIbutton } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input as UIinput } from "@/components/ui/input";
import { Label as UIlabel } from "@/components/ui/label";
import { Badge as UIbadge } from "@/components/ui/badge";
import { Avatar as UIavatar, AvatarFallback as UIavatarFallback } from "@/components/ui/avatar";
import CallCampaignPage from "./CallCampaignPage.jsx";
import CallAllocationPage from "./CallAllocationPage.jsx";
import MembersFollowupPage from "./MembersFollowupPage.jsx";
import PublicCallDashboardPage from "./PublicCallDashboardPage.jsx";



// ║  MODULE: GLOBAL STYLES & CSS INJECTION                                     ║


(function injectGlobals() {
  if (document.getElementById("envoys-globals")) return;
  const s = document.createElement("style");
  s.id = "envoys-globals";
  s.textContent = `
    *, *::before, *::after { box-sizing: border-box; margin:0; padding:0; }
    html, body, #root { min-height: 100%; height: auto; width: 100%; }
    body { -webkit-font-smoothing: antialiased; overflow-x: hidden; overflow-y: auto; -webkit-overflow-scrolling: touch; }
    @media (max-width: 768px) {
      html, body, #root { min-height: 100%; height: auto; overflow-x: hidden; overflow-y: auto; }
    }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #c5d8cb; border-radius: 4px; }
    /* v6.5 — Members Care table scroller: visible on both axes */
    .mc-scroll::-webkit-scrollbar { width: 8px; height: 8px; }
    .mc-scroll::-webkit-scrollbar-thumb { background: #a9c4b3; border-radius: 6px; }
    .mc-scroll::-webkit-scrollbar-thumb:hover { background: #8fb09c; }
    .mc-scroll { scrollbar-width: thin; scrollbar-color: #a9c4b3 transparent; }
    input, select, textarea, button { font-family: inherit; }
    @keyframes fadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
    .page-enter { animation: fadeIn .2s ease; }

    /* ── v5.8: skeleton shimmer ── */
    @keyframes shimmer { 0% { background-position: -468px 0 } 100% { background-position: 468px 0 } }
    /* ── v6.8: toast slide-in ── */
    @keyframes toastIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    .toast-enter { animation: toastIn .25s ease; }
    .skeleton {
      background: linear-gradient(90deg, #E3EDE7 8%, #F4FAF6 28%, #E3EDE7 48%);
      background-size: 936px 100%;
      animation: shimmer 1.3s linear infinite;
    }
    /* ── v5.8: button press feedback ── */
    button:active:not(:disabled) { transform: scale(.97); }

    /* ── Sidebar width as a CSS variable so every breakpoint can reuse it ── */
    :root { --sidebar-w: 224px; }

    /* ── Mobile viewport-height fix: use dvh where supported so the
         sidebar's bottom edge (Sign Out button) is never hidden behind
         a collapsing browser address bar ── */
    @supports (height: 100dvh) {
      .sidebar { height: 100dvh; }
    }

    /* ── Desktop / default: sidebar fixed, content fills the rest ── */
    .main-content {
      margin-left: var(--sidebar-w);
      width: calc(100% - var(--sidebar-w));
      padding: 2rem;
      min-height: 100vh;
    }
    .content-inner { max-width: 1180px; width: 100%; margin: 0 auto; }

    /* ── Tablet (iPad / small laptop window) ── */
    @media (max-width: 1100px) {
      :root { --sidebar-w: 200px; }
      .main-content { padding: 1.5rem; }
      .content-inner { max-width: 100%; }
      .g4 { grid-template-columns: repeat(2, 1fr) !important; }
    }

    /* ── Mobile ── */
    @media (max-width: 768px) {
      :root { --sidebar-w: 224px; }
      .sidebar      { transform: translateX(-100%); transition: transform .25s ease; }
      .sidebar.open { transform: translateX(0); }
      .main-content { margin-left: 0 !important; width: 100% !important; padding: 1rem !important; }
      .mob-header   { display: flex !important; }
      .g2           { grid-template-columns: 1fr !important; }
      .g4           { grid-template-columns: 1fr 1fr !important; }
      .greport      { grid-template-columns: 1fr !important; }
      .et-head      { flex-direction: column !important; align-items: stretch !important; }
      .et-actions   { width: 100% !important; justify-content: flex-start !important; margin-top: 2px; }
      /* v6.1 — compact StatCards on mobile */
      .statcard       { padding: .75rem .85rem !important; gap: 10px !important; }
      .statcard-icon  { width: 34px !important; height: 34px !important; border-radius: 8px !important; }
      .statcard-value { font-size: 19px !important; }
      /* v6.1 — smaller pipeline chips on mobile */
      .pbar > *       { padding: 3px 8px !important; font-size: 10px !important; }
      .notif-bell-wrap { display: none !important; }
    }

    @media (min-width: 769px) {
      .sidebar    { transform: translateX(0) !important; }
      .mob-header { display: none !important; }
    }

    /* ── v6.2: login layout ── */
    .login-wrap  { display: flex; min-height: 100vh; }
    .login-brand { flex: 1.15; display: flex; }
    .login-panel { flex: 1; display: flex; align-items: center; justify-content: center; padding: 2rem; }
    @media (max-width: 880px) {
      .login-wrap  { flex-direction: column; }
      .login-brand { flex: none; padding: 1.75rem 1.5rem !important; }
      .login-verse { display: none; }
      .login-panel { align-items: flex-start; padding: 2rem 1.25rem 3rem; }
    }
  `;
  document.head.appendChild(s);
})();

// ─────────────────────────────────────────────────────────────────────────────
// v5.7 — Click-to-call
// normalizePhone(): returns a dialable E.164-ish number.
//   "0803 123 4567"    -> "+2348031234567"   (Nigerian local format)
//   "+234 803 123 4567"-> "+2348031234567"
//   "234803..."        -> "+234803..."
//   anything else      -> digits as-is (dialer still handles most cases)
// PhoneLink: renders the number as a tel: link (+ optional WhatsApp chip).
// stopPropagation is critical — many rows have their own onClick (expand /
// select), and tapping the number must dial, not toggle the row.
// ─────────────────────────────────────────────────────────────────────────────

function normalizePhone(raw) {
  if (!raw) return null;
  const p = String(raw).replace(/[^\d+]/g, "");
  if (!p || p.replace(/\D/g, "").length < 7) return null;
  if (p.startsWith("+"))    return p;
  if (p.startsWith("234"))  return `+${p}`;
  if (p.startsWith("0") && p.length === 11) return `+234${p.slice(1)}`;
  return p;
}

function PhoneLink({ phone, withWhatsApp = false, size = 12, bold = false, color }) {
  const tel = normalizePhone(phone);
  if (!phone) return <span>—</span>;
  if (!tel)   return <span>{phone}</span>; // not dialable — show as plain text

  const linkColor = color || C.green;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, verticalAlign: "middle" }}>
      <a href={`tel:${tel}`}
        onClick={e => e.stopPropagation()}
        title={`Call ${phone}`}
        style={{
          color: linkColor, textDecoration: "none",
          fontWeight: bold ? 700 : 600,
          display: "inline-flex", alignItems: "center", gap: 4,
          borderBottom: "none",
        }}>
        <Phone size={size} style={{ flexShrink: 0 }} />{phone}
      </a>
      {withWhatsApp && (
        <a href={`https://wa.me/${tel.replace("+", "")}`}
          target="_blank" rel="noreferrer"
          onClick={e => e.stopPropagation()}
          title={`WhatsApp ${phone}`}
          style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 20, height: 20, borderRadius: "50%",
            background: "#25D36622", color: "#128C4A",
            flexShrink: 0, textDecoration: "none",
          }}>
          <MessageCircle size={12} />
        </a>
      )}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v6.0 — PWA: register the installability service worker (no-op if
// unsupported, e.g. non-HTTPS contexts).
// ─────────────────────────────────────────────────────────────────────────────

(function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
})();


// ║  END MODULE: GLOBAL STYLES & CSS INJECTION                                 ║


// ║  MODULE: SESSION PERSISTENCE                                               ║
// ║  Includes: saveSession(), loadSession(), clearSession()                    ║
const SESSION_KEY = "envoys_session_v2";           // v2: bump forces one clean re-login
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;        // 12 hours

function saveSession(role, user, username) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ role, user, username: username || null, exp: Date.now() + SESSION_TTL_MS }));
  } catch {}
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (s && s.role && s.user && (!s.exp || Date.now() < s.exp)) return s;
    localStorage.removeItem(SESSION_KEY);           // expired or malformed — clear it
    return null;
  } catch { return null; }
}

const LAST_ACTIVE_KEY = "envoys_last_active_v1";

function saveLastActive(activeId) {
  try { localStorage.setItem(LAST_ACTIVE_KEY, activeId || ""); } catch {}
}
function loadLastActive() {
  try { return localStorage.getItem(LAST_ACTIVE_KEY) || null; } catch { return null; }
}
function clearLastActive() {
  try { localStorage.removeItem(LAST_ACTIVE_KEY); } catch {}
}

function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
}


// ║  END MODULE: SESSION PERSISTENCE                                           ║




// ║  MODULE: SHARED HOOKS                                                      ║
// ║  Includes: useRoleUsers()                                                  ║


function useRoleUsers(role) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  // v5.5: accepts a single role string OR an array of roles.
  const roleKey = Array.isArray(role) ? role.join(",") : (role || "");

  useEffect(() => {
    if (!roleKey) { setLoading(false); return; }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const roleFilter = roleKey.includes(",")
          ? `role=in.(${roleKey})`
          : `role=eq.${roleKey}`;
        const rows = await sb(
          `app_users?${roleFilter}&is_active=eq.true&select=display_name,username&order=display_name.asc`
        );
        if (!cancelled) {
          setOptions(
            (rows || []).map(u => ({
              value: u.display_name || u.username,
              label: u.display_name || u.username,
            }))
          );
        }
      } catch (e) {
        console.warn(`useRoleUsers(${roleKey}) fetch failed:`, e.message);
        if (!cancelled) setOptions([]);
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [roleKey]);

  return { options, loading };
}

// ─────────────────────────────────────────────────────────────────────────────
// v7.2 — usePagedScroll: caps initial render to `pageSize` rows and reveals
// `pageSize` more each time the given scroll container nears its bottom.
// `resetSignal` should be a string/number that changes whenever the
// underlying result set changes for a reason OTHER than pagination itself
// (search text, active tab, date range, etc.) — whenever it changes, the
// count resets back down to `pageSize`.
// ─────────────────────────────────────────────────────────────────────────────

function usePagedScroll(resetSignal, totalLength, pageSize = 10) {
  const [visibleCount, setVisibleCount] = useState(pageSize);

  useEffect(() => { setVisibleCount(pageSize); }, [resetSignal, pageSize]);

  const revealMore = useCallback(() => {
    setVisibleCount(c => Math.min(c + pageSize, totalLength || 0));
  }, [pageSize, totalLength]);

  const onScroll = useCallback((e) => {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 80) {
      revealMore();
    }
  }, [revealMore]);

  useEffect(() => {
    const appRoot = document.getElementById("root");
    const appScroller = document.querySelector(".main-content");
    const handlePageScroll = (event) => {
      const fallback = event.currentTarget === window ? document.scrollingElement : event.currentTarget;
      const root = [appRoot, appScroller, fallback].find(el => el && el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY !== "visible");
      if (root && root.scrollTop + root.clientHeight >= root.scrollHeight - 180) revealMore();
    };
    appRoot?.addEventListener("scroll", handlePageScroll, { passive: true });
    appScroller?.addEventListener("scroll", handlePageScroll, { passive: true });
    window.addEventListener("scroll", handlePageScroll, { passive: true });
    return () => {
      appRoot?.removeEventListener("scroll", handlePageScroll);
      appScroller?.removeEventListener("scroll", handlePageScroll);
      window.removeEventListener("scroll", handlePageScroll);
    };
  }, [revealMore]);

  return { visibleCount, onScroll };
}

// ║  END MODULE: SHARED HOOKS                                                  ║




// ║  MODULE: DESIGN TOKENS — PALETTE, FONTS, SHADOWS, STYLE HELPERS           ║
// ║  Includes: C (colours), F (fonts), SHADOW, btn(), card, badge(), dot()    ║


const C = {
  green:        "var(--envoys-green)",
  greenDark:    "var(--envoys-forest-deep)",
  greenDeep:    "var(--envoys-forest)",
  greenMid:     "var(--envoys-green-mid)",
  greenLight:   "var(--envoys-green-soft)",
  greenXLight:  "var(--envoys-green-xsoft)",
  greenBorder:  "var(--envoys-green-border)",
  gold:         "var(--envoys-gold)",
  goldDark:     "var(--envoys-gold-dark)",
  goldLight:    "var(--envoys-gold-soft)",
  goldMid:      "var(--envoys-gold-mid)",
  amber:        "var(--envoys-amber)",
  amberLight:   "var(--envoys-amber-soft)",
  blue:         "var(--envoys-blue)",
  blueLight:    "var(--envoys-blue-soft)",
  bg:           "var(--envoys-canvas)",
  surface:      "var(--envoys-surface)",
  border:       "var(--envoys-border)",
  sidebar:      "var(--envoys-forest)",
  sidebarHover: "rgba(255,255,255,.06)",
  sidebarActive:"rgba(212,146,42,.12)",
  textPrimary:  "var(--envoys-ink)",
  textSecondary:"var(--envoys-text-secondary)",
  textMuted:    "var(--envoys-muted)",
  danger:       "var(--envoys-danger)",
  dangerLight:  "var(--envoys-danger-soft)",
  flag:         "var(--envoys-flag)",
  flagLight:    "var(--envoys-flag-soft)",
  soul:         "var(--envoys-soul)",
  soulLight:    "var(--envoys-soul-soft)",
  research:     "var(--envoys-research)",
  researchLight:"var(--envoys-research-soft)",
  researchBorder:"var(--envoys-research-border)",
};

const alpha = (color, opacity) => `color-mix(in srgb, ${color} ${opacity}%, transparent)`;

const F = {
  head: "var(--ion-font-family)",
  body: "var(--ion-font-family)",
};

const SHADOW = {
  xs: "var(--envoys-shadow-xs)",
  sm: "var(--envoys-shadow-sm)",
  md: "var(--envoys-shadow-md)",
};

const STATUS_META = {
  "Reached":           { label: "Reached",          color: C.green,  bg: C.greenLight  },
  "Call Back":         { label: "Call Back",         color: C.amber,  bg: C.amberLight  },
  "Incorrect Contact": { label: "Incorrect Contact", color: C.danger, bg: C.dangerLight },
};
const CALL_STATUS_OPTIONS = [
  { value: "Reached",            label: "Reached: spoke with the VIP"   },
  { value: "Not Reached",        label: "Not Reached: did not answer"       },
  { value: "Callback Requested", label: "Callback Requested by VIP" },
  { value: "Wrong Number",       label: "Wrong Number/Invalid"                  },
];
function normaliseStatus(raw) {
  if (!raw) return null;
  if (raw === "Reached")      return "Reached";
  if (raw === "Wrong Number") return "Incorrect Contact";
  return "Call Back";
}
function statusMeta(raw) {
  const norm = normaliseStatus(raw) || raw;
  return STATUS_META[norm] || { label: norm, color: C.textMuted, bg: C.bg };
}

const ROLE_META = {
  admin:    { label: "Admin",           color: C.goldDark,   bg: C.goldLight    },
  dofficer: { label: "Data Officer",    color: C.green,      bg: C.greenLight   },
  expteam:  { label: "Experience Team", color: C.green,      bg: C.greenLight   },
  pasteam:  { label: "Pastoral Team",   color: C.goldDark,   bg: C.goldLight    },
  soulcare: { label: "Soul Care",       color: C.soul,       bg: C.soulLight    },
  research:      { label: "Research Team",   color: C.research, bg: C.researchLight },
  experienceadmin: { label: "Exp. Admin",    color: C.blue,     bg: C.blueLight     },
  soulcareadmin:   { label: "Soul Care Admin", color: C.soul,   bg: C.soulLight     },
  testimonyteam:   { label: "Testimony Team",  color: C.goldDark, bg: C.goldLight   },
  trainingteam:    { label: "Training Team",   color: C.gold,     bg: C.goldLight   },
  connectcentre: { label: "Connect Centre", color: C.soul, bg: C.soulLight },
};

const NAV_ICONS = {
  admin_overview: Home, admin_users: Users, admin_adduser: UserPlus,
  firsttimers: Users, addmember: UserPlus, report: BarChart2,
  allfeedback: MessageSquare, flagged: Flag, qrcode: QrCode,
  callqueue: Phone, callbacks: RefreshCw, mycalls: Phone,
  research_feedback: FileText,
  general_feedback: MessageSquare,
  assign_calls: UserCheck,
  experience_dashboard: BarChart2,
  completed_pipelines: FileText,
  feedback_qr: QrCode,
  testimony_qr: QrCode,
  testimony_bank: Star,
  members_care: Heart,
  vip_contact: MessageCircle,
  envoys_visitors: Users,
  nc_assign: UserCheck,
  nc_mine: Clipboard,
  nc_qr: QrCode,
  nc_report: TrendingUp,
  soulcare_dashboard: BarChart2,
  steward_care: Shield,
  care_priority_list: AlertCircle,
  sc_assign_calls: UserCheck,
  sc_call_queue: Phone,
  sc_calls_analytics: Activity,
  available_for_visitation: MapPin,
  sc_my_calls: Phone,
  connect_centre_prospects: MapPin,
  vip_journey_dashboard: TrendingUp,
  nom_registry: Moon,
  nom_qr: QrCode,
  mercy_convention_2026_registry: Award,
  mercy_convention_2026_qr: QrCode,
  steward_appraisal_results: Trophy,
  appraisal_qr: QrCode,
  training_module: Award,
};

const NAV = {
  admin: [
    { id: "admin_overview", label: "Overview"     },
    { id: "admin_users",    label: "Users"         },
    { id: "admin_adduser",  label: "Add User"      },
    { id: "firsttimers",   label: "First-Timers"  },
    { id: "vip_contact",   label: "VIP Contact"   },
    { id: "assign_calls",        label: "Assign Calls"        },
    { id: "completed_pipelines", label: "Completed Pipelines" },
    { id: "envoys_visitors",     label: "Envoys Visitors"     },
    { id: "callqueue",           label: "Call Queue"          },
    { id: "experience_dashboard", label: "Analytics Dashboard" },
    { id: "vip_journey_dashboard", label: "VIP Journey Dashboard" },
    { id: "nc_registry",   label: "Registry" },
    { id: "nc_qr",         label: "QR Code" },
    { id: "nc_assign",     label: "Assign Calls" },
    { id: "nc_mine",       label: "Call Queue" },
    { id: "nc_report",     label: "New Converts Retention" },
    { id: "training_module", label: "Training Module" },
    { id: "steward_care",  label: "Stewards Care" },
    { id: "members_care",  label: "Members Care" },
    { id: "care_priority_list", label: "Care Priority List" },
    { id: "sc_assign_calls", label: "Assign Calls" },
    { id: "sc_call_queue",   label: "Call Queue" },
    { id: "flagged",       label: "Flagged"       },
    { id: "research_feedback", label: "VIPs Feedback"  },
    { id: "general_feedback",  label: "General Feedback" },
    { id: "feedback_qr",   label: "Feedback QR"   },
    { id: "testimony_qr", label: "Testimony QR"   },
    { id: "qrcode",        label: "VIPs QR Code"       },
    { id: "testimony_bank", label: "Testimony Bank" },
    { id: "soulcare_dashboard", label: "Retention Dashboard" },
    { id: "sc_calls_analytics", label: "Calls Analytics" },
    { id: "available_for_visitation", label: "Available for Visitation" },
    { id: "nom_registry",  label: "Night of Mercy" },
    { id: "nom_qr",        label: "NOM QR Code" },
    { id: "mercy_convention_2026_registry", label: "Mercy Convention 2026" },
    { id: "mercy_convention_2026_qr", label: "Convention QR Code" },
    { id: "appraisal_qr",  label: "Appraisal QR" },
    { id: "steward_appraisal_results", label: "Stewards Appraisal" },
  ],
  dofficer: [
    { id: "firsttimers",   label: "First-Timers"  },
    { id: "vip_contact",   label: "VIP Contact"   },
    { id: "addmember",     label: "Add Record"    },
    { id: "qrcode",        label: "QR Code"       },
    { id: "nc_registry",   label: "Registry" },
    { id: "nc_qr",         label: "QR Code" },
    { id: "nom_registry",  label: "Night of Mercy" },
    { id: "nom_qr",        label: "NOM QR Code" },
    { id: "mercy_convention_2026_registry", label: "Mercy Convention 2026" },
    { id: "mercy_convention_2026_qr", label: "Convention QR Code" },
  ],
  expteam: [
    { id: "mycalls",       label: "My Calls"      },
    { id: "callqueue",     label: "Call Queue"    },
    { id: "callbacks",     label: "Call Backs"    },
    { id: "allfeedback",   label: "All Feedback"  },
    { id: "flagged",       label: "Flagged"       },
    { id: "experience_dashboard", label: "Analytics Dashboard" },
  ],
  pasteam: [
    { id: "report",        label: "Report"        },
    { id: "allfeedback",   label: "All Feedback"  },
    { id: "flagged",       label: "Flagged"       },
    { id: "nc_report",     label: "New Converts Retention" },
    { id: "soulcare_dashboard", label: "Retention Dashboard" },
    { id: "sc_calls_analytics", label: "Calls Analytics" },
    { id: "vip_journey_dashboard", label: "VIP Journey Dashboard" },
    { id: "appraisal_qr",  label: "Appraisal QR" },
    { id: "steward_appraisal_results", label: "Stewards Appraisal" },
  ],
  soulcare: [
    { id: "envoys_visitors",  label: "Envoys Visitors" },
    { id: "steward_care",  label: "Stewards Care" },
    { id: "members_care",     label: "Members Care" },
    { id: "care_priority_list", label: "Care Priority List" },
    { id: "sc_my_calls",     label: "My Assigned Calls" },
    { id: "nc_mine",          label: "Call Queue" },
    { id: "nc_report",        label: "New Converts Retention" },
  ],
  soulcareadmin: [
    { id: "envoys_visitors",     label: "Envoys Visitors"     },
    { id: "steward_care",        label: "Stewards Care" },
    { id: "members_care",        label: "Members Care" },
    { id: "care_priority_list", label: "Care Priority List" },
    { id: "sc_assign_calls",    label: "Assign Calls" },
    { id: "sc_call_queue",      label: "Call Queue" },
    { id: "completed_pipelines", label: "Completed Pipelines" },
    { id: "nc_registry",         label: "Registry"            },
    { id: "nc_qr",               label: "QR Code"      },
    { id: "nc_assign",           label: "Assign Calls"        },
    { id: "nc_mine",             label: "Call Queue"          },
    { id: "nc_report",           label: "New Converts Retention" },
    { id: "soulcare_dashboard",  label: "Retention Dashboard" },
    { id: "sc_calls_analytics",  label: "Calls Analytics" },
    { id: "available_for_visitation", label: "Available for Visitation" },
    { id: "vip_journey_dashboard", label: "VIP Journey Dashboard" },
  ],
  research: [
    { id: "research_feedback", label: "Service Feedback" },
    { id: "feedback_qr",       label: "Feedback QR" },
    { id: "general_feedback",  label: "General Feedback" },
  ],
  testimonyteam: [
    { id: "testimony_bank", label: "Testimony Bank" },
    { id: "testimony_qr",   label: "Testimony QR"   },
  ],
  trainingteam: [
    { id: "training_module", label: "Training Module" },
  ],
  experienceadmin: [
  { id: "assign_calls",        label: "Assign Calls"        },
  { id: "completed_pipelines", label: "Completed Pipelines" },
  { id: "envoys_visitors",     label: "Envoys Visitors"     },
  { id: "callqueue",           label: "Call Queue"          },
  { id: "allfeedback",         label: "All Feedback"        },
  { id: "flagged",             label: "Flagged"             },
  { id: "experience_dashboard", label: "Analytics Dashboard" },
  { id: "vip_journey_dashboard", label: "VIP Journey Dashboard" },
],
connectcentre: [
  { id: "connect_centre_prospects", label: "Prospective Members" },
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// v5.6 — Sidebar grouping. Roles listed here get labelled, collapsible
// sections; roles not listed keep the flat list. Any NAV item not covered
// by a group falls into an automatic "Other" section (safety net), so
// adding new pages to NAV can never make them disappear from the sidebar.
// ─────────────────────────────────────────────────────────────────────────────

const NAV_GROUPS = {
  dofficer: [
    { title: "First-Timers", ids: ["firsttimers", "vip_contact", "addmember", "qrcode"] },
    { title: "New Converts", ids: ["nc_registry", "nc_qr"] },
    { title: "Night of Mercy", ids: ["nom_registry", "nom_qr"] },
    { title: "Mercy Convention 2026", ids: ["mercy_convention_2026_registry", "mercy_convention_2026_qr"] },
  ],
  admin: [
    { title: "Administration",   ids: ["admin_overview", "admin_users", "admin_adduser"] },
    { title: "First-Timers",     ids: ["firsttimers", "vip_contact", "qrcode"] },
    { title: "Experience Team",  ids: ["assign_calls", "callqueue", "experience_dashboard"] },
    { title: "VIP Retention Funnel", ids: ["completed_pipelines", "envoys_visitors", "vip_journey_dashboard"] },
    { title: "New Converts",     ids: ["nc_qr", "nc_registry", "nc_assign", "nc_mine", "nc_report", "training_module"] },
    { title: "Care Channels",    ids: ["members_care", "steward_care", "care_priority_list", "sc_assign_calls", "sc_call_queue", "soulcare_dashboard", "sc_calls_analytics", "available_for_visitation"] },
    { title: "Pastoral",        ids: ["report", "allfeedback", "flagged"] },
    { title: "Research",         ids: ["research_feedback", "general_feedback", "feedback_qr"] },
    { title: "Testimonies",      ids: ["testimony_bank", "testimony_qr"] },
    { title: "Connect Centre",   ids: ["connect_centre_prospects"] },
    { title: "Night of Mercy",   ids: ["nom_registry", "nom_qr"] },
    { title: "Mercy Convention 2026", ids: ["mercy_convention_2026_registry", "mercy_convention_2026_qr"] },
    { title: "Stewards Appraisal", ids: ["appraisal_qr", "steward_appraisal_results"] },
  ],
  soulcareadmin: [
    { title: "VIP Retention Funnel", ids: ["completed_pipelines", "envoys_visitors", "vip_journey_dashboard"] },
    { title: "New Converts",     ids: ["nc_qr", "nc_registry", "nc_assign", "nc_mine", "nc_report"] },
    { title: "Care Channels",    ids: ["members_care", "steward_care", "care_priority_list", "sc_assign_calls", "sc_call_queue", "soulcare_dashboard", "sc_calls_analytics", "available_for_visitation"] },
    { title: "Oversight",   ids: ["completed_pipelines", "soulcare_dashboard"] },
  ],

  soulcare: [
    { title: "VIP Retention Funnel", ids: ["envoys_visitors"] },
    { title: "New Converts",     ids: ["nc_mine", "nc_report"] },
    { title: "Care Channels",    ids: ["members_care", "steward_care", "care_priority_list", "sc_my_calls"] },
  ],

  experienceadmin: [
    { title: "Calls",    ids: ["assign_calls", "callqueue", "completed_pipelines", "envoys_visitors", "experience_dashboard", "vip_journey_dashboard"] },
    { title: "Feedback", ids: ["allfeedback", "flagged"] },
  ],
};

function buildNavSections(role) {
  const items  = NAV[role] || [];
  const groups = NAV_GROUPS[role];
  if (!groups) return [{ title: null, items }]; // flat list — unchanged behaviour

  const byId = {};
  items.forEach(i => { byId[i.id] = i; });

  const used = new Set();
  const sections = groups
    .map(g => ({
      title: g.title,
      items: g.ids.map(id => byId[id]).filter(Boolean),
    }))
    .filter(s => s.items.length > 0);

  sections.forEach(s => s.items.forEach(i => used.add(i.id)));
  const leftovers = items.filter(i => !used.has(i.id));
  if (leftovers.length) sections.push({ title: "Other", items: leftovers });

  return sections;
}

const inputBase = {
  width: "100%", minHeight: "var(--envoys-control-height)", padding: "9px 13px", borderRadius: "var(--envoys-radius-control)",
  border: `1.5px solid ${C.border}`, fontSize: 14, color: C.textPrimary,
  background: C.surface, outline: "none", fontFamily: F.body,
  transition: "border-color .15s, box-shadow .15s", display: "block",
};

const BTN_STYLES = {
  primary: { background: C.green,   color: "#fff", border: "none" },
  gold:    { background: C.gold,    color: "#fff", border: "none" },
  amber:   { background: C.amber,   color: "#fff", border: "none" },
  danger:  { background: C.danger,  color: "#fff", border: "none" },
  soul:    { background: C.soul,    color: "#fff", border: "none" },
  outline: { background: "transparent", color: C.green, border: `1.5px solid ${C.green}` },
  ghost:   { background: C.bg, color: C.textSecondary, border: `1.5px solid ${C.border}` },
};
const btn = (variant = "primary", extra = {}) => ({
  padding: "9px 18px", borderRadius: "var(--envoys-radius-control)", cursor: "pointer",
  fontWeight: 600, fontSize: 14, fontFamily: F.body, lineHeight: 1.4,
  display: "inline-flex", alignItems: "center", gap: 7,
  transition: "opacity .15s, box-shadow .15s",
  boxShadow: SHADOW.xs,
  ...(BTN_STYLES[variant] || BTN_STYLES.ghost),
  ...extra,
});

const card = {
  background: C.surface, borderRadius: "var(--envoys-radius-card)", border: `1px solid ${C.border}`,
  padding: "var(--envoys-space-5)", boxShadow: SHADOW.sm,
  transition: "transform .15s ease, box-shadow .15s ease",
};

// v5.8 — spread {...lift} onto any list-row card that has no other
// onMouseOver/onMouseOut handlers of its own.
const lift = {
  onMouseOver: e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = SHADOW.md; },
  onMouseOut:  e => { e.currentTarget.style.transform = "translateY(0)";    e.currentTarget.style.boxShadow = SHADOW.xs; },
};

const badge = (color, bg, extra = {}) => ({
  display: "inline-flex", alignItems: "center", gap: 5,
  padding: "3px 10px", borderRadius: 20, fontSize: 12,
  fontWeight: 600, color, background: bg, whiteSpace: "nowrap",
  letterSpacing: ".01em", ...extra,
});

const dot = (color) => ({
  width: 7, height: 7, borderRadius: "50%",
  background: color, flexShrink: 0, display: "inline-block",
});

function parseAreas(raw) {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  try { const p = JSON.parse(raw); return Array.isArray(p) ? p : []; }
  catch { return []; }
}


// ║  END MODULE: DESIGN TOKENS — PALETTE, FONTS, SHADOWS, STYLE HELPERS       ║




// ║  MODULE: SHARED UI PRIMITIVES                                              ║
// ║  Includes: FieldInput, PhotoUpload, Logo, Alert, CredsBanner,             ║
// ║            PageHeader, StatCard, SH (Section Heading)                     ║


function FieldInput({ label, id, type = "text", required, value, onChange,
  placeholder, options, hint, disabled, className = "" }) {
  const wrap = (children) => (
    <div className={`input-field ${className}`.trim()} style={{ marginBottom: 16 }}>
      {label && (
        <UIlabel htmlFor={id} className="input-field-label">
          {label}{required && <span style={{ color: C.danger }}> *</span>}
        </UIlabel>
      )}
      {children}
      {hint && <div className="input-field-hint">{hint}</div>}
    </div>
  );

  if (type === "select") return wrap(
    <select id={id} value={value ?? ""} onChange={onChange} aria-label={label}
      required={required} disabled={disabled} className="field-control">
      <option value="">Select…</option>
      {(options || []).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );

  if (type === "date") return wrap(
    <div className={`field-date-control${value ? " has-value" : " is-empty"}`}>
      <input id={id} type="date" value={value ?? ""} onChange={onChange}
        aria-label={label} required={required} disabled={disabled} className="field-control" />
      {!value && <span className="field-date-placeholder" aria-hidden="true">Select date</span>}
    </div>
  );

  if (type === "textarea") return wrap(
    <IonTextarea id={id} fill="outline" shape="round" value={value} onIonInput={event => onChange?.({ target: { value: event.detail.value ?? "" } })} placeholder={placeholder}
      rows={3} required={required} disabled={disabled} aria-label={label} className="field-control" />
  );

  if (type === "multicheck") {
    const sel = Array.isArray(value) ? value : [];
    return wrap(
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 2 }}>
        {(options || []).map(o => {
          const on = sel.includes(o.value);
          return (
            <button key={o.value} type="button"
              onClick={() => onChange(on ? sel.filter(x => x !== o.value) : [...sel, o.value])}
              style={{
                padding: "6px 13px", borderRadius: 20, fontSize: 13, cursor: "pointer",
                border: `1.5px solid ${on ? C.green : C.border}`,
                background: on ? C.greenLight : C.surface,
                color: on ? C.green : C.textSecondary,
                fontWeight: on ? 700 : 400, fontFamily: F.body, transition: "all .15s",
              }}>
              {o.label}
            </button>
          );
        })}
      </div>
    );
  }

  if (type === "toggle") {
    return (
      <div style={{ marginBottom: 16 }}>
        <label style={{
          display: "flex", alignItems: "center", gap: 10,
          cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 13, fontWeight: 600, color: C.textSecondary, fontFamily: F.body,
        }}>
          <div onClick={() => !disabled && onChange(!value)}
            style={{
              width: 40, height: 22, borderRadius: 11,
              background: value ? C.flag : C.border,
              position: "relative", transition: "background .2s", flexShrink: 0,
            }}>
            <div style={{
              position: "absolute", top: 3, left: value ? 20 : 3, width: 16, height: 16,
              borderRadius: "50%", background: "#fff", transition: "left .2s", boxShadow: SHADOW.xs,
            }} />
          </div>
          {label}
          {value && (
            <span style={{
              fontSize: 11, color: C.flag, fontWeight: 700,
              background: C.flagLight, padding: "2px 8px", borderRadius: 10,
            }}>⚠ Will be flagged</span>
          )}
        </label>
        {hint && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4, marginLeft: 50 }}>{hint}</div>}
      </div>
    );
  }

  if (type === "bool-toggle") {
    return (
      <div style={{ marginBottom: 16 }}>
        <label style={{
          display: "flex", alignItems: "center", gap: 10,
          cursor: "pointer", fontSize: 13, fontWeight: 600, color: C.textSecondary, fontFamily: F.body,
        }}>
          <div onClick={() => onChange(!value)}
            style={{
              width: 40, height: 22, borderRadius: 11,
              background: value ? C.green : C.border,
              position: "relative", transition: "background .2s", flexShrink: 0,
            }}>
            <div style={{
              position: "absolute", top: 3, left: value ? 20 : 3, width: 16, height: 16,
              borderRadius: "50%", background: "#fff", transition: "left .2s", boxShadow: SHADOW.xs,
            }} />
          </div>
          {label}
        </label>
        {hint && <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4, marginLeft: 50 }}>{hint}</div>}
      </div>
    );
  }

  return wrap(
    <IonInput id={id} type={type} fill="outline" shape="round" value={value} onIonInput={event => onChange?.({ target: { value: event.detail.value ?? "" } })}
      required={required} placeholder={placeholder} disabled={disabled} aria-label={label}
      className="field-control" />
  );
}

function PhotoUpload({ value, onChange, existingUrl }) {
  const fileRef = useRef();
  const [preview, setPreview] = useState(existingUrl || null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setErr("Please select an image file."); return; }
    if (file.size > 10 * 1024 * 1024) { setErr("Image must be under 10 MB."); return; }
    setErr("");
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);
    try {
      const remoteUrl = await uploadVisitPhoto(file);
      onChange(remoteUrl);
    } catch (e) {
      setErr(`Upload failed: ${e.message}`);
      setPreview(existingUrl || null);
      onChange(existingUrl || "");
    }
    setUploading(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const clear = () => {
    setPreview(null);
    onChange("");
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginBottom: 5, fontFamily: F.body }}>
        Visit Photo <span style={{ fontWeight: 400, color: C.textMuted }}>(optional)</span>
      </div>

      {preview ? (
        <div style={{ position: "relative", display: "inline-block" }}>
          <img src={preview} alt="Upload visit"
            style={{
              width: "100%", maxWidth: 320, height: 200, objectFit: "cover",
              borderRadius: 10, border: `1.5px solid ${C.border}`, display: "block",
            }} />
          {uploading && (
            <div style={{
              position: "absolute", inset: 0, background: "rgba(27,58,45,.65)",
              borderRadius: 10, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: 8,
            }}>
              <div style={{
                width: 28, height: 28, border: "3px solid rgba(255,255,255,.3)",
                borderTopColor: "#fff", borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }} />
              <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>Uploading…</span>
            </div>
          )}
          {!uploading && (
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
              <button type="button" style={btn("ghost", { padding: "6px 12px", fontSize: 12 })}
                onClick={() => fileRef.current?.click()}>
                <Camera size={12} />Change Photo
              </button>
              <button type="button" style={btn("danger", { padding: "6px 12px", fontSize: 12 })}
                onClick={clear}>
                Remove
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={() => fileRef.current?.click()}
          style={{
            border: `1px solid ${C.greenBorder}`, borderRadius: 10,
            background: C.greenXLight, padding: "28px 20px",
            textAlign: "center", cursor: "pointer", transition: "border-color .15s, background .15s",
          }}
          onMouseOver={e => {
            e.currentTarget.style.borderColor = C.green;
            e.currentTarget.style.background = C.greenLight;
          }}
          onMouseOut={e => {
            e.currentTarget.style.borderColor = C.greenBorder;
            e.currentTarget.style.background = C.greenXLight;
          }}>
          <Camera size={28} color={C.green} style={{ marginBottom: 8, opacity: .7 }} />
          <div style={{ fontWeight: 600, fontSize: 13, color: C.textSecondary, marginBottom: 3 }}>
            Upload a visit photo
          </div>
          <div style={{ fontSize: 12, color: C.textMuted }}>
            Click to browse or drag & drop · JPG, PNG, HEIC · Max 10 MB
          </div>
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
        onChange={e => handleFile(e.target.files[0])} />

      {err && (
        <div style={{ fontSize: 12, color: C.danger, marginTop: 6, display: "flex", alignItems: "center", gap: 4 }}>
          <AlertCircle size={12} />{err}
        </div>
      )}

      <div style={{ fontSize: 11, color: C.textMuted, marginTop: 5 }}>
        💡 Photos uploaded from{" "}
        <code style={{ background: C.bg, padding: "1px 4px", borderRadius: 3 }}>your device</code>{" "}
        are stored securely.
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function Logo({ size = 48 }) {
  const [failed, setFailed] = useState(false);
  if (failed) return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: C.green,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * .42, fontWeight: 800, color: "#fff", fontFamily: F.head, flexShrink: 0,
    }}>E</div>
  );
  return (
    <img src="/logo.png" alt="The Envoys" onError={() => setFailed(true)}
      style={{ width: size, height: size, objectFit: "contain", flexShrink: 0, display: "block" }} />
  );
}

function Alert({ type, msg, onClose }) {
  if (!msg) return null;
  const col = type === "error" ? C.danger : type === "warn" ? C.amber : C.green;
  const bg  = type === "error" ? C.dangerLight : type === "warn" ? C.amberLight : C.greenLight;
  const Icon = type === "error" ? AlertCircle : type === "warn" ? AlertCircle : CheckCircle;
  return (
    <div style={{
      background: bg, border: `1px solid ${col}22`, borderLeft: `3px solid ${col}`,
      borderRadius: 8, padding: "10px 14px", fontSize: 13, color: col,
      display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 16,
    }}>
      <Icon size={15} style={{ marginTop: 1, flexShrink: 0 }} />
      <span style={{ flex: 1, lineHeight: 1.5 }}>{msg}</span>
      {onClose && (
        <button onClick={onClose} style={{
          background: "none", border: "none", cursor: "pointer", color: col,
          fontWeight: 700, fontSize: 18, lineHeight: 1, padding: 0, flexShrink: 0, opacity: .7,
        }}>×</button>
      )}
    </div>
  );
}

function CredsBanner() {
  return (
    <Alert type="error" msg="Supabase project configuration is missing. Set it in src/lib/supabase.js." />
  );
}

function PageHeader({ title, subtitle, action }) {
  return (
    <header className="page-header" style={{
      display: "flex", justifyContent: "space-between", alignItems: "flex-start",
      marginBottom: 24, flexWrap: "wrap", gap: 12,
    }}>
      <div>
        <h1 style={{
          margin: 0, fontSize: 22, fontFamily: F.head, fontWeight: 800,
          color: C.textPrimary, letterSpacing: "-.01em",
        }}>{title}</h1>
        {subtitle && <p style={{ margin: "4px 0 0", fontSize: 13, color: C.textMuted }}>{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

function StatCard({ label, value, icon: Icon, accent = C.green, sub, onClick }) {
  const content = (
    <>
      <div className="statcard-icon" style={{
        width: 44, height: 44, borderRadius: 10, background: `color-mix(in srgb, ${accent} 9%, white)`,
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}>
        {Icon && <Icon size={20} color={accent} strokeWidth={1.8} aria-hidden="true" />}
      </div>
      <div className="statcard-copy" style={{ flex: 1, minWidth: 0 }}>
        <div className="statcard-value" style={{
          fontSize: 26, fontWeight: 800, color: accent, fontFamily: F.head, lineHeight: 1.1,
        }}><CountUp value={value} /></div>
        <div className="statcard-label" style={{ fontSize: 12, color: C.textMuted, marginTop: 2 }}>{label}</div>
        {sub && <div className="statcard-sub" style={{ fontSize: 11, color: accent, marginTop: 1 }}>{sub}</div>}
      </div>
    </>
  );
  return (
    onClick ? (
      <UIbutton type="button" variant="outline" onClick={onClick} className="statcard statcard-action" style={{ borderLeft: `3px solid ${accent}` }}>
        {content}
      </UIbutton>
    ) : (
      <Card className="statcard" style={{ borderLeft: `3px solid ${accent}` }}>
        <CardContent className="statcard-content">{content}</CardContent>
      </Card>
    )
  );
}

function SH({ title, icon: Icon }) {
  return (
    <div className="section-heading" style={{
      display: "flex", alignItems: "center", gap: 8, fontSize: 11, fontWeight: 700,
      letterSpacing: ".08em", color: C.textMuted, textTransform: "uppercase",
      marginBottom: 16, paddingBottom: 8, borderBottom: `1.5px solid ${C.greenLight}`,
      fontFamily: F.head,
    }}>
      {Icon && <Icon size={13} strokeWidth={2} />}
      {title}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v6.0 — InstallBanner: appears only when the browser signals the app is
// installable (Chrome/Edge/Android). Dismissal is remembered.
// ─────────────────────────────────────────────────────────────────────────────

function InstallBanner() {
  const [promptEvt, setPromptEvt] = useState(null);
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem("envoys_install_dismissed") === "1"; } catch { return false; }
  });

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setPromptEvt(e); };
    const onInstalled = () => setPromptEvt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    setDismissed(true);
    try { localStorage.setItem("envoys_install_dismissed", "1"); } catch {}
  };

  const install = async () => {
    if (!promptEvt) return;
    promptEvt.prompt();
    await promptEvt.userChoice.catch(() => {});
    setPromptEvt(null);
  };

  if (!promptEvt || dismissed) return null;

  return (
    <div style={{
      position: "fixed", bottom: 16, right: 16, left: "auto", zIndex: 300,
      background: C.sidebar, color: "#fff", borderRadius: 12,
      padding: "12px 16px", boxShadow: SHADOW.md, maxWidth: 320,
      display: "flex", alignItems: "center", gap: 12,
    }} className="page-enter">
      <Download size={18} color={C.goldMid} style={{ flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 13, fontFamily: F.head }}>Install Envoys Retention App</div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,.65)", marginTop: 2 }}>
          Add to your home screen for one-tap access.
        </div>
      </div>
      <button style={btn("gold", { padding: "6px 12px", fontSize: 12 })} onClick={install}>Install</button>
      <button onClick={dismiss} style={{
        background: "none", border: "none", color: "rgba(255,255,255,.5)",
        cursor: "pointer", fontSize: 18, lineHeight: 1, padding: 0,
      }}>×</button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v6.8 — Toast notification bus. No Context/Provider required: any
// component can call toast.success(...) / toast.error(...) / toast.info(...)
// once <ToastHost /> is mounted once, anywhere in the tree (see App()).
// ─────────────────────────────────────────────────────────────────────────────

let _toastListeners = [];
let _toastIdSeq = 0;

function _pushToast(message, type) {
  const t = { id: ++_toastIdSeq, message, type };
  _toastListeners.forEach(fn => fn(t));
}

const toast = {
  success: (msg) => _pushToast(msg, "success"),
  error:   (msg) => _pushToast(msg, "error"),
  info:    (msg) => _pushToast(msg, "info"),
};

function ToastHost() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handle = (t) => {
      setToasts(prev => [...prev, t]);
      setTimeout(() => setToasts(prev => prev.filter(x => x.id !== t.id)), 4200);
    };
    _toastListeners.push(handle);
    return () => { _toastListeners = _toastListeners.filter(fn => fn !== handle); };
  }, []);

  const dismiss = (id) => setToasts(prev => prev.filter(t => t.id !== id));

  const META = {
    success: { icon: CheckCircle, color: C.green,  bg: C.greenLight  },
    error:   { icon: AlertCircle, color: C.danger, bg: C.dangerLight },
    info:    { icon: Info,        color: C.blue,   bg: C.blueLight   },
  };

  if (toasts.length === 0) return null;

  return (
    <div style={{
      position: "fixed", bottom: 20, right: 20, zIndex: 700,
      display: "flex", flexDirection: "column", gap: 10,
      maxWidth: 360, width: "calc(100vw - 40px)",
    }}>
      {toasts.map(t => {
        const m = META[t.type] || META.info;
        const Icon = m.icon;
        return (
          <div key={t.id} className="toast-enter" style={{
            display: "flex", alignItems: "flex-start", gap: 10,
            background: "#fff", borderRadius: 10, boxShadow: SHADOW.md,
            border: `1px solid ${m.color}30`, borderLeft: `3px solid ${m.color}`,
            padding: "12px 14px",
          }}>
            <Icon size={16} color={m.color} style={{ flexShrink: 0, marginTop: 1 }} />
            <div style={{ flex: 1, fontSize: 13, color: C.textPrimary, lineHeight: 1.5 }}>{t.message}</div>
            <button onClick={() => dismiss(t.id)} style={{
              background: "none", border: "none", cursor: "pointer", color: C.textMuted,
              padding: 0, lineHeight: 1, fontSize: 16, flexShrink: 0,
            }}>×</button>
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v6.8 — Notification Bell: aggregates flagged records, pending account
// requests (admin only), and due-today follow-ups for the signed-in user.
//
// Scoping note: the "due" count here is a fast approximation (queries the
// user's own call_feedback / soul_care_visits directly) rather than the
// exact pipeline-aware logic in DueTodayPanel (v5.9) — good enough for a
// badge count. Clicking through takes you to My Calls / My Visits, where
// the precise DueTodayPanel logic applies.
// ─────────────────────────────────────────────────────────────────────────────

function useNotificationData(role, user) {
  const [data, setData] = useState({ flagCount: 0, pendingCount: 0, dueCount: 0, loading: true });

  const load = useCallback(async () => {
    try {
      const todayStr = new Date().toISOString().slice(0, 10);
      const calls = [
        sb("call_feedback?flagged_for_pastoral=eq.true&select=id").catch(() => []),
      ];
      if (role === "admin") {
        calls.push(sb("app_users?is_pending=eq.true&select=id").catch(() => []));
      } else {
        calls.push(Promise.resolve([]));
      }
      if (user && (role === "expteam" || role === "experienceadmin" || role === "admin")) {
        calls.push(sb(`call_feedback?caller_name=eq.${encodeURIComponent(user)}&follow_up_date=lte.${todayStr}&select=id`).catch(() => []));
      } else {
        calls.push(Promise.resolve([]));
      }
      const [flagged, pending, dueCalls] = await Promise.all(calls);
      setData({
        flagCount:    (flagged || []).length,
        pendingCount: (pending || []).length,
        dueCount:     (dueCalls || []).length,
        loading: false,
      });
    } catch {
      setData(d => ({ ...d, loading: false }));
    }
  }, [role, user]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 120000); // refresh every 2 minutes
    return () => clearInterval(interval);
  }, [load]);

  return { ...data, reload: load };
}

function NotificationBell({ role, user, setActive, inline = false }) {
  const { flagCount, pendingCount, dueCount, loading, reload } = useNotificationData(role, user);
  const [open, setOpen] = useState(false);
  const total = flagCount + pendingCount + dueCount;

  const flagTargetId = (NAV[role] || []).some(n => n.id === "flagged") ? "flagged" : null;
  const dueTargetId = role === "expteam" || role === "experienceadmin" ? "mycalls" : null;

  const goTo = (id) => { if (id) { setActive(id); setOpen(false); reload(); } };

  const items = [];
  if (flagCount > 0 && flagTargetId) {
    items.push({
      key: "flag", color: C.danger, bg: C.dangerLight, icon: Flag,
      text: `${flagCount} record${flagCount !== 1 ? "s" : ""} flagged for pastoral attention`,
      onClick: () => goTo(flagTargetId),
    });
  }
  if (pendingCount > 0 && role === "admin") {
    items.push({
      key: "pending", color: C.goldDark, bg: C.goldLight, icon: UserPlus,
      text: `${pendingCount} account request${pendingCount !== 1 ? "s" : ""} awaiting approval`,
      onClick: () => goTo("admin_users"),
    });
  }
  if (dueCount > 0 && dueTargetId) {
    items.push({
      key: "due", color: C.amber, bg: C.amberLight, icon: Clock,
      text: `${dueCount} follow-up${dueCount !== 1 ? "s" : ""} due today or overdue`,
      onClick: () => goTo(dueTargetId),
    });
  }

  return (
    <div
      style={inline
        ? { position: "relative", zIndex: 200 }
        : { position: "fixed", top: 16, right: 16, zIndex: 200 }}
      className={inline ? "notif-bell-inline" : "notif-bell-wrap"}>
      <button onClick={() => setOpen(o => { const next = !o; if (next) reload(); return next; })} style={{
        position: "relative", width: inline ? 32 : 40, height: inline ? 32 : 40, borderRadius: "50%",
        background: inline ? "rgba(255,255,255,.08)" : C.surface,
        border: `1px solid ${inline ? "rgba(255,255,255,.15)" : C.border}`,
        boxShadow: inline ? "none" : SHADOW.xs,
        display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
      }}>
        <Bell size={17} color={total > 0 ? C.textPrimary : C.textMuted} />
        {total > 0 && (
          <span style={{
            position: "absolute", top: -3, right: -3, minWidth: 16, height: 16, borderRadius: 8,
            background: C.danger, color: "#fff", fontSize: 10, fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center", padding: "0 3px",
          }}>{total > 9 ? "9+" : total}</span>
        )}
      </button>

      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: -1 }} />
          <div style={{
            position: "absolute", top: 48, right: 0, width: 320, maxWidth: "calc(100vw - 32px)",
            background: C.surface, borderRadius: 12, border: `1px solid ${C.border}`,
            boxShadow: SHADOW.md, overflow: "hidden",
          }}>
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "12px 14px", borderBottom: `1px solid ${C.border}`,
            }}>
              <span style={{ fontSize: 13, fontWeight: 700, fontFamily: F.head }}>Notifications</span>
              <button onClick={reload} style={{ background: "none", border: "none", cursor: "pointer", color: C.textMuted, padding: 4 }}>
                <RefreshCw size={13} />
              </button>
            </div>
            <div style={{ maxHeight: 320, overflowY: "auto" }}>
              {loading ? (
                <div style={{ padding: 20, textAlign: "center", fontSize: 12, color: C.textMuted }}>Checking…</div>
              ) : items.length === 0 ? (
                <div style={{ padding: 24, textAlign: "center" }}>
                  <CheckCircle size={22} color={C.green} style={{ marginBottom: 6, opacity: .7 }} />
                  <div style={{ fontSize: 12, color: C.textMuted }}>You're all caught up.</div>
                </div>
              ) : (
                items.map(it => {
                  const Icon = it.icon;
                  return (
                    <button key={it.key} onClick={it.onClick} style={{
                      display: "flex", alignItems: "flex-start", gap: 10, width: "100%",
                      padding: "12px 14px", border: "none", borderBottom: `1px solid ${C.border}`,
                      background: "transparent", cursor: "pointer", textAlign: "left",
                    }}
                      onMouseOver={e => e.currentTarget.style.background = C.bg}
                      onMouseOut={e => e.currentTarget.style.background = "transparent"}>
                      <div style={{
                        width: 28, height: 28, borderRadius: 8, background: it.bg,
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      }}>
                        <Icon size={13} color={it.color} />
                      </div>
                      <span style={{ fontSize: 12.5, color: C.textPrimary, lineHeight: 1.5 }}>{it.text}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ║  END MODULE: SHARED UI PRIMITIVES                                          ║


// ─────────────────────────────────────────────────────────────────────────────
// v5.8 — Skeleton loaders
// ─────────────────────────────────────────────────────────────────────────────

function Skeleton({ w = "100%", h = 14, r = 8, style = {} }) {
  return <div className="skeleton" style={{ width: w, height: h, borderRadius: r, ...style }} />;
}

function SkeletonRow() {
  return (
    <div style={{ ...card, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
      <Skeleton w={38} h={38} r="50%" style={{ flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <Skeleton w="42%" h={13} style={{ marginBottom: 8, maxWidth: 220 }} />
        <Skeleton w="68%" h={10} style={{ maxWidth: 320 }} />
      </div>
      <Skeleton w={90} h={26} r={20} style={{ flexShrink: 0 }} />
    </div>
  );
}

function SkeletonList({ rows = 6 }) {
  return (
    <div style={{ display: "grid", gap: 8 }} className="page-enter">
      {Array.from({ length: rows }).map((_, i) => <SkeletonRow key={i} />)}
    </div>
  );
}

function SkeletonStat() {
  return (
    <div style={{ ...card, padding: "1.1rem 1.25rem", display: "flex", gap: 14, alignItems: "center" }}>
      <Skeleton w={44} h={44} r={10} style={{ flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <Skeleton w="45%" h={22} style={{ marginBottom: 8, maxWidth: 90 }} />
        <Skeleton w="70%" h={10} style={{ maxWidth: 140 }} />
      </div>
    </div>
  );
}

function SkeletonReport() {
  return (
    <div className="page-enter">
      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        {[0, 1, 2, 3].map(i => <SkeletonStat key={i} />)}
      </div>
      <div className="greport" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {[0, 1].map(i => (
          <div key={i} style={card}>
            <Skeleton w="35%" h={11} style={{ marginBottom: 16, maxWidth: 160 }} />
            <Skeleton h={200} r={10} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v5.8 — Colorful deterministic avatars
// Same name → same hue, forever. Hues stay inside the app's palette family.
// ─────────────────────────────────────────────────────────────────────────────

const AVATAR_HUES = [
  { color: "#1A7A3C", bg: "#E6F2EB" }, // forest green
  { color: "#A66D15", bg: "#FEF6E4" }, // gold
  { color: "#0E7490", bg: "#ECFEFF" }, // teal
  { color: "#5B21B6", bg: "#F5F3FF" }, // violet
  { color: "#2563EB", bg: "#EFF6FF" }, // blue
  { color: "#BE185D", bg: "#FDF2F8" }, // rose
  { color: "#C2410C", bg: "#FFF7ED" }, // rust
  { color: "#4D7C0F", bg: "#F7FEE7" }, // olive
];

function avatarHue(name) {
  const s = (name || "?").toString();
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return AVATAR_HUES[h % AVATAR_HUES.length];
}

function Avatar({ name, size = 38 }) {
  const hue = avatarHue(name);
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: hue.bg, border: `1.5px solid ${hue.color}35`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 800, color: hue.color,
      fontSize: Math.round(size * 0.38), fontFamily: F.head,
    }}>
      {(name || "?").charAt(0).toUpperCase()}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v5.8 — CountUp: eases a number (or "NN%") from 0 to its value in ~650ms.
// Non-numeric values ("—", null, text) render unchanged.
// ─────────────────────────────────────────────────────────────────────────────

function CountUp({ value, duration = 650 }) {
  const isPct = typeof value === "string" && /^\d+%$/.test(value);
  const target = typeof value === "number" ? value : isPct ? parseInt(value, 10) : null;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (target === null) return;
    let raf, start;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      setN(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  if (target === null) return <>{value ?? "—"}</>;
  return <>{n}{isPct ? "%" : ""}</>;
}

// ─────────────────────────────────────────────────────────────────────────────
// v5.9 — DueTodayPanel: overdue / due-today follow-ups for the current user.
// entries: [{ id, row, name, phone, dueDate ("YYYY-MM-DD"), note }]
// Renders nothing when entries is empty.
// ─────────────────────────────────────────────────────────────────────────────

function DueTodayPanel({ entries, actionLabel = "Log Call", actionIcon: ActionIcon = Phone, onAction }) {
  if (!entries || entries.length === 0) return null;
  const todayStr = new Date().toISOString().slice(0, 10);
  const overdueCount = entries.filter(e => e.dueDate < todayStr).length;
  const todayCount   = entries.length - overdueCount;

  return (
    <div className="due-today-panel" style={{
      ...card, marginBottom: 20, padding: "1rem 1.25rem",
      background: C.amberLight, border: `1px solid ${alpha(C.amber, 18.8)}`,
      borderLeft: `3px solid ${overdueCount > 0 ? C.danger : C.amber}`,
    }}>
      <div className="due-today-heading" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <Clock size={14} color={C.amber} />
        <span style={{
          fontSize: 12, fontWeight: 700, fontFamily: F.head,
          textTransform: "uppercase", letterSpacing: ".07em", color: C.amber,
        }}>
          Follow-ups Due
        </span>
        {overdueCount > 0 && (
          <span style={badge(C.danger, C.dangerLight, { fontSize: 11 })}>
            <AlertCircle size={10} />{overdueCount} overdue
          </span>
        )}
        {todayCount > 0 && (
          <span style={badge(C.amber, "#fff", { fontSize: 11 })}>
            <Calendar size={10} />{todayCount} due today
          </span>
        )}
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        {entries.map(e => {
          const isOverdue = e.dueDate < todayStr;
          const days = isOverdue
            ? Math.max(1, Math.floor((Date.now() - new Date(e.dueDate).getTime()) / 86400000))
            : 0;
          return (
            <div key={e.id} className="due-today-entry" style={{
              display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
              background: C.surface, borderRadius: 8, padding: "8px 12px",
              border: `1px solid ${isOverdue ? C.danger : C.amber}`,
            }}>
              <Avatar name={e.name} size={30} />
              <div className="due-today-person" style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontWeight: 700, fontSize: 13, fontFamily: F.head }}>{e.name}</div>
                <div style={{ fontSize: 11, color: C.textMuted }}>
                  <PhoneLink phone={e.phone} />
                  {e.note ? <> · {e.note.slice(0, 60)}{e.note.length > 60 ? "…" : ""}</> : null}
                </div>
              </div>
              <span className="due-today-date" style={badge(
                isOverdue ? C.danger : C.amber,
                isOverdue ? C.dangerLight : C.amberLight,
                { fontSize: 11 }
              )}>
                <Calendar size={10} />
                {isOverdue ? `${days}d overdue` : "Due today"}
              </span>
              <button className="due-today-action" style={btn("primary", { padding: "6px 12px", fontSize: 12 })}
                onClick={() => onAction(e.row)}>
                <ActionIcon size={11} />{actionLabel}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v6.0 — Birthdays This Week
// Reads first_timers.dob (client-side month/day matching — PostgREST can't
// filter by month/day across years). Feb-29 birthdays celebrate on Feb-28
// in non-leap years.
// ─────────────────────────────────────────────────────────────────────────────

const isLeapYear = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

function nextBirthdayInfo(dob) {
  if (!dob) return null;
  const [y, m, d] = String(dob).slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const occurrence = (yr) => {
    const day = (m === 2 && d === 29 && !isLeapYear(yr)) ? 28 : d;
    return new Date(yr, m - 1, day);
  };

  let next = occurrence(today.getFullYear());
  if (next < today) next = occurrence(today.getFullYear() + 1);

  return {
    daysUntil: Math.round((next - today) / 86400000),
    turning:   next.getFullYear() - y,
    dateLabel: next.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// v6.4 — scripture-based birthday message, pre-filled into WhatsApp.
// WhatsApp allows pre-filling only — the sender taps Send (platform rule).
// ─────────────────────────────────────────────────────────────────────────────

// v6.5 — emojis as \u{...} escapes: plain-ASCII source, immune to encoding issues.
const BIRTHDAY_MESSAGE = (firstName) =>
`Happy Birthday${firstName ? `, ${firstName}` : ""}!

"This is the day the LORD has made; we will rejoice and be glad in it." — Psalm 118:24

May the Lord bless you and keep you; may He make His face shine upon you and be gracious to you; may He lift up His countenance upon you and give you peace (Numbers 6:24–26). May this new year of your life overflow with God's goodness, favour and joy.

We thank God for the gift that you are... with love from all of us at RCCG The Envoys.`;

function birthdayWhatsAppLink(name, phone) {
  const tel = normalizePhone(phone);
  if (!tel) return null;
  const first = String(name || "").trim().split(/\s+/)[0] || "";
  return `https://api.whatsapp.com/send?phone=${tel.replace("+", "")}&text=${encodeURIComponent(BIRTHDAY_MESSAGE(first))}`;
}

function BirthdaysWidget({ daysAhead = 7, showEmpty = true }) {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishedSet, setWishedSet] = useState(new Set());
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [ftRows, cmRows, wished] = await Promise.all([
          sb("first_timers?select=id,full_name,phone,dob&dob=not.is.null&limit=2000").catch(() => []),
          sb("church_members?select=id,full_name,phone,dob&dob=not.is.null&limit=3000").catch(() => []),
          fetchBirthdayWishesSet(currentYear),
        ]);
        if (cancelled) return;
        const seen = new Set();
        const rows = [];
        const take = (list, prefix) => (list || []).forEach(r => {
          const k = phoneKey(r.phone) || `${prefix}-${r.id}`;
          if (!seen.has(k)) { seen.add(k); rows.push({ ...r, id: `${prefix}-${r.id}` }); }
        });
        take(cmRows, "cm");
        take(ftRows, "ft");
        const upcoming = rows
          .map(r => {
            const info = nextBirthdayInfo(r.dob);
            return info && info.daysUntil < daysAhead ? { ...r, ...info } : null;
          })
          .filter(Boolean)
          .sort((a, b) => a.daysUntil - b.daysUntil || a.full_name.localeCompare(b.full_name));
        setPeople(upcoming);
        setWishedSet(wished);
      } catch { if (!cancelled) setPeople([]); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [daysAhead, currentYear]);

  const sendWish = (p, link) => {
    window.open(link, "_blank", "noreferrer");
    const key = phoneKey(p.phone);
    if (key) {
      setWishedSet(prev => new Set(prev).add(key));
      logBirthdayWish(p.phone, currentYear).catch(() => {});
    }
  };

  if (loading) return null;
  if (people.length === 0 && !showEmpty) return null;

  return (
    <div className="birthday-widget" style={{ ...card, background: C.goldLight, border: `1px solid ${alpha(C.gold, 18.8)}`, borderLeft: `3px solid ${C.gold}` }}>
      <div className="birthday-heading" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: people.length ? 12 : 0 }}>
        <Gift size={14} color={C.goldDark} />
        <span style={{
          fontSize: 12, fontWeight: 700, fontFamily: F.head,
          textTransform: "uppercase", letterSpacing: ".07em", color: C.goldDark,
        }}>
          Birthdays This Week
        </span>
        {people.length > 0 && (
          <span style={badge(C.goldDark, "#fff", { fontSize: 11 })}>{people.length}</span>
        )}
        {people.length === 0 && (
          <span className="birthday-empty" style={{ fontSize: 12, color: C.textMuted, marginLeft: "auto" }}>
            None in the next {daysAhead} days
          </span>
        )}
      </div>

      {people.length > 0 && (
        <div style={{ display: "grid", gap: 6 }}>
          {people.map(p => {
            const isToday = p.daysUntil === 0;
            const waLink  = birthdayWhatsAppLink(p.full_name, p.phone);
            const key     = phoneKey(p.phone);
            const wished  = key && wishedSet.has(key);
            return (
              <div key={p.id} className="birthday-entry" style={{
                display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
                background: C.surface, borderRadius: 8, padding: "8px 12px",
                border: `1px solid ${isToday ? C.gold : C.border}`,
              }}>
                <Avatar name={p.full_name} size={30} />
                <div className="birthday-person" style={{ flex: 1, minWidth: 140 }}>
                  <div title={p.full_name} style={{ fontWeight: 700, fontSize: 13, fontFamily: F.head }}>
                    {isToday ? "🎂 " : ""}{p.full_name}
                  </div>
                  <div style={{ fontSize: 11, color: C.textMuted }}>
                    <PhoneLink phone={p.phone} />
                  </div>
                </div>
                <span className="birthday-date" style={badge(C.goldDark, C.goldLight, { fontSize: 11 })}>
                  <Gift size={10} />
                  <span title={isToday ? `Today · turns ${p.turning}` : `${p.dateLabel} · turns ${p.turning}`}>
                    {isToday ? `Today · ${p.turning}` : `${p.dateLabel} · ${p.turning}`}
                  </span>
                </span>
                {waLink && (
                  wished ? (
                    <span className="birthday-wished" style={badge(C.green, C.greenLight, { fontSize: 12 })}>
                      <CheckCircle size={11} />Wished
                    </span>
                  ) : (
                    <button
                      onClick={() => sendWish(p, waLink)}
                      className="birthday-send-wishes"
                      aria-label={`Send birthday wishes to ${p.full_name}`}
                      title="Send Wishes"
                      style={{ ...btn("gold", { padding: "6px 12px", fontSize: 12 }), border: "none", cursor: "pointer" }}>
                      <MessageCircle size={12} /><span>Send Wishes</span>
                    </button>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────
// BirthdaysFromList — same visual card as BirthdaysWidget, but computes
// upcoming birthdays from an ALREADY-FETCHED list passed in by the parent,
// rather than fetching+merging first_timers/soul_care_contacts/church_members
// itself. Used where a page's birthday banner should reflect ONLY that
// page's own table records (Members Care, Stewards Care).
// ─────────────────────────────────────────────────────────────────────────────

function BirthdaysFromList({ people, daysAhead = 7, showEmpty = true }) {
  const [wishedSet, setWishedSet] = useState(new Set());
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    let cancelled = false;
    fetchBirthdayWishesSet(currentYear).then(set => { if (!cancelled) setWishedSet(set); });
    return () => { cancelled = true; };
  }, [currentYear]);

  const upcoming = (people || [])
    .map(r => {
      const info = nextBirthdayInfo(r.dob);
      return info && info.daysUntil < daysAhead ? { ...r, ...info } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.daysUntil - b.daysUntil || (a.full_name || "").localeCompare(b.full_name || ""));

  const sendWish = (p, link) => {
    window.open(link, "_blank", "noreferrer");
    const key = phoneKey(p.phone);
    if (key) {
      setWishedSet(prev => new Set(prev).add(key));
      logBirthdayWish(p.phone, currentYear).catch(() => {});
    }
  };

  if (upcoming.length === 0 && !showEmpty) return null;

  return (
    <div className="birthday-widget" style={{ ...card, background: C.goldLight, border: `1px solid ${alpha(C.gold, 18.8)}`, borderLeft: `3px solid ${C.gold}` }}>
      <div className="birthday-heading" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: upcoming.length ? 12 : 0 }}>
        <Gift size={14} color={C.goldDark} />
        <span style={{
          fontSize: 12, fontWeight: 700, fontFamily: F.head,
          textTransform: "uppercase", letterSpacing: ".07em", color: C.goldDark,
        }}>
          Birthdays This Week
        </span>
        {upcoming.length > 0 && (
          <span style={badge(C.goldDark, "#fff", { fontSize: 11 })}>{upcoming.length}</span>
        )}
        {upcoming.length === 0 && (
          <span className="birthday-empty" style={{ fontSize: 12, color: C.textMuted, marginLeft: "auto" }}>
            None in the next {daysAhead} days
          </span>
        )}
      </div>

      {upcoming.length > 0 && (
        <div style={{ display: "grid", gap: 6 }}>
          {upcoming.map(p => {
            const isToday = p.daysUntil === 0;
            const waLink  = birthdayWhatsAppLink(p.full_name, p.phone);
            const key     = phoneKey(p.phone);
            const wished  = key && wishedSet.has(key);
            return (
              <div key={p.id} className="birthday-entry" style={{
                display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
                background: C.surface, borderRadius: 8, padding: "8px 12px",
                border: `1px solid ${isToday ? C.gold : C.border}`,
              }}>
                <Avatar name={p.full_name} size={30} />
                <div className="birthday-person" style={{ flex: 1, minWidth: 140 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, fontFamily: F.head }}>
                    {isToday ? "🎂 " : ""}{p.full_name}
                  </div>
                  <div style={{ fontSize: 11, color: C.textMuted }}>
                    <PhoneLink phone={p.phone} />
                  </div>
                </div>
                <span className="birthday-date" style={badge(C.goldDark, C.goldLight, { fontSize: 11 })}>
                  <Gift size={10} />
                  <span title={isToday ? `Today · turns ${p.turning}` : `${p.dateLabel} · turns ${p.turning}`}>
                    {isToday ? `Today · ${p.turning}` : `${p.dateLabel} · ${p.turning}`}
                  </span>
                </span>
                {waLink && (
                  wished ? (
                    <span className="birthday-wished" style={badge(C.green, C.greenLight, { fontSize: 12 })}>
                      <CheckCircle size={11} />Wished
                    </span>
                  ) : (
                    <button
                      onClick={() => sendWish(p, waLink)}
                      className="birthday-send-wishes"
                      aria-label={`Send birthday wishes to ${p.full_name}`}
                      title="Send Wishes"
                      style={{ ...btn("gold", { padding: "6px 12px", fontSize: 12 }), border: "none", cursor: "pointer" }}>
                      <MessageCircle size={12} /><span>Send Wishes</span>
                    </button>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


// ║  MODULE: NAVIGATION — SIDEBAR & MOBILE HEADER                             ║
// ║  Includes: Sidebar, MobileHeader                                           ║


function Sidebar({ role, active, setActive, user, onLogout, mobileOpen, onClose, flagCount = 0 }) {
  const sidebarRef = useRef(null);
  const restoreFocusRef = useRef(null);
  const ri = ROLE_META[role] || ROLE_META.expteam;
  const sections  = buildNavSections(role);
  const isGrouped = sections.length > 0 && sections[0].title !== null;

  const sectionOf = (id) => {
    const s = sections.find(sec => sec.items.some(i => i.id === id));
    return s ? s.title : null;
  };

  // Section containing the active page starts (and stays) expanded.
  const [openSections, setOpenSections] = useState(() => new Set([sectionOf(active)]));

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const sidebar = sidebarRef.current;
    restoreFocusRef.current = document.activeElement;
    sidebar?.querySelector("button:not([disabled])")?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
        return;
      }
      if (event.key !== "Tab" || !sidebar) return;
      const focusable = Array.from(sidebar.querySelectorAll("button:not([disabled])"));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      restoreFocusRef.current?.focus?.();
      restoreFocusRef.current = null;
    };
  }, [mobileOpen, onClose]);

  useEffect(() => {
    const t = sectionOf(active);
    if (t) {
      setOpenSections(prev => {
        if (prev.has(t)) return prev;
        const n = new Set(prev); n.add(t); return n;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, role]);

  const toggleSection = (title) =>
    setOpenSections(prev => {
      const n = new Set(prev);
      n.has(title) ? n.delete(title) : n.add(title);
      return n;
    });

  const renderItem = (item) => {
    const on = active === item.id;
    const Icon = NAV_ICONS[item.id] || FileText;
    const isFlag = item.id === "flagged" || item.id === "sc_flagged";
    return (
      <button key={item.id} onClick={() => { setActive(item.id); onClose?.(); }}
        className={`sidebar-item${on ? " active" : ""}`}
        style={{
          display: "flex", alignItems: "center", gap: 10, width: "100%",
          padding: isGrouped ? "8px 10px 8px 14px" : "9px 10px",
          border: "none", cursor: "pointer", borderRadius: 8, marginBottom: 2,
          background: on ? C.sidebarActive : "transparent",
          color: on ? C.goldMid : "rgba(255,255,255,.6)",
          fontSize: 13, fontWeight: on ? 700 : 400, fontFamily: F.body,
          textAlign: "left", transition: "all .15s",
        }}
        onMouseOver={e => !on && (e.currentTarget.style.background = C.sidebarHover)}
        onMouseOut={e => !on && (e.currentTarget.style.background = "transparent")}>
        <Icon size={15} strokeWidth={on ? 2.2 : 1.8} style={{ flexShrink: 0 }} />
        <span style={{ flex: 1 }}>{item.label}</span>
        {isFlag && flagCount > 0 && (
          <span style={{
            background: C.flag, color: "#fff", borderRadius: 10,
            fontSize: 10, fontWeight: 700, padding: "1px 7px", lineHeight: 1.6,
          }}>{flagCount}</span>
        )}
        {on && <ChevronRight size={12} style={{ opacity: .5 }} />}
      </button>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div onClick={onClose}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 98 }} />
      )}
      <div className={`sidebar${mobileOpen ? " open" : ""}`}
        ref={sidebarRef}
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen ? "true" : undefined}
        aria-label={mobileOpen ? "Navigation menu" : undefined}
        style={{
          width: "var(--sidebar-w)", background: C.sidebar,
          display: "flex", flexDirection: "column",
          position: "fixed", top: 0, left: 0, bottom: 0, zIndex: 100,
          boxShadow: "2px 0 12px rgba(0,0,0,.15)", overflow: "hidden",
        }}>

        {/* Brand */}
        <div style={{ position: "relative", padding: "20px 16px 14px", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
      <button className="mobile-sidebar-close" type="button" onClick={onClose}
            aria-label="Close navigation menu">
            <X size={19} />
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <Logo size={38} />
            <div>
              <div style={{
                color: "#fff", fontWeight: 800, fontSize: 13, fontFamily: F.head,
                lineHeight: 1.2, letterSpacing: "-.01em",
              }}>THE ENVOYS</div>
              <div style={{ color: C.goldMid, fontSize: 10, letterSpacing: ".06em", marginTop: 1 }}>
                Retention
              </div>
            </div>
          </div>
          {/* User chip */}
          <div style={{
            background: "rgba(255,255,255,.07)", borderRadius: 8, padding: "8px 10px",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: `${ri.color}30`, border: `1.5px solid ${ri.color}60`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700, color: ri.color, fontFamily: F.head, flexShrink: 0,
            }}>
              {(user || "?").charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{
                color: "rgba(255,255,255,.9)", fontSize: 12, fontWeight: 600,
                fontFamily: F.body, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {user}
              </div>
              <div style={{ ...badge(ri.color, `${ri.color}22`), fontSize: 10, padding: "1px 7px", marginTop: 2 }}>
                {ri.label}
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: "1 1 auto", minHeight: 0, padding: "10px 8px", overflowY: "auto" }}>
        {sections.map((sec) => {
            if (sec.title === null) {
              // Flat list — roles without grouping
              return sec.items.map(renderItem);
            }
            const isOpen = openSections.has(sec.title);
            const containsActive = sec.items.some(i => i.id === active);
            const sectionFlagCount = sec.items.some(i => i.id === "flagged" || i.id === "sc_flagged")
              ? flagCount : 0;
            return (
              <div key={sec.title} style={{ marginBottom: 0 }}>
                <button className="sidebar-section-toggle" onClick={() => toggleSection(sec.title)}
                  style={{
                    display: "flex", alignItems: "center", gap: 8, width: "100%",
                    padding: "8px 10px", border: "none", cursor: "pointer",
                    borderRadius: 8, background: "transparent",
                    color: containsActive ? C.goldMid : "rgba(255,255,255,.45)",
                    fontSize: 10, fontWeight: 700, fontFamily: F.head,
                    letterSpacing: ".08em", textTransform: "uppercase",
                    textAlign: "left", transition: "color .15s",
                  }}
                  onMouseOver={e => (e.currentTarget.style.color = "rgba(255,255,255,.75)")}
                  onMouseOut={e => (e.currentTarget.style.color = containsActive ? C.goldMid : "rgba(255,255,255,.45)")}>
                  <span style={{ flex: 1 }}>{sec.title}</span>
                  {!isOpen && sectionFlagCount > 0 && (
                    <span style={{
                      background: C.flag, color: "#fff", borderRadius: 10,
                      fontSize: 9, fontWeight: 700, padding: "1px 6px", lineHeight: 1.6,
                    }}>{sectionFlagCount}</span>
                  )}
                  {!isOpen && containsActive && <span style={dot(C.goldMid)} />}
                  <ChevronDown size={12}
                    style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .2s", flexShrink: 0 }} />
                </button>
                {isOpen && <div>{sec.items.map(renderItem)}</div>}
              </div>
            );
          })}
        </nav>

        {/* Sign out */}
        <div style={{ padding: "10px 8px", borderTop: "1px solid rgba(255,255,255,.06)", flexShrink: 0 }}>
          <button onClick={onLogout}
            style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%",
              padding: "9px 10px", borderRadius: 8, border: "none",
              background: "transparent", color: "rgba(255,255,255,.4)",
              cursor: "pointer", fontSize: 13, fontFamily: F.body, transition: "all .15s",
            }}
            onMouseOver={e => {
              e.currentTarget.style.background = C.sidebarHover;
              e.currentTarget.style.color = "rgba(255,255,255,.7)";
            }}
            onMouseOut={e => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "rgba(255,255,255,.4)";
            }}>
            <LogOut size={14} strokeWidth={1.8} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </>
  );
}

function MobileHeader({ onMenu, title, role, user, setActive, menuOpen }) {
  return (
    <div className="mob-header" inert={menuOpen}
      style={{
        position: "sticky", top: 0, zIndex: 50, background: C.sidebar,
        padding: "12px 16px", alignItems: "center", gap: 12,
        borderBottom: "1px solid rgba(255,255,255,.07)",
      }}>
      <button onClick={onMenu} aria-label="Open navigation menu" aria-expanded={menuOpen} style={{
        background: "none", border: "none", color: "#fff",
        fontSize: 22, cursor: "pointer", padding: 0, lineHeight: 1,
        display: "flex", alignItems: "center", justifyContent: "center", minWidth: 44, minHeight: 44,
      }}>
        <Menu size={22} />
      </button>
      <Logo size={26} />
      <span style={{ color: "#fff", fontWeight: 700, fontSize: 14, fontFamily: F.head, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {title || "The Envoys"}
      </span>
      {role && <NotificationBell role={role} user={user} setActive={setActive} inline />}
    </div>
  );
}

// Keep the most common actions within thumb reach on small screens. The full
// role-specific navigation remains available from the menu button.
const MOBILE_SHORTCUTS = {
  admin: ["admin_overview", "callqueue", "firsttimers"],
  dofficer: ["firsttimers", "addmember", "vip_contact"],
  expteam: ["mycalls", "callqueue", "callbacks"],
  pasteam: ["report", "allfeedback", "flagged"],
  soulcare: ["envoys_visitors", "sc_my_calls", "care_priority_list"],
  soulcareadmin: ["envoys_visitors", "sc_assign_calls", "care_priority_list"],
  research: ["research_feedback", "general_feedback", "feedback_qr"],
  testimonyteam: ["testimony_bank", "testimony_qr"],
  trainingteam: ["training_module"],
  experienceadmin: ["assign_calls", "callqueue", "allfeedback"],
  connectcentre: ["connect_centre_prospects"],
};

function MobileBottomNav({ role, active, setActive, onMenu, menuOpen }) {
  const allowed = NAV[role] || [];
  const preferred = MOBILE_SHORTCUTS[role] || allowed.slice(0, 3).map(item => item.id);
  const shortcuts = preferred
    .map(id => allowed.find(item => item.id === id))
    .filter(Boolean)
    .slice(0, 3);
  return (
    <nav className="mobile-bottom-nav" aria-label="Quick navigation" inert={menuOpen}>
      {shortcuts.map(item => {
        const Icon = NAV_ICONS[item.id] || FileText;
        const selected = active === item.id;
        return (
          <IonButton key={item.id} type="button" fill="clear" className={`mobile-nav-button${selected ? " is-active" : ""}`} aria-label={item.label} title={item.label} aria-current={selected ? "page" : undefined}
            onClick={() => setActive(item.id)}>
            <Icon size={19} strokeWidth={selected ? 2.3 : 1.8} />
          </IonButton>
        );
      })}
      <IonButton type="button" fill="clear" className="mobile-nav-button" onClick={onMenu} aria-label="Open all sections" title="More">
        <Menu size={19} />
      </IonButton>
    </nav>
  );
}


// ║  END MODULE: NAVIGATION — SIDEBAR & MOBILE HEADER                         ║




// ║  MODULE: DATA OFFICER — FIRST-TIMERS REGISTRY                             ║
// ║  Includes: AREAS constant, BLANK_FT, FirstTimerForm, FirstTimersList,     ║
// ║            PublicForm (self-registration), QRCodePage, CSVImport          ║


const AREAS = [
  { value: "billionpreneur", label: "Billionpreneur Hub" },
  { value: "ceos",           label: "CEOs Hub" },
  { value: "directors",      label: "Directors Hub" },
  { value: "scholars",       label: "Scholars Hub" },
  { value: "creatives",      label: "Creatives Hub" },
  { value: "ministry",       label: "Ministry Hub" },
  { value: "indecisive",     label: "Indecisive" },
];

const FEEDBACK_FOCUS_POINTS = [
  { value: "Spiritual Growth & Discipleship",     label: "Spiritual Growth & Discipleship" },
  { value: "Message/Teaching",                    label: "Message/Teaching" },
  { value: "Worship Experience",                  label: "Worship Experience" },
  { value: "Community & Belonging",                label: "Community & Belonging" },
  { value: "Leadership & Stewardship",             label: "Leadership & Stewardship" },
  { value: "Volunteer/Service Opportunities",      label: "Volunteer/Service Opportunities" },
  { value: "Events & Special Programs",            label: "Events & Special Programs" },
  { value: "Service Flow & Timing",                label: "Service Flow & Timing" },
  { value: "Church Environment",                   label: "Church Environment" },
  { value: "Digital Engagement",                   label: "Digital Engagement" },
];
// ─────────────────────────────────────────────────────────────────────────────
// Soul Care Revamp Phase 4 — Reporting Dashboard: VIP funnel aggregation.
// Deliberately separate from useCallData/usePotentialEnvoyData — this only
// needs COUNTS for a chosen date range, not full enriched rows.
// ─────────────────────────────────────────────────────────────────────────────

function useSoulCareFunnelData(dateFrom, dateTo) {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr]         = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        let ovQ = "pipeline_overviews?select=id,move_to_membership,submitted_at";
        if (dateFrom) ovQ += `&submitted_at=gte.${dateFrom}`;
        if (dateTo)   ovQ += `&submitted_at=lte.${dateTo}T23:59:59`;

        let peQ = "potential_envoys?select=id,promoted_to_membership,created_at";
        if (dateFrom) peQ += `&created_at=gte.${dateFrom}`;
        if (dateTo)   peQ += `&created_at=lte.${dateTo}T23:59:59`;

        let evQ = "envoys_visitors?select=id,moved_at";
        if (dateFrom) evQ += `&moved_at=gte.${dateFrom}`;
        if (dateTo)   evQ += `&moved_at=lte.${dateTo}T23:59:59`;

        const [ovRows, peRows, evRows] = await Promise.all([
          sb(ovQ).catch(() => []),
          sb(peQ).catch(() => []),
          sb(evQ).catch(() => []),
        ]);

        const totalOverviews = (ovRows || []).length;
        const recommended    = (ovRows || []).filter(r => r.move_to_membership).length;
        const declined        = (ovRows || []).filter(r => !r.move_to_membership).length;
        const totalPE         = (peRows || []).length;
        const graduated       = (peRows || []).filter(r => r.promoted_to_membership).length;
        const stillActivePE   = totalPE - graduated;

        if (!cancelled) {
          setStats({
            totalOverviews, recommended, declined,
            recommendationRate: totalOverviews > 0 ? Math.round((recommended / totalOverviews) * 100) : 0,
            totalPE, graduated, stillActivePE,
            graduationRate: totalPE > 0 ? Math.round((graduated / totalPE) * 100) : 0,
            overallConversionRate: totalOverviews > 0 ? Math.round((graduated / totalOverviews) * 100) : 0,
            envoysVisitorsArchived: (evRows || []).length,
          });
        }
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [dateFrom, dateTo]);

  return { stats, loading, err };
}

// ─────────────────────────────────────────────────────────────────────────────
// Soul Care Reporting Dashboard — free, deterministic narrative summary.
// Reads the same computed stats a paid AI call would have used, and writes
// a short multi-sentence summary via threshold-based phrasing. No network
// call, no cost, no dependency on any third party.
// ─────────────────────────────────────────────────────────────────────────────

function generateSoulCareSummary(funnelStats, ncStats) {
  if (!funnelStats) return "Not enough data yet to generate a summary for this period.";
  const sentences = [];

  if (funnelStats.totalOverviews === 0) {
    sentences.push("No VIP Retention Overviews were submitted in this period, so there's no funnel data to report on yet.");
  } else {
    sentences.push(
      `This period, ${funnelStats.totalOverviews} VIP Retention Overview${funnelStats.totalOverviews !== 1 ? "s were" : " was"} submitted, with ${funnelStats.recommended} (${funnelStats.recommendationRate}%) recommended for membership.`
    );
    if (funnelStats.totalPE > 0) {
      sentences.push(
        `Of those recommended, ${funnelStats.graduated} of ${funnelStats.totalPE} Potential Envoys have completed Membership Training, a ${funnelStats.graduationRate}% graduation rate — bringing the overall VIP-to-Member conversion to ${funnelStats.overallConversionRate}%.`
      );
    }
    if (funnelStats.recommendationRate >= 60) {
      sentences.push(`A ${funnelStats.recommendationRate}% recommendation rate is a strong sign the Experience Team's 3-week follow-up is genuinely connecting with first-timers.`);
    } else if (funnelStats.recommendationRate > 0 && funnelStats.recommendationRate < 40) {
      sentences.push(`A ${funnelStats.recommendationRate}% recommendation rate may be worth a closer look at what's happening during the 3-week call window.`);
    }
    if (funnelStats.stillActivePE > 0) {
      sentences.push(`${funnelStats.stillActivePE} Potential Envoy${funnelStats.stillActivePE !== 1 ? "s are" : " is"} still awaiting Membership Training — worth checking in on their progress.`);
    }
  }

  if (ncStats.total === 0) {
    sentences.push("No New Converts were logged in this period.");
  } else {
    sentences.push(
      `Separately, ${ncStats.total} New Convert${ncStats.total !== 1 ? "s were" : " was"} logged, with ${ncStats.completed} (${ncStats.retentionPct}%) fully discipled through the 3-week process and Envoys Training.`
    );
    if (ncStats.retentionPct >= 60) {
      sentences.push(`That retention rate reflects healthy discipleship follow-through for new believers.`);
    } else if (ncStats.retentionPct < 40 && ncStats.total >= 3) {
      sentences.push(`A retention rate under 40% suggests some New Converts may be disengaging before completing training — worth checking whether Week 2 and 3 check-ins are happening consistently.`);
    }
  }

  return sentences.join(" ");
}

function SoulCareSummaryPanel({ summaryText }) {
  return (
    <div style={{ ...card, background: C.goldLight, border: `1px solid ${alpha(C.gold, 18.8)}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <FileText size={15} color={C.goldDark} />
        <span style={{ fontSize: 13, fontWeight: 700, fontFamily: F.head, color: C.goldDark }}>Period Summary</span>
      </div>
      <div style={{
        fontSize: 14, color: C.textPrimary, lineHeight: 1.75,
        background: "#fff", borderRadius: 8, padding: "14px 16px", border: `1px solid ${alpha(C.gold, 12.5)}`,
      }}>
        {summaryText}
      </div>
    </div>
  );
}

function SoulCareReportingDashboard() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const { stats: funnelStats, loading: funnelLoading, err: funnelErr } = useSoulCareFunnelData(dateFrom, dateTo);
  const { data: ncData, loading: ncLoading } = useNewConvertData(dateFrom, dateTo);
  const [pdfGenerating, setPdfGenerating] = useState(false);

  const vipDecisionRef = useRef(null);
  const vipFunnelRef   = useRef(null);
  const ncTypeRef       = useRef(null);
  const ncMonthRef      = useRef(null);

  const ncTotal     = ncData.length;
  const ncCompleted = ncData.filter(r => ncComplete(r.fbRows) && r.envoys_training_completed).length;
  const ncTraining  = ncData.filter(r => r.envoys_training_completed).length;
  const ncRetentionPct = ncTotal > 0 ? Math.round((ncCompleted / ncTotal) * 100) : 0;
  const ncStats = { total: ncTotal, completed: ncCompleted, trainingDone: ncTraining, retentionPct: ncRetentionPct };

  const loading = funnelLoading || ncLoading;
  const summaryText = loading ? "" : generateSoulCareSummary(funnelStats, ncStats);

  const vipDecisionDonut = [
    { name: "Recommended",     value: funnelStats?.recommended || 0, color: C.green },
    { name: "Not Recommended", value: funnelStats?.declined || 0,    color: C.amber },
  ].filter(d => d.value > 0);

  const vipFunnelBars = funnelStats ? [
    { name: "Overviews Submitted", value: funnelStats.totalOverviews, color: C.blue },
    { name: "Recommended (Yes)",   value: funnelStats.recommended,    color: C.soul },
    { name: "Graduated to Member", value: funnelStats.graduated,      color: C.goldDark },
  ] : [];

  const ncByType = { "New Salvation": 0, "Rededication": 0 };
  ncData.forEach(r => { if (ncByType[r.conversion_type] !== undefined) ncByType[r.conversion_type]++; });
  const ncTypeDonut = Object.entries(ncByType)
    .map(([k, v]) => ({ name: k, value: v, color: k === "New Salvation" ? C.soul : C.gold }))
    .filter(d => d.value > 0);

  const ncMonthReach = [1, 2, 3].map(m => ({
    name: `Week ${m}`,
    value: ncData.filter(r => ncCheckinsLogged(r.fbRows).has(m)).length,
    color: C.soul,
  }));

  async function fetchLogoDataUri() {
  try {
    const res = await fetch("/logo.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

  const downloadPdfWithCharts = async () => {
    setPdfGenerating(true);
    try {
      const [{ pdf }, { default: SoulCareReportPDF }, { default: html2canvas }] = await Promise.all([
        import("@react-pdf/renderer"), import("./SoulCareReportPDF"), import("html2canvas"),
      ]);
      const captureRef = async (ref) => {
        if (!ref.current) return null;
        const canvas = await html2canvas(ref.current, { backgroundColor: "#ffffff", scale: 2 });
        return canvas.toDataURL("image/png");
      };
      const [vipDecision, vipFunnel, ncType, ncMonth, logoDataUri] = await Promise.all([
        captureRef(vipDecisionRef), captureRef(vipFunnelRef), captureRef(ncTypeRef), captureRef(ncMonthRef),
        fetchLogoDataUri(),
      ]);
      const doc = (
        <SoulCareReportPDF
          funnelStats={funnelStats} ncStats={ncStats} aiSummary={summaryText}
          dateFrom={dateFrom} dateTo={dateTo}
          chartImages={{ vipDecision, vipFunnel, ncType, ncMonth }}
          logoDataUri={logoDataUri}
        />
      );
      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `soul_care_report_${new Date().toISOString().slice(0, 10)}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(`Could not generate PDF: ${e.message}`);
    }
    setPdfGenerating(false);
  };

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="Soul Care Reporting Dashboard"
        subtitle="Turning information into insight and insight into impact"
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ ...inputBase, width: 140 }} />
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ ...inputBase, width: 140 }} />
            {!loading && (
              <button style={btn("primary")} onClick={downloadPdfWithCharts} disabled={pdfGenerating}>
                <Download size={14} />{pdfGenerating ? "Preparing…" : "Download PDF"}
              </button>
            )}
          </div>
        }
      />

      <Alert type="error" msg={funnelErr} onClose={() => {}} />

      {loading ? <SkeletonReport /> : (
        <>
          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13, color: C.textMuted, fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em" }}>
            VIP → Membership Funnel
          </div>
          <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
            <StatCard label="Overviews Submitted"  value={funnelStats?.totalOverviews ?? 0} icon={FileText} accent={C.blue} />
            <StatCard label="Recommended (Yes)"     value={funnelStats?.recommended ?? 0}    icon={CheckCircle} accent={C.green}
              sub={`${funnelStats?.recommendationRate ?? 0}% of overviews`} />
            <StatCard label="Potential Envoys Graduated" value={funnelStats?.graduated ?? 0} icon={Star} accent={C.goldDark}
              sub={`${funnelStats?.graduationRate ?? 0}% graduation rate`} />
            <StatCard label="Overall VIP → Member"   value={`${funnelStats?.overallConversionRate ?? 0}%`} icon={TrendingUp} accent={C.soul}
              sub="End-to-end conversion" />
          </div>

          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13, color: C.textMuted, fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em" }}>
            New Converts
          </div>
          <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
            <StatCard label="Total New Converts" value={ncStats.total}        icon={Heart}      accent={C.soul}  />
            <StatCard label="Fully Discipled"     value={ncStats.completed}    icon={CheckCircle} accent={C.green} />
            <StatCard label="Training Completed"  value={ncStats.trainingDone} icon={Star}       accent={C.goldDark} />
            <StatCard label="Retention Rate"      value={`${ncStats.retentionPct}%`} icon={TrendingUp} accent={C.soul} />
          </div>

          <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13, color: C.textMuted, fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em" }}>
            Visual Breakdown
          </div>
          <div className="greport" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            <div style={card}>
              <SH title="VIP Decision Split" icon={UserCheck} />
              <div ref={vipDecisionRef}>
                {vipDecisionDonut.length === 0
                  ? <PasEmpty label="No VIP overviews in this range" />
                  : <PasDonut data={vipDecisionDonut} centerValue={funnelStats?.totalOverviews ?? 0} centerLabel="Overviews Submitted" />}
              </div>
            </div>
            <div style={card}>
              <SH title="VIP Funnel Stages" icon={TrendingUp} />
              <div ref={vipFunnelRef}><PasOutcomeBars data={vipFunnelBars} /></div>
            </div>
            <div style={card}>
              <SH title="New Converts by Type" icon={Heart} />
              <div ref={ncTypeRef}>
                {ncTypeDonut.length === 0
                  ? <PasEmpty label="No New Converts in this range" />
                  : <PasDonut data={ncTypeDonut} centerValue={ncStats.total} centerLabel="New Converts" />}
              </div>
            </div>
            <div style={card}>
              <SH title="New Converts — Monthly Reach" icon={Activity} />
              <div ref={ncMonthRef}><PasOutcomeBars data={ncMonthReach} /></div>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <SoulCareSummaryPanel summaryText={summaryText} />
          </div>

          <div style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.6 }}>
            For the detailed weekly call-outcome breakdown, see <strong>Pastoral Report</strong>. For a full monthly
            reach breakdown of New Converts, see <strong>New Converts Retention</strong>.
          </div>
        </>
      )}
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────
// v6.2 — duplicate detection helpers
// phoneKey(): reduces any NG phone format to a comparable 10-digit key.
//   "0803 123 4567" / "+2348031234567" / "2348031234567" -> "8031234567"
// findFirstTimerDupes(): all first_timers sharing that key (client-side
// compare — PostgREST can't normalize formats server-side).
// ─────────────────────────────────────────────────────────────────────────────

function generatePresentationSlug() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789"; // no ambiguous 0/O, 1/l/I
  let s = "";
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function tint(color, alphaHex) {
  const pct = Math.round((parseInt(alphaHex, 16) / 255) * 100);
  return `color-mix(in srgb, ${color} ${pct}%, transparent)`;
}

function phoneKey(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.startsWith("234")) d = d.slice(3);
  else if (d.startsWith("0") && d.length === 11) d = d.slice(1);
  return d.length >= 7 ? d.slice(-10) : "";
}

async function fetchBirthdayWishesSet(year) {
  const rows = await sb(`birthday_wishes?wish_year=eq.${year}&select=phone_key`).catch(() => []);
  return new Set((rows || []).map(r => r.phone_key));
}

async function logBirthdayWish(phone, year, wishedBy) {
  const key = phoneKey(phone);
  if (!key) return;
  await sb("birthday_wishes", {
    method: "POST",
    body: JSON.stringify({ phone_key: key, wish_year: year, wished_by: wishedBy || null }),
  }).catch(() => {});
}

async function findFirstTimerDupes(phone, excludeId) {
  const key = phoneKey(phone);
  if (!key) return [];
  const rows = await sb(
    "first_timers?select=id,full_name,phone,service_date,membership_decision&limit=3000"
  ).catch(() => []);
  return (rows || []).filter(r => r.id !== excludeId && phoneKey(r.phone) === key);
}

const BLANK_FT = {
  full_name: "", phone: "", gender: "", email: "", dob: "",
  marital_status: "", house_address: "", nearest_landmark: "",
  membership_decision: "", life_stage: "", heard_from: "",
  areas_of_interest: [], feedback_for_lead_pastor: "", feedback_items: [], service_feedback: "",
  service_date: new Date().toISOString().slice(0, 10),
};

function parseFirstTimerFeedback(value) {
  const raw = String(value || "").trim();
  if (!raw) return { leadPastor: "", items: [] };
  const sectionPattern = /(?:^|\n\n)Feedback Focus Point: ([^\n]+)\nYour Feedback:\n([\s\S]*?)(?=\n\nFeedback Focus Point: |$)/g;
  const items = [...raw.matchAll(sectionPattern)].map(match => ({
    focus_point: match[1].trim(),
    feedback: match[2].trim(),
  }));
  const pastorMatch = raw.match(/^Feedback for Lead Pastor:\n([\s\S]*?)(?=\n\nFeedback Focus Point: |$)/);
  if (!items.length) return { leadPastor: (pastorMatch?.[1] ?? raw).trim(), items: [] };
  return { leadPastor: (pastorMatch?.[1] || "").trim(), items };
}

function formatFirstTimerFeedback(leadPastor, items) {
  const blocks = [];
  const pastorText = String(leadPastor || "").trim();
  if (pastorText) blocks.push(`Feedback for Lead Pastor:\n${pastorText}`);
  (items || []).forEach(item => {
    const focus = String(item.focus_point || "").trim();
    const feedback = String(item.feedback || "").trim();
    if (focus && feedback) blocks.push(`Feedback Focus Point: ${focus}\nYour Feedback:\n${feedback}`);
  });
  return blocks.join("\n\n") || null;
}

function feedbackPlaceholder(focusPoint) {
  if (!focusPoint) return "Select a feedback focus point to guide your response.";
  if (focusPoint === "Spiritual Growth & Discipleship") {
    return "Share your feedback around spiritual growth & discipleship.";
  }
  if (focusPoint === "Worship Experience") {
    return "Share feedback about your worship experience.";
  }
  return `Share your feedback about ${focusPoint.toLowerCase()}.`;
}

function FirstTimerForm({ onSuccess, editData, onCancel, publicMode = false }) {
  const [form, setForm] = useState(() => {
    if (!editData) return { ...BLANK_FT, feedback_items: [{ focus_point: "", feedback: "" }] };
    const parsedFeedback = parseFirstTimerFeedback(editData.service_feedback);
    return {
      ...BLANK_FT,
      ...editData,
      areas_of_interest: parseAreas(editData.areas_of_interest),
      feedback_for_lead_pastor: parsedFeedback.leadPastor,
      feedback_items: parsedFeedback.items.length ? parsedFeedback.items : [{ focus_point: "", feedback: "" }],
    };
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const settersRef = useRef({});

  const set = useCallback((key) => {
    if (!settersRef.current[key]) {
      settersRef.current[key] = (valOrEvt) => {
        const val = valOrEvt && valOrEvt.target !== undefined ? valOrEvt.target.value : valOrEvt;
        setForm(f => ({ ...f, [key]: val }));
      };
    }
    return settersRef.current[key];
  }, []);

  // ── v6.2: live duplicate check on the phone field (600ms debounce) ──
  const [dupes, setDupes]           = useState([]);
  const [checkingDupes, setChecking] = useState(false);
  const [saveAnyway, setSaveAnyway] = useState(false);

  useEffect(() => {
    setSaveAnyway(false);
    if (!phoneKey(form.phone)) { setDupes([]); return; }
    let cancelled = false;
    setChecking(true);
    const t = setTimeout(async () => {
      const found = await findFirstTimerDupes(form.phone, editData?.id || null);
      if (!cancelled) { setDupes(found); setChecking(false); }
    }, 600);
    return () => { cancelled = true; clearTimeout(t); };
  }, [form.phone, editData?.id]);

  const submit = async () => {
    if (!form.full_name.trim() || !form.phone.trim() || !form.gender) {
      setErr("Full name, phone and gender are required.");
      return;
    }
    const feedbackItems = Array.isArray(form.feedback_items) ? form.feedback_items : [];
    const hasCompleteFeedback = feedbackItems.some(item => item.focus_point?.trim() && item.feedback?.trim());
    const hasIncompleteFeedback = feedbackItems.some(item => !item.focus_point?.trim() || !item.feedback?.trim());
    if (!hasCompleteFeedback || hasIncompleteFeedback) {
      setErr("Feedback is required. Choose a feedback focus point and enter your feedback for each item.");
      return;
    }
    if (!editData && !publicMode && dupes.length > 0 && !saveAnyway) {
      setSaveAnyway(true);
      setErr("This phone number may already be registered (see the warning below). If this is genuinely a different person, press the button again to save anyway.");
      return;
    }

    setLoading(true);
    setErr("");
    try {
      const nullIfEmpty = (v) => (v === "" || v === undefined || v === null) ? null : v;
      const payload = {
        full_name:           form.full_name.trim(),
        phone:               form.phone.trim(),
        email:               nullIfEmpty(form.email),
        gender:              nullIfEmpty(form.gender),
        dob:                 nullIfEmpty(form.dob),
        marital_status:      nullIfEmpty(form.marital_status),
        house_address:       nullIfEmpty(form.house_address),
        nearest_landmark:    nullIfEmpty(form.nearest_landmark),
        membership_decision: nullIfEmpty(form.membership_decision),
        life_stage:          nullIfEmpty(form.life_stage),
        heard_from:          nullIfEmpty(form.heard_from),
        areas_of_interest:   JSON.stringify(form.areas_of_interest || []),
        service_feedback:    formatFirstTimerFeedback(form.feedback_for_lead_pastor, form.feedback_items),
        service_date:        form.service_date || new Date().toISOString().slice(0, 10),
      };
      if (editData?.id) {
        await sb(`first_timers?id=eq.${editData.id}`, { method: "PATCH", body: JSON.stringify(payload) });
      } else {
        await sb("first_timers", { method: "POST", body: JSON.stringify(payload) });
      }
      onSuccess();
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  };

  return (
    <div style={card} className="page-enter first-timer-form">

      <section className="first-timer-form-section">
        <SH title="Personal Information" icon={Users} />
        <div className="first-timer-form-grid">
          <FieldInput className="ft-field-full" label="Full Name" id="fn" required value={form.full_name} onChange={set("full_name")} placeholder="e.g. Adaeze Okafor" />
          <FieldInput className="ft-field-full" label="Phone Number" id="ph" required value={form.phone} onChange={set("phone")} placeholder="+234 xxx xxx xxxx" />
          <FieldInput className="ft-field-half" label="Gender" id="gd" type="select" required value={form.gender} onChange={set("gender")}
            options={[{ value: "Male", label: "Male" }, { value: "Female", label: "Female" }]} />
          <FieldInput className="ft-field-half" label="Marital Status" id="ms" type="select" value={form.marital_status} onChange={set("marital_status")}
            options={[
              { value: "Single", label: "Single" }, { value: "Married", label: "Married" },
              { value: "Divorced", label: "Divorced" }, { value: "Widowed", label: "Widowed" },
            ]} />
          <FieldInput className="ft-field-half" label="Email Address" id="em" type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" />
          <FieldInput className="ft-field-half" label="Date of Birth" id="db" type="date" value={form.dob} onChange={set("dob")} />
        </div>

        {checkingDupes && (
          <div style={{ fontSize: 11, color: C.textMuted, marginTop: -8, marginBottom: 12 }}>
            Checking for existing records…
          </div>
        )}
        {!checkingDupes && dupes.length > 0 && (
          publicMode ? (
            <div style={{
              background: C.goldLight, border: `1px solid ${alpha(C.gold, 18.8)}`, borderRadius: 8,
              padding: "10px 14px", fontSize: 13, color: C.goldDark, marginTop: -6, marginBottom: 14,
              display: "flex", gap: 8, alignItems: "flex-start", lineHeight: 1.6,
            }}>
              <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>It looks like this phone number may already be registered with us — no problem! You can still submit, and our team will make sure your details are up to date.</span>
            </div>
          ) : (
            <div style={{
              background: C.amberLight, border: `1px solid ${alpha(C.amber, 20.8)}`,
              borderLeft: `3px solid ${C.amber}`, borderRadius: 8,
              padding: "10px 14px", marginTop: -6, marginBottom: 14,
            }}>
              <div style={{
                fontSize: 12, fontWeight: 700, color: C.amber, fontFamily: F.head,
                textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 6,
                display: "flex", alignItems: "center", gap: 5,
              }}>
                <AlertCircle size={12} />Possible duplicate — this number is already on record
              </div>
              <div style={{ display: "grid", gap: 4 }}>
                {dupes.slice(0, 3).map(d => (
                  <div key={d.id} style={{ fontSize: 12, color: C.textSecondary }}>
                    <strong>{d.full_name}</strong> · {d.phone} · registered {d.service_date || "—"}
                    {d.membership_decision ? ` · ${d.membership_decision}` : ""}
                  </div>
                ))}
                {dupes.length > 3 && (
                  <div style={{ fontSize: 11, color: C.textMuted }}>…and {dupes.length - 3} more</div>
                )}
              </div>
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 6 }}>
                If this is the same person, edit their existing record from the First-Timers list instead of creating a new one.
              </div>
            </div>
          )
        )}
        <div className="first-timer-form-grid first-timer-form-grid-address">
          <FieldInput className="ft-field-full" label="House Address" id="ha" value={form.house_address} onChange={set("house_address")} placeholder="Street, City" />
          <FieldInput className="ft-field-full" label="Nearest Landmark" id="nl" value={form.nearest_landmark} onChange={set("nearest_landmark")} placeholder="e.g. Near Chevron Roundabout" />
        </div>
      </section>

      <section className="first-timer-form-section">
        <SH title="Visit Details" icon={Star} />
        <div className="first-timer-form-grid">
          <FieldInput className="ft-field-half" label="Membership Decision" id="md" type="select" required value={form.membership_decision} onChange={set("membership_decision")}
            options={[
              { value: "Member", label: "Member" }, { value: "Visitor", label: "Visitor" },
              { value: "Undecided", label: "Undecided" },
            ]} />
          <FieldInput className="ft-field-half" label="Life Stage" id="ls" type="select" value={form.life_stage} onChange={set("life_stage")}
            options={[
              { value: "Student", label: "Student" }, { value: "Employee", label: "Employee" },
              { value: "Business Owner", label: "Business Owner" },
            ]} />
          <div className="first-timer-form-span"><FieldInput className="ft-field-full" label="How did you hear about us?" id="hf" value={form.heard_from} onChange={set("heard_from")} placeholder="e.g. Friend, Social media, Flyer…" /></div>
          <div className="first-timer-form-span"><FieldInput className="ft-interest-field" label="Area of Interest" id="ai" type="multicheck" value={form.areas_of_interest} onChange={set("areas_of_interest")} options={AREAS} /></div>
          <div className="first-timer-form-span first-timer-feedback-list">
            <div className="first-timer-feedback-title">Feedback for Lead Pastor</div>
            {form.feedback_items.map((item, index) => {
              const usedByOthers = new Set(form.feedback_items.filter((_, itemIndex) => itemIndex !== index).map(entry => entry.focus_point).filter(Boolean));
              const focusOptions = FEEDBACK_FOCUS_POINTS.filter(option => !usedByOthers.has(option.value));
              const updateItem = (key, value) => setForm(current => ({
                ...current,
                feedback_items: current.feedback_items.map((entry, itemIndex) => itemIndex === index ? { ...entry, [key]: value } : entry),
              }));
              return (
                <div className="first-timer-feedback-item" key={`feedback-${index}`}>
                  <div className="first-timer-feedback-item-header">
                    {index > 0 && <strong>Additional feedback</strong>}
                    {form.feedback_items.length > 1 && (
                      <button type="button" className="first-timer-feedback-remove" onClick={() => setForm(current => ({
                        ...current,
                        feedback_items: current.feedback_items.filter((_, itemIndex) => itemIndex !== index),
                      }))} aria-label={`Remove feedback ${index + 1}`}><X size={14} /> Remove</button>
                    )}
                  </div>
                  <FieldInput label="Feedback Focus Point" id={`feedback-focus-${index}`} type="select" required
                    value={item.focus_point} onChange={event => updateItem("focus_point", event.target.value)}
                    options={focusOptions} />
                  <FieldInput label="Your Feedback" id={`feedback-text-${index}`} type="textarea" required
                    value={item.feedback} onChange={event => updateItem("feedback", event.target.value)}
                    placeholder={feedbackPlaceholder(item.focus_point)} />
                </div>
              );
            })}
            <button type="button" className="first-timer-feedback-add"
              disabled={form.feedback_items.length >= FEEDBACK_FOCUS_POINTS.length || !form.feedback_items.at(-1)?.focus_point || !form.feedback_items.at(-1)?.feedback.trim()}
              onClick={() => setForm(current => ({ ...current, feedback_items: [...current.feedback_items, { focus_point: "", feedback: "" }] }))}>
              <UserPlus size={15} /> Add another feedback
            </button>
          </div>
        </div>
      </section>

      <button
        className="first-timer-submit"
        style={{
          ...btn(saveAnyway && dupes.length > 0 ? "amber" : "primary"),
          padding: "10px 18px",
        }}
        onClick={submit}
        disabled={loading}>
        {loading
          ? "Saving…"
          : saveAnyway && dupes.length > 0
            ? "Save Anyway (Possible Duplicate)"
            : editData ? "Update Record" : "Submit"}
      </button>
    </div>
  );
}

function PublicForm() {
  const [done, setDone] = useState(false);
  if (done) return (
    <div style={{
      minHeight: "100vh", background: C.bg, fontFamily: F.body,
      display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem",
    }}>
      <div style={{ ...card, maxWidth: 480, textAlign: "center", padding: "3rem 2rem" }}>
        <div style={{
          width: 64, height: 64, borderRadius: "50%", background: C.greenLight,
          display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
        }}>
          <CheckCircle size={32} color={C.green} />
        </div>
        <h2 style={{ color: C.green, margin: "0 0 10px", fontFamily: F.head, fontWeight: 800 }}>
          Thank you for worshipping with us! <br /> We Honour You! You're Amazing!
        </h2>
        <p style={{ color: C.textSecondary, fontSize: 14, lineHeight: 1.7 }}>
          We're glad you joined us today. Our Envoys Experience Team will be in touch shortly.
        </p>
      </div>
    </div>
  );
  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, padding: "2rem 1rem" }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Logo size={80} /></div>
          <h1 style={{ margin: 0, color: C.textPrimary, fontSize: 24, fontFamily: F.head, fontWeight: 800 }}>
            Welcome to <span style={{ color: C.green }}>The Envoys</span>
          </h1>
          <p style={{ color: C.textMuted, fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
            <h3>You're our VIP! Let's get to know you.</h3>
          </p>
        </div>
        <FirstTimerForm onSuccess={() => setDone(true)} publicMode />
      </div>
    </div>
  );
}

function QRCodePage() {
  const liveUrl = window.location.origin + "/register";
  const [custom, setCustom] = useState(liveUrl);
  const [display, setDisplay] = useState(liveUrl);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=16&color=1A7A3C&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
  const download = () => {
    const a = document.createElement("a");
    a.href = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=20&color=1A7A3C&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
    a.download = "envoys-registration-qr.png";
    a.target = "_blank";
    a.click();
  };
  return (
    <div className="page-enter">
      <PageHeader title="Registration QR Code" subtitle="Display or print this QR code — visitors scan it to open the first-timer registration form." />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ ...card, textAlign: "center", flex: "0 0 auto" }}>
          <img src={qrSrc} alt="QR Code" width={240} height={240}
            style={{ display: "block", borderRadius: 8, border: `1px solid ${C.border}` }} />
          <div style={{ marginTop: 12, fontSize: 11, color: C.textMuted, wordBreak: "break-all", maxWidth: 240 }}>
            {display}
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
            <button style={btn("primary")} onClick={download}><Download size={14} />Download PNG</button>
            <button style={btn("outline")} onClick={() => window.open(display, "_blank")}>Open Link</button>
          </div>
        </div>
        <div style={{ ...card, flex: 1, minWidth: 260 }}>
          <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head, marginBottom: 4 }}>Form URL</div>
          <p style={{ fontSize: 13, color: C.textMuted, margin: "0 0 14px", lineHeight: 1.6 }}>
            Auto-set to your live site. Update below if your URL has changed.
          </p>
          <FieldInput label="Registration URL" id="rurl" value={custom}
            onChange={e => setCustom(e.target.value)} placeholder="https://your-site.vercel.app/#register" />
          <button style={{ ...btn("gold"), width: "100%" }} onClick={() => setDisplay(custom)}>
            Update QR Code
          </button>
          <div style={{
            marginTop: 20, padding: 14, background: C.greenXLight, borderRadius: 8,
            fontSize: 12, color: C.textSecondary, lineHeight: 1.7,
          }}>
            <strong style={{ color: C.green }}>💡 Tip</strong><br />
            Download the PNG → print on a card, banner, or welcome screen.<br />
            Recommended print size: at least <strong>5 × 5 cm</strong> for reliable scanning.
          </div>
        </div>
      </div>
    </div>
  );
}

function FirstTimersList({ onEdit }) {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState(new Set());
  const clearDates = () => { setDateFrom(""); setDateTo(""); };

  const load = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      const pageSize = 1000;
      let offset = 0;
      const allRows = [];
      while (true) {
        let q = `first_timers?order=created_at.desc&limit=${pageSize}&offset=${offset}`;
        if (dateFrom) q += `&service_date=gte.${dateFrom}`;
        if (dateTo)   q += `&service_date=lte.${dateTo}`;
        const page = (await sb(q)) || [];
        allRows.push(...page);
        if (page.length < pageSize) break;
        offset += page.length;
      }
      setData(allRows);
    }
    catch (e) { setErr(e.message); }
    setLoading(false);
  }, [dateFrom, dateTo]);
  useEffect(() => { load(); }, [load]);

  const filtered = data.filter(r =>
    r.full_name?.toLowerCase().includes(search.toLowerCase()) || r.phone?.includes(search)
  );

  // v7.2 — cap initial render to 10 rows; reveal more as the user scrolls
  const { visibleCount, onScroll } = usePagedScroll(`${search}|${dateFrom}|${dateTo}`, filtered.length, 10);

  const allFilteredIds = filtered.map(r => r.id);
  const allSelected = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected(prev => {
    const n = new Set(prev);
    allFilteredIds.forEach(id => allSelected ? n.delete(id) : n.add(id));
    return n;
  });
  const selectedCount = filtered.filter(r => selected.has(r.id)).length;

  const downloadCSV = () => {
    const toExport = filtered.filter(r => selected.has(r.id));
    if (!toExport.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Full Name","Phone","Email","Gender","Service Date","Membership Decision","How Heard","Address"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => [
        escape(r.full_name), escape(r.phone), escape(r.email), escape(r.gender),
        escape(r.service_date), escape(r.membership_decision), escape(r.how_heard), escape(r.house_address),
      ].join(",")),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `first_timers_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const dc = {
    Member:    [C.green,    C.greenLight],
    Visitor:   [C.goldDark, C.goldLight],
    Undecided: [C.amber,    C.amberLight],
  };

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="First-Timers Registry" subtitle={`${data.length} record${data.length !== 1 ? "s" : ""}${(dateFrom || dateTo) ? " in date range" : " total"}`}
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ position: "relative" }}>
              <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                style={{ ...inputBase, width: 200, paddingLeft: 32 }}  aria-label="Search records" />
            </div>
            <button style={btn("ghost")} onClick={load}><RefreshCw size={14} /></button>
          </div>
        } />

      <div className="first-timers-date-filter" style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.greenXLight, borderRadius: 10, border: `1px solid ${C.greenBorder}`,
      }}>
        <Calendar className="date-filter-icon" size={14} color={C.green} style={{ flexShrink: 0 }} />
        <span className="date-filter-label" style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginRight: 4, whiteSpace: "nowrap" }}>
          Filter by service date:
        </span>
        <div className="date-filter-fields" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
          <div className="date-filter-field" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>From</span>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          <div className="date-filter-field" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>To</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          {(dateFrom || dateTo) && (
            <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={clearDates}>
              <X size={12} />Clear dates
            </button>
          )}
        </div>
      </div>

      <div className="registry-actions" style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <button onClick={toggleAll} style={{
          padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
          background: C.bg, color: C.textSecondary, border: `1.5px solid ${C.border}`,
        }}>
          {allSelected ? "Deselect All" : "Select All"}
        </button>
        <button style={{ ...btn("gold", { padding: "6px 14px", fontSize: 12 }), opacity: selectedCount === 0 ? .5 : 1 }}
          onClick={downloadCSV} disabled={selectedCount === 0}>
          <Download size={13} />Download {selectedCount > 0 ? `(${selectedCount})` : ""}
        </button>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />
      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll first-timer-list" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.slice(0, visibleCount).map(r => {
            const [col, bg] = dc[r.membership_decision] || [C.textMuted, C.bg];
            return (
              <div key={r.id} className="first-timer-card" {...lift}>
                <input type="checkbox" aria-label={`Select ${r.full_name}`} checked={selected.has(r.id)} onChange={() => toggleRow(r.id)} />
                <Avatar name={r.full_name} size={36} />
                <div className="first-timer-identity">
                  <div className="first-timer-name" title={r.full_name}>{r.full_name}</div>
                  <span className="first-timer-decision" style={badge(col, bg)}><span style={dot(col)} />{r.membership_decision || "–"}</span>
                </div>
                <div className="first-timer-contact">
                  <PhoneLink phone={r.phone} withWhatsApp />
                  <time>{r.service_date || "—"}</time>
                </div>
                <button className="first-timer-edit" aria-label={`Edit ${r.full_name}`} title="Edit" onClick={(e) => { e.stopPropagation(); onEdit(r); }}>
                  <Edit3 size={16} /><span className="first-timer-edit-label">Edit</span>
                </button>
              </div>
            );
          })}
          {!loading && filtered.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <Search size={28} style={{ marginBottom: 8, opacity: .4 }} />
              <div style={{ fontWeight: 600, fontFamily: F.head }}>No records found</div>
            </div>
          )}
        </div>
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right" }}>
          Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> record{filtered.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

function CSVImport({ onDone }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const fileRef = useRef();

  const parseCSV = (text) => parseCSVText(text);

  const onFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const parsed = parseCSV(ev.target.result);
      setRows(parsed); setErr(""); setSuccess("");
    };
    reader.readAsText(file);
  };

  const sanitizeMaritalStatus = (s) => {
    if (!s) return null;
    const c = s.toString().trim().toLowerCase();
    if (c === "single")   return "Single";
    if (c === "married")  return "Married";
    if (c === "divorced") return "Divorced";
    if (c === "widowed")  return "Widowed";
    return null;
  };
  const sanitizeGender = (g) => {
    if (!g) return null;
    const c = g.toString().trim().toLowerCase();
    if (c === "male")   return "Male";
    if (c === "female") return "Female";
    return null;
  };
  const sanitizeDecision = (d) => {
    if (!d) return null;
    const c = d.toString().trim().toLowerCase();
    if (c === "member")    return "Member";
    if (c === "visitor")   return "Visitor";
    if (c === "undecided") return "Undecided";
    return null;
  };
  const sanitizeLifeStage = (ls) => {
    if (!ls) return null;
    const c = ls.toString().trim().toLowerCase();
    if (c === "student")  return "Student";
    if (c === "employee") return "Employee";
    if (c === "business owner" || c === "businessowner") return "Business Owner";
    return null;
  };
  const cleanDate = (dateStr) => {
    if (!dateStr) return null;
    const s = dateStr.toString().trim();
    const parts = s.split(/[/-]/);
    if (parts.length === 3) {
      const [a, b, c2] = parts;
      if (a.length === 4) return `${a}-${b.padStart(2, "0")}-${c2.padStart(2, "0")}`;
      return `${c2}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`;
    }
    return null;
  };

  const importAll = async () => {
    if (!rows.length) return;
    setLoading(true); setErr("");
    try {
      const today = new Date().toISOString().slice(0, 10);
      const n = (v) => (v === "" || v === undefined || v === null) ? null : v;
      const payload = rows
        .map(r => ({
          full_name:           (r.full_name || r.name || "").toString().trim(),
          phone:               (r.phone || r.phone_number || "").toString().trim(),
          email:               n(r.email?.toString().trim()),
          house_address:       n((r.house_address || r.address || "").toString().trim()),
          nearest_landmark:    n((r.nearest_landmark || r.landmark || "").toString().trim()),
          heard_from:          n(r.heard_from?.toString().trim()),
          service_feedback:    n(r.service_feedback?.toString().trim()),
          gender:              sanitizeGender(r.gender),
          marital_status:      sanitizeMaritalStatus(r.marital_status),
          membership_decision: sanitizeDecision(r.membership_decision) || "Visitor",
          life_stage:          sanitizeLifeStage(r.life_stage),
          dob:                 cleanDate(r.dob || r.date_of_birth),
          service_date:        n(r.service_date) || today,
          areas_of_interest:   "[]",
        }))
        .filter(r => r.full_name && r.phone);

      if (!payload.length) {
        setErr("No valid rows found. Each row needs at least full_name and phone.");
        setLoading(false); return;
      }

      await sb("first_timers", { method: "POST", body: JSON.stringify(payload) });
      setSuccess(` ${payload.length} records imported successfully.`);
      toast.success("Import complete.");
      setRows([]);
      onDone?.();
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ ...card, marginBottom: 20 }}>
      <SH title="Bulk CSV Import" icon={Upload} />
      <p style={{ fontSize: 13, color: C.textMuted, marginBottom: 16, lineHeight: 1.6 }}>
        Upload a CSV file to import multiple members at once. Required columns:{" "}
        <code style={{ background: C.bg, padding: "1px 5px", borderRadius: 4 }}>full_name</code>,{" "}
        <code style={{ background: C.bg, padding: "1px 5px", borderRadius: 4 }}>phone</code>. Optional: gender, email,
        house_address, nearest_landmark, marital_status, life_stage, membership_decision, service_date.
      </p>
      <Alert type="error"   msg={err}     onClose={() => setErr("")} />
      <Alert type="success" msg={success} onClose={() => setSuccess("")} />

      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 16 }}>
        <input ref={fileRef} type="file" accept=".csv" onChange={onFile} style={{ display: "none" }} />
        <button style={btn("outline")} onClick={() => fileRef.current.click()}>
          <Upload size={14} />Choose CSV File
        </button>
        {rows.length > 0 && (
          <button style={btn("primary")} onClick={importAll} disabled={loading}>
            {loading ? "Importing…" : `Import ${rows.length} rows`}
          </button>
        )}
      </div>

      {rows.length > 0 && (
        <div style={{ overflowX: "auto", borderRadius: 8, border: `1px solid ${C.border}` }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, fontFamily: F.body }}>
            <thead>
              <tr style={{ background: C.bg }}>
                {Object.keys(rows[0]).slice(0, 6).map(h => (
                  <th key={h} style={{
                    padding: "8px 12px", textAlign: "left", fontWeight: 600,
                    color: C.textSecondary, borderBottom: `1px solid ${C.border}`,
                  }}>{h}</th>
                ))}
                {Object.keys(rows[0]).length > 6 && (
                  <th style={{ padding: "8px 12px", color: C.textMuted, borderBottom: `1px solid ${C.border}` }}>…</th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 5).map((r, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                  {Object.values(r).slice(0, 6).map((v, j) => (
                    <td key={j} style={{ padding: "7px 12px", color: C.textPrimary }}>{v || "—"}</td>
                  ))}
                  {Object.values(r).length > 6 && (
                    <td style={{ padding: "7px 12px", color: C.textMuted }}>…</td>
                  )}
                </tr>
              ))}
              {rows.length > 5 && (
                <tr>
                  <td colSpan={7} style={{ padding: "7px 12px", color: C.textMuted, fontStyle: "italic" }}>
                    …and {rows.length - 5} more rows
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v7.1 — VIP Contact: WhatsApp outreach to first-timers. Mirrors
// AssignCallsView's structure but swaps the call pipeline for a single
// WhatsApp welcome message, individually assigned (no bulk-assign), with a
// Messaged / Not Messaged status instead of pipeline completion.
// ─────────────────────────────────────────────────────────────────────────────

function useVipMessageData(dateFrom, dateTo) {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr]         = useState("");
  const [tick, setTick]       = useState(0);
  const reload = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        let ftQuery = "first_timers?is_active=eq.true&order=created_at.desc&limit=500";
        if (dateFrom) ftQuery += `&service_date=gte.${dateFrom}`;
        if (dateTo)   ftQuery += `&service_date=lte.${dateTo}`;
        const [ftRows, vmRows] = await Promise.all([
          sb(ftQuery),
          sb("vip_message_assignments?select=*").catch(() => []),
        ]);
        const vmMap = {};
        (vmRows || []).forEach(v => { vmMap[v.first_timer_id] = v; });
        if (!cancelled) {
          setData((ftRows || []).map(r => ({ ...r, vip: vmMap[r.id] || null })));
        }
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [tick, dateFrom, dateTo]);

  return { data, loading, err, reload };
}

const VIP_WHATSAPP_TEMPLATE = (firstName, teamFirstName) =>
`Dearly beloved ${firstName},

On behalf of our lead pastor, Pastor Daniel Olawande and the entire RCCG The Envoys family, we sincerely thank you for worshipping with us on Sunday.

It is not by chance that you came. God ordered your feet here, and we are so glad you obeyed His call to worship with us at The Home of Supernatural Upgrades.

We seam our faith with yours, trusting God for a manifestation of the prophetic words you have received and praying for divine encounters for you and your household.
Our Experience Team will call to check up on you this week.

We can't wait to welcome you to church next Sunday.
The Lord bless you!

I honour you and you're super amazing!
...${teamFirstName} from the EnvoysByte Team`;

function vipWhatsAppLink(fullName, phone, assignedTo, currentUser) {
  const tel = normalizePhone(phone);
  if (!tel) return null;
  const first     = String(fullName   || "").trim().split(/\s+/)[0] || "";
  const teamFirst = String(assignedTo || currentUser || "").trim().split(/\s+/)[0] || "our team";
  const msg = VIP_WHATSAPP_TEMPLATE(first, teamFirst);
  return `https://api.whatsapp.com/send?phone=${tel.replace("+", "")}&text=${encodeURIComponent(msg)}`;
}

function VipContactView({ currentUser }) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const { data, loading, err, reload } = useVipMessageData(dateFrom, dateTo);
  const { options: teamOptions, loading: teamLoading } = useRoleUsers("expteam");

  const [search, setSearch]               = useState("");
  const [filter, setFilter]               = useState("unassigned");
  const [saving, setSaving]               = useState(false);
  const [msg, setMsg]                     = useState("");
  const [msgType, setMsgType]             = useState("success");
  const [pendingAssign, setPendingAssign] = useState({});

  const filtered = data.filter(r => {
    const matchSearch = !search ||
      r.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.phone?.includes(search);
    if (filter === "unassigned")  return matchSearch && !r.vip?.assigned_to;
    if (filter === "assigned")    return matchSearch && !!r.vip?.assigned_to;
    if (filter === "messaged")    return matchSearch && !!r.vip?.messaged;
    if (filter === "notmessaged") return matchSearch && !r.vip?.messaged;
    return matchSearch;
  });

  // v7.2 — cap initial render to 10 rows; reveal more as the user scrolls
  const { visibleCount, onScroll } = usePagedScroll(`${search}|${filter}|${dateFrom}|${dateTo}`, filtered.length, 10);

  const assignedCount    = data.filter(r => !!r.vip?.assigned_to).length;
  const unassignedCount  = data.filter(r => !r.vip?.assigned_to).length;
  const messagedCount    = data.filter(r => !!r.vip?.messaged).length;
  const notMessagedCount = data.length - messagedCount;

  const saveAssignment = async (ftId) => {
    const member = pendingAssign[ftId];
    if (!member) return;
    setSaving(true);
    try {
      const existing = data.find(r => r.id === ftId)?.vip;
      if (existing) {
        await sb(`vip_message_assignments?id=eq.${existing.id}`, {
          method: "PATCH",
          body: JSON.stringify({ assigned_to: member, assigned_by: currentUser }),
        });
      } else {
        await sb("vip_message_assignments", {
          method: "POST",
          body: JSON.stringify({ first_timer_id: ftId, assigned_to: member, assigned_by: currentUser }),
        });
      }
      setPendingAssign(p => { const n = { ...p }; delete n[ftId]; return n; });
      setMsg(`Assigned to ${member}.`); setMsgType("success"); reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const setMessaged = async (r, newVal) => {
    setSaving(true);
    try {
      if (r.vip) {
        await sb(`vip_message_assignments?id=eq.${r.vip.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            messaged: newVal,
            messaged_by: newVal ? currentUser : r.vip.messaged_by,
            messaged_at: newVal ? new Date().toISOString() : r.vip.messaged_at,
          }),
        });
      } else {
        await sb("vip_message_assignments", {
          method: "POST",
          body: JSON.stringify({
            first_timer_id: r.id,
            messaged: newVal,
            messaged_by: newVal ? currentUser : null,
            messaged_at: newVal ? new Date().toISOString() : null,
          }),
        });
      }
      reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const sendWhatsApp = (r) => {
    const link = vipWhatsAppLink(r.full_name, r.phone, r.vip?.assigned_to, currentUser);
    if (!link) { setMsg("This VIP has no valid phone number to message."); setMsgType("warn"); return; }
    window.open(link, "_blank");
    if (!r.vip?.messaged) setMessaged(r, true);
  };

  const tabs = [
    { k: "unassigned",  label: "Unassigned",   count: unassignedCount,  col: C.gold      },
    { k: "assigned",    label: "Assigned",     count: assignedCount,    col: C.blue      },
    { k: "messaged",    label: "Messaged",     count: messagedCount,    col: C.green     },
    { k: "notmessaged", label: "Not Messaged", count: notMessagedCount, col: C.amber     },
    { k: "all",         label: "All",          count: data.length,      col: C.textMuted },
  ];

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="VIP Contact"
        subtitle="Send a personal WhatsApp welcome message to every first-timer"
      />

      <div style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.greenXLight, borderRadius: 10, border: `1px solid ${C.greenBorder}`,
      }}>
        <Calendar size={14} color={C.green} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginRight: 4, whiteSpace: "nowrap" }}>
          Filter by service date:
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>From</span>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>To</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          {(dateFrom || dateTo) && (
            <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })}
              onClick={() => { setDateFrom(""); setDateTo(""); }}>
              <X size={12} />Clear dates
            </button>
          )}
        </div>
      </div>

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total VIPs"   value={data.length}      icon={Users}         accent={C.green} />
        <StatCard label="Assigned"     value={assignedCount}    icon={UserCheck}     accent={C.blue}  />
        <StatCard label="Messaged"     value={messagedCount}    icon={MessageCircle} accent={C.green}
          sub={data.length > 0 ? `${Math.round((messagedCount / data.length) * 100)}% contacted` : ""} />
        <StatCard label="Not Messaged" value={notMessagedCount} icon={AlertCircle}   accent={C.amber}
          sub={notMessagedCount > 0 ? "Needs a message" : "All caught up"} />
      </div>

      <div className="vip-contact-wrap page-enter">
        {/* Existing content */}
      </div>

      <Alert type={msgType} msg={msg} onClose={() => setMsg("")} />

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
        {tabs.map(t => (
          <button key={t.k} onClick={() => setFilter(t.k)}
            style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
              cursor: "pointer", fontFamily: F.body, transition: "all .15s",
              background: filter === t.k ? (t.col || C.green) : C.bg,
              color: filter === t.k ? "#fff" : C.textSecondary,
              border: `1.5px solid ${filter === t.k ? (t.col || C.green) : C.border}`,
            }}>
            {t.label} ({t.count})
          </button>
        ))}
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            style={{ ...inputBase, width: 180, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
        <button style={btn("ghost", { padding: "6px 10px" })} onClick={reload}><RefreshCw size={13} /></button>
      </div>

      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.slice(0, visibleCount).map(r => {
            const pending    = pendingAssign[r.id];
            const isMessaged = !!r.vip?.messaged;
            return (
              <div key={r.id} style={{
                ...card, padding: "12px 16px",
                borderLeft: `3px solid ${isMessaged ? C.green : r.vip?.assigned_to ? C.blue : C.gold}`,
              }}>
                <div className="et-head" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flex: 1, minWidth: 220 }}>
                    <Avatar name={r.full_name} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{r.full_name}</div>
                      <div style={{ fontSize: 12, color: C.textMuted }}><PhoneLink phone={r.phone} /> · {r.service_date}</div>
                      {r.vip?.messaged_at && (
                        <div style={{ fontSize: 11, color: C.green, marginTop: 3, display: "flex", alignItems: "center", gap: 4 }}>
                          <CheckCircle size={10} />Messaged {r.vip.messaged_at.slice(0, 10)}
                          {r.vip.messaged_by ? ` by ${r.vip.messaged_by}` : ""}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="et-actions" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flexShrink: 0 }}>

                    {r.vip?.assigned_to && !pending ? (
                      <span
                        onClick={() => setPendingAssign(p => ({ ...p, [r.id]: r.vip.assigned_to }))}
                        title="Click to change who's assigned"
                        style={{ ...badge(C.blue, C.blueLight, { fontSize: 11 }), cursor: "pointer" }}>
                        <UserCheck size={10} />{r.vip.assigned_to}
                      </span>
                    ) : (
                      <>
                        {teamLoading ? (
                          <span style={{ fontSize: 12, color: C.textMuted }}>Loading…</span>
                        ) : (
                          <select
                            value={pending ?? ""}
                            onChange={e => setPendingAssign(p => ({ ...p, [r.id]: e.target.value }))}
                            style={{ ...inputBase, width: 170, padding: "6px 10px", fontSize: 13 }}>
                            <option value="">Select Caller</option>
                            {teamOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                        )}
                        {pending && (
                          <>
                            <button style={btn("primary", { padding: "6px 14px", fontSize: 12, background: C.blue })}
                              onClick={() => saveAssignment(r.id)} disabled={saving}>
                              {saving ? "…" : "Save"}
                            </button>
                            <button style={btn("ghost", { padding: "6px 10px", fontSize: 12 })}
                              onClick={() => setPendingAssign(p => { const n = { ...p }; delete n[r.id]; return n; })}>
                              <X size={12} />
                            </button>
                          </>
                        )}
                      </>
                    )}

                    <button
                      style={btn("primary", { padding: "7px 14px", fontSize: 13, background: "#25D366", border: "none" })}
                      onClick={() => sendWhatsApp(r)} disabled={saving}>
                      <MessageCircle size={13} />Send WhatsApp
                    </button>

                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                      <button
                        style={btn(isMessaged ? "primary" : "ghost", { padding: "6px 12px", fontSize: 11, ...(isMessaged ? { background: C.green, border: "none" } : {}) })}
                        onClick={() => setMessaged(r, true)} disabled={saving}>
                        <CheckCircle size={11} />Messaged
                      </button>
                      <button
                        style={btn(!isMessaged ? "primary" : "ghost", { padding: "6px 12px", fontSize: 11, ...(!isMessaged ? { background: C.amber, border: "none" } : {}) })}
                        onClick={() => setMessaged(r, false)} disabled={saving}>
                        Not Messaged
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <MessageCircle size={28} style={{ marginBottom: 8, opacity: .4 }} />
              <div style={{ fontWeight: 600, fontFamily: F.head }}>No contacts in this category</div>
            </div>
          )}
        </div>
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right" }}>
          Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> VIP{filtered.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

<style>{`
  @media (max-width: 768px) {
    .vip-contact-wrap .g4 {
      grid-template-columns: repeat(2, 1fr) !important;
    }
    .vip-contact-wrap .et-head {
      flex-direction: column !important;
      align-items: stretch !important;
    }
    .vip-contact-wrap .et-actions {
      width: 100% !important;
      justify-content: flex-start !important;
      margin-top: 10px;
    }
  }

  @media (max-width: 480px) {
    .vip-contact-wrap .g4 {
      grid-template-columns: 1fr !important;
    }
  }
`}</style>


// ║  MODULE: EXPERIENCE TEAM — CALL MANAGEMENT  (v5.5)                        ║
// ║                                                                             ║
// ║  CHANGES FROM v7.1 (internal naming):                                      ║
// ║  1. Gender shown as (M) or (F) in parentheses after every first-timer      ║
// ║     name across the entire Experience Team module:                          ║
// ║       • PipelineBar tooltip                                                 ║
// ║       • CallQueue card rows                                                 ║
// ║       • CallBackQueue card rows                                             ║
// ║       • MyCallsView card rows                                               ║
// ║       • AssignCallsView card rows                                           ║
// ║       • LogFeedback header                                                  ║
// ║       • PipelineOverviewForm header + membership recommendation button      ║
// ║       • CompletedPipelines table rows                                       ║
// ║  2. Helper genderTag(row) added — returns " (M)", " (F)", or "".           ║
// ║     Uses first_timers.gender field (already fetched by useCallData).        ║


// ─────────────────────────────────────────────────────────────────────────────
// PASTE THIS ENTIRE BLOCK to replace the section currently bounded by:
//
//   // ╔══ MODULE: EXPERIENCE TEAM — CALL MANAGEMENT  (v7.1) ══╗
//   ...
//   // ╚══ END MODULE: EXPERIENCE TEAM — CALL MANAGEMENT  (v7.1) ══╝
//
// in EnvoysDashboard.jsx.  All imports, design tokens, and other modules
// remain exactly as they are — only this module is replaced.
// ─────────────────────────────────────────────────────────────────────────────


// ║  MODULE: EXPERIENCE TEAM — CALL MANAGEMENT  (v5.5)                        ║


// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const CONNECT_CENTERS = [
  "Agege", "Aboru/Iyana Ipaja", "Akute", "Ayobo", "Berger",
  "Command/Ikeja", "Egbeda", "Iju-Ishaga", "Magboro", "Mile 12",
  "Ogba", "Ojoo", "OPIC Estates", "Redemption City",
];

const NATURAL_GROUPS = ["Interphaze", "Solid Rock", "Royal Diadem"];

// ─────────────────────────────────────────────────────────────────────────────
// HELPER — gender tag
// Returns " (M)", " (F)", or "" depending on the gender field of a row.
// Used inline after every first-timer name in this module.
// ─────────────────────────────────────────────────────────────────────────────

function genderTag(row) {
  if (!row) return "";
  const g = (row.gender || "").trim().toLowerCase();
  if (g === "male")   return " (M)";
  if (g === "female") return " (F)";
  return "";
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPER — full caller profile tag (Gender + Marital + Life Stage)
// Used ONLY on Call Queue and Assign Calls, appended after the name.
// e.g. " (Male) - M - E" · " (Female) - S - S"
// ─────────────────────────────────────────────────────────────────────────────
function callerProfileTag(row) {
  if (!row) return "";

  const g = (row.gender || "").trim().toLowerCase();
  const gender = g === "male" ? "Male" : g === "female" ? "Female" : "";

  const marital = ({ married: "M", single: "S", divorced: "D", widowed: "W" })[
    (row.marital_status || "").trim().toLowerCase()
  ] || "";

  const l = (row.life_stage || "").trim().toLowerCase();
  const life =
    (l === "employee" || l === "employed") ? "E" :
    (l === "business owner" || l === "businessowner") ? "B" :
    (l === "student") ? "S" : "";

  let tag = gender ? ` (${gender})` : "";
  const extras = [marital, life].filter(Boolean);
  if (extras.length) tag += ` - ${extras.join(" - ")}`;
  return tag;
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS — pipeline utilities
// ─────────────────────────────────────────────────────────────────────────────

function weeksLogged(fbRows) {
  const weeks = new Set();
  (fbRows || []).forEach(r => {
    const week = Number(r.week_number);
    if (Number.isInteger(week) && week >= 1 && week <= 3) weeks.add(week);
  });
  return weeks;
}

function nextWeek(fbRows) {
  const done = weeksLogged(fbRows);
  for (let w = 1; w <= 3; w++) { if (!done.has(w)) return w; }
  return null;
}

function pipelineComplete(fbRows) {
  return nextWeek(fbRows) === null;
}

// ─────────────────────────────────────────────────────────────────────────────
// PipelineBar — compact 3-week progress indicator
// ─────────────────────────────────────────────────────────────────────────────

function PipelineBar({ fbRows, compact = false }) {
  const done     = weeksLogged(fbRows);
  const complete = pipelineComplete(fbRows);

  const weekColor = (w) => {
    if (!done.has(w)) return { bg: C.border, text: C.textMuted };
    const row  = (fbRows || []).find(r => Number(r.week_number) === w);
    const norm = normaliseStatus(row?.call_status);
    if (norm === "Reached")           return { bg: C.green,  text: "#fff" };
    if (norm === "Call Back")         return { bg: C.amber,  text: "#fff" };
    if (norm === "Incorrect Contact") return { bg: C.danger, text: "#fff" };
    return { bg: C.greenMid, text: "#fff" };
  };

  if (compact) {
    return (
      <div style={{ display: "flex", gap: 3, alignItems: "center" }}>
        {[1, 2, 3].map(w => {
          const c = weekColor(w);
          return (
            <div key={w} style={{
              width: 20, height: 20, borderRadius: 4,
              background: c.bg, color: c.text,
              fontSize: 9, fontWeight: 700, fontFamily: F.head,
              display: "flex", alignItems: "center", justifyContent: "center",
              border: `1.5px solid ${done.has(w) ? "transparent" : C.border}`,
            }}>W{w}</div>
          );
        })}
        {complete && <span style={{ fontSize: 10, color: C.green, fontWeight: 700, marginLeft: 3 }}>✓</span>}
      </div>
    );
  }

  return (
    <div className="pbar" style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
      {[1, 2, 3].map(w => {
        const c   = weekColor(w);
        const row = done.has(w) ? (fbRows || []).find(r => Number(r.week_number) === w) : null;
        return (
          <div key={w}
            title={row ? `Week ${w}: ${row.call_status} — ${row.caller_name || "—"}` : `Week ${w}: not logged`}
            style={{
              padding: "4px 10px", borderRadius: 6,
              background: c.bg, color: c.text,
              fontSize: 11, fontWeight: 700, fontFamily: F.head,
              border: `1.5px solid ${done.has(w) ? "transparent" : C.border}`,
              cursor: row ? "help" : "default",
              whiteSpace: "nowrap",
            }}>
            Week {w}
            {row && (
              <span style={{ marginLeft: 4, fontWeight: 400, fontSize: 10 }}>
                · {normaliseStatus(row.call_status)}
                {row.church_attendance ? ` · ${row.church_attendance === "Present" ? " In church" : " Absent"}` : ""}
              </span>
            )}
          </div>
        );
      })}
      {complete
        ? <span style={{ ...badge(C.green, C.greenLight, { fontSize: 11 }), marginLeft: 2 }}><CheckCircle size={10} />Pipeline complete</span>
        : <span style={{ fontSize: 11, color: C.textMuted, marginLeft: 2 }}>Next: Week {nextWeek(fbRows)}</span>
      }
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// useCallData — shared data loader
// Returns first_timers enriched with .fbRows[], .assignment, .overview
// NOTE: gender is already present on first_timers rows — no SQL change needed.
// ─────────────────────────────────────────────────────────────────────────────

async function fetchAllCallFeedback() {
  const pageSize = 1000;
  const rows = [];
  for (let offset = 0; ; offset += pageSize) {
    const page = await sb(`call_feedback?select=*&order=created_at.asc,id.asc&limit=${pageSize}&offset=${offset}`);
    rows.push(...(page || []));
    if (!page || page.length < pageSize) return rows;
  }
}

function useCallData(dateFrom, dateTo) {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr]         = useState("");
  const [tick, setTick]       = useState(0);
  const reload = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        let ftQuery = "first_timers?order=created_at.desc&limit=500";
        if (dateFrom) ftQuery += `&service_date=gte.${dateFrom}`;
        if (dateTo)   ftQuery += `&service_date=lte.${dateTo}`;

        const [ftRows, fbRows, asgRows, ovRows] = await Promise.all([
          sb(ftQuery),
          fetchAllCallFeedback(),
          sb("call_assignments?select=*").catch(() => []),
          sb("pipeline_overviews?select=*").catch(() => []),
        ]);

        const fbMap  = {};
        (fbRows  || []).forEach(f => {
          if (!fbMap[f.first_timer_id])  fbMap[f.first_timer_id] = [];
          fbMap[f.first_timer_id].push(f);
        });
        const asgMap = {};
        (asgRows || []).forEach(a => { asgMap[a.first_timer_id] = a; });
        const ovMap  = {};
        (ovRows  || []).forEach(o => { ovMap[o.first_timer_id]  = o; });

        if (!cancelled) {
          setData((ftRows || []).map(r => ({
            ...r,
            fbRows:     fbMap[r.id]  || [],
            assignment: asgMap[r.id] || null,
            overview:   ovMap[r.id]  || null,
          })));
        }
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [tick, dateFrom, dateTo]);

  return { data, loading, err, reload };
}

// ─────────────────────────────────────────────────────────────────────────────
// AssignCallsView — experienceadmin / admin only
// Change: name shown as "Full Name (M)" or "Full Name (F)"
// ─────────────────────────────────────────────────────────────────────────────

function AssignCallsView({ currentUser, onViewCompleted }) {
  const { data, loading, err, reload } = useCallData();
  const { options: teamOptions, loading: teamLoading } = useRoleUsers("expteam");

  const [selectedMember, setSelectedMember] = useState("");
  const [search, setSearch]                 = useState("");
  const [filter, setFilter]                 = useState("unassigned");
  const [saving, setSaving]                 = useState(false);
  const [msg, setMsg]                       = useState("");
  const [msgType, setMsgType]               = useState("success");
  const [pendingAssign, setPendingAssign]   = useState({});

  const filtered = data.filter(r => {
    const matchSearch = !search ||
      r.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.phone?.includes(search);
    if (filter === "unassigned") return matchSearch && !r.assignment;
    if (filter === "assigned")   return matchSearch && !!r.assignment;
    if (filter === "complete")   return matchSearch && pipelineComplete(r.fbRows);
    if (filter === "incomplete") return matchSearch && !pipelineComplete(r.fbRows);
    return matchSearch;
  });
  const { visibleCount, onScroll } = usePagedScroll(`${search}|${filter}`, filtered.length, 10);

  const assignedCount   = data.filter(r => !!r.assignment).length;
  const unassignedCount = data.filter(r => !r.assignment).length;
  const completeCount   = data.filter(r => pipelineComplete(r.fbRows)).length;

  const bulkAssign = async () => {
    if (!selectedMember) { setMsg("Select a team member first."); setMsgType("warn"); return; }
    const targets = data.filter(r => !r.assignment);
    if (!targets.length) { setMsg("No unassigned contacts to assign."); setMsgType("warn"); return; }
    setSaving(true); setMsg("");
    try {
      const payload = targets.map(r => ({
        first_timer_id: r.id,
        assigned_to:    selectedMember,
        assigned_by:    currentUser,
      }));
      for (let i = 0; i < payload.length; i += 50) {
        await sb("call_assignments", {
          method: "POST",
          prefer: "resolution=merge-duplicates,return=representation",
          body: JSON.stringify(payload.slice(i, i + 50)),
        });
      }
      setMsg(`${targets.length} contact${targets.length !== 1 ? "s" : ""} assigned to ${selectedMember}.`);
      setMsgType("success");
      reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const saveAssignment = async (ftId) => {
    const member = pendingAssign[ftId];
    if (!member) return;
    setSaving(true);
    try {
      const existing = data.find(r => r.id === ftId)?.assignment;
      if (existing) {
        await sb(`call_assignments?id=eq.${existing.id}`, {
          method: "PATCH",
          body: JSON.stringify({ assigned_to: member, assigned_by: currentUser }),
        });
      } else {
        await sb("call_assignments", {
          method: "POST",
          body: JSON.stringify({ first_timer_id: ftId, assigned_to: member, assigned_by: currentUser }),
        });
      }
      setPendingAssign(p => { const n = { ...p }; delete n[ftId]; return n; });
      setMsg(`Assigned to ${member}.`); setMsgType("success"); reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const removeAssignment = async (ftId, asgId) => {
    setSaving(true);
    try {
      await sb(`call_assignments?id=eq.${asgId}`, { method: "DELETE", prefer: "return=minimal" });
      setMsg("Assignment removed."); setMsgType("success"); reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const tabs = [
    { k: "unassigned", label: "Unassigned",       count: unassignedCount, col: C.gold      },
    { k: "assigned",   label: "Assigned",          count: assignedCount,   col: C.green     },
    { k: "complete",   label: "Pipeline Complete", count: completeCount,   col: C.greenMid  },
    { k: "all",        label: "All",               count: data.length,     col: C.textMuted },
  ];

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="Assign Calls"
        subtitle="Allocate first-timer contacts to Experience Team members for follow-up"
        action={
          <button style={btn("primary", { background: C.blue })} onClick={onViewCompleted}>
            <FileText size={14} />Completed Pipelines
          </button>
        }
      />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total Contacts"  value={data.length}      icon={Users}       accent={C.green}    />
        <StatCard label="Assigned"        value={assignedCount}    icon={UserCheck}   accent={C.greenMid} />
        <StatCard label="Unassigned"      value={unassignedCount}  icon={AlertCircle} accent={C.gold}
          sub={unassignedCount > 0 ? "Need assignment" : "All assigned"} />
      </div>

      {/* Bulk assign panel */}
      <div style={{
        ...card, marginBottom: 20, padding: "1rem 1.25rem",
        background: C.blueLight, border: `1px solid ${alpha(C.blue, 13.3)}`,
      }}>
        <div style={{
          fontSize: 11, fontWeight: 700, color: C.blue, marginBottom: 10,
          fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em",
          display: "flex", alignItems: "center", gap: 5,
        }}>
          <Zap size={11} />Bulk Assignment
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 5 }}>
              Assign all <strong>{unassignedCount}</strong> unassigned contacts to:
            </div>
            {teamLoading ? (
              <div style={{ ...inputBase, color: C.textMuted, display: "flex", alignItems: "center", gap: 8 }}>
                <RefreshCw size={13} style={{ animation: "spin 1s linear infinite" }} />Loading…
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              </div>
            ) : (
              <select value={selectedMember} onChange={e => setSelectedMember(e.target.value)}
                style={{ ...inputBase, cursor: "pointer" }}>
                <option value="">Select Caller</option>
                {teamOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            )}
          </div>
          <button
            style={{
              ...btn("primary", { background: C.blue }),
              opacity: (!selectedMember || unassignedCount === 0) ? .5 : 1,
            }}
            onClick={bulkAssign}
            disabled={saving || !selectedMember || unassignedCount === 0}>
            <UserCheck size={14} />
            {saving ? "Saving…" : `Assign ${unassignedCount} contacts`}
          </button>
        </div>
      </div>

      <Alert type={msgType} msg={msg} onClose={() => setMsg("")} />

      {/* Filter tabs + search */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
        {tabs.map(t => (
          <button key={t.k} onClick={() => setFilter(t.k)}
            style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
              cursor: "pointer", fontFamily: F.body, transition: "all .15s",
              background: filter === t.k ? (t.col || C.green) : C.bg,
              color: filter === t.k ? "#fff" : C.textSecondary,
              border: `1.5px solid ${filter === t.k ? (t.col || C.green) : C.border}`,
            }}>
            {t.label} ({t.count})
          </button>
        ))}
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            style={{ ...inputBase, width: 180, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
        <button style={btn("ghost", { padding: "6px 10px" })} onClick={reload}><RefreshCw size={13} /></button>
      </div>

      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.slice(0, visibleCount).map(r => {
            const complete = pipelineComplete(r.fbRows);
            const pending  = pendingAssign[r.id];
            // ── v5.6: name + gender + marital + life stage ──
            const displayName = `${r.full_name}${callerProfileTag(r)}`;
            return (
              <div key={r.id} style={{
                ...card, padding: "12px 16px",
                borderLeft: `3px solid ${complete ? C.green : r.assignment ? C.blue : C.gold}`,
              }}>
                <div className="et-head" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flex: 1, minWidth: 220 }}>
                    <Avatar name={r.full_name} />
                    <div>
                      {/* ── gender tag in name ── */}
                      <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{displayName}</div>
                      <div style={{ fontSize: 12, color: C.textMuted }}><PhoneLink phone={r.phone} withWhatsApp /> · {r.service_date}</div>
                      <div style={{ marginTop: 5 }}><PipelineBar fbRows={r.fbRows} compact /></div>
                    </div>
                  </div>
                  <div className="et-actions" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flexShrink: 0 }}>
                    {complete && (
                      <span style={badge(C.green, C.greenLight, { fontSize: 11 })}>
                        <CheckCircle size={10} />Pipeline Complete
                      </span>
                    )}
                    {r.assignment && !pending ? (
                      <>
                        <span style={badge(C.blue, C.blueLight, { fontSize: 11 })}>
                          <UserCheck size={10} />{r.assignment.assigned_to}
                        </span>
                        {complete ? (
                          <span
                            style={badge(C.textMuted, C.bg, { fontSize: 11 })}
                            title="Locked — the 3-week pipeline is complete">
                            <Shield size={10} />Locked
                          </span>
                        ) : (
                          <>
                            <button style={btn("ghost", { padding: "5px 10px", fontSize: 11 })}
                              onClick={() => setPendingAssign(p => ({ ...p, [r.id]: r.assignment.assigned_to }))}>
                              <Edit3 size={10} />Reassign
                            </button>
                            <button style={btn("danger", { padding: "5px 10px", fontSize: 11 })}
                              onClick={() => removeAssignment(r.id, r.assignment.id)} disabled={saving}>
                              <X size={10} />Unassign
                            </button>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        {teamLoading ? (
                          <span style={{ fontSize: 12, color: C.textMuted }}>Loading…</span>
                        ) : (
                          <select
                            value={pending ?? ""}
                            onChange={e => setPendingAssign(p => ({ ...p, [r.id]: e.target.value }))}
                            style={{ ...inputBase, width: 180, padding: "6px 10px", fontSize: 13 }}>
                            <option value="">Select Caller</option>
                            {teamOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                        )}
                        {pending && (
                          <>
                            <button style={btn("primary", { padding: "6px 14px", fontSize: 12, background: C.blue })}
                              onClick={() => saveAssignment(r.id)} disabled={saving}>
                              {saving ? "…" : "Save"}
                            </button>
                            <button style={btn("ghost", { padding: "6px 10px", fontSize: 12 })}
                              onClick={() => setPendingAssign(p => { const n = { ...p }; delete n[r.id]; return n; })}>
                              <X size={12} />
                            </button>
                          </>
                        )}
                        {!pending && !r.assignment && (
                          <span style={badge(C.gold, C.goldLight, { fontSize: 11 })}>Unassigned</span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <UserCheck size={28} style={{ marginBottom: 8, opacity: .4 }} />
              <div style={{ fontWeight: 600, fontFamily: F.head }}>No contacts in this category</div>
            </div>
          )}
        </div>
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right" }}>
          Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> contact{filtered.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CallQueue — role-aware; experienceadmin sees expandable week detail
// Change: name shown as "Full Name (M/F)"
// ─────────────────────────────────────────────────────────────────────────────

function CallQueue({ onLogFeedback, onEditWeek, currentUserRole = "expteam", currentUser = "" }) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const { data, loading, err, reload } = useCallData(dateFrom, dateTo);
  const [filter, setFilter]     = useState("pending");
  const [search, setSearch]     = useState("");
  const [expanded, setExpanded] = useState(null);
  const clearDates = () => { setDateFrom(""); setDateTo(""); };
  const isAdmin = currentUserRole === "experienceadmin" || currentUserRole === "admin";

  const categorise = (r) => {
    if (pipelineComplete(r.fbRows)) return "complete";
    const latestFb = r.fbRows[r.fbRows.length - 1];
    if (!latestFb) return "pending";
    const norm = normaliseStatus(latestFb.call_status);
    if (norm === "Reached")           return "reached";
    if (norm === "Call Back")         return "callback";
    if (norm === "Incorrect Contact") return "incorrect";
    return "pending";
  };

  const searched = data.filter(r =>
    !search ||
    r.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.phone?.includes(search)
  );

  const visible = isAdmin
    ? searched
    : searched.filter(r =>
        r.assignment?.assigned_to === currentUser ||
        r.fbRows.some(f => f.caller_name === currentUser)
      );

  const pending   = visible.filter(r => categorise(r) === "pending");
  const reached   = visible.filter(r => categorise(r) === "reached");
  const callback  = visible.filter(r => categorise(r) === "callback");
  const incorrect = visible.filter(r => categorise(r) === "incorrect");
  const complete  = visible.filter(r => categorise(r) === "complete");
  const views     = { pending, reached, callback, incorrect, complete, all: visible };
  const filtered  = views[filter] || visible;
  const { visibleCount, onScroll } = usePagedScroll(`${filter}|${search}|${dateFrom}|${dateTo}`, filtered.length, 10);

  const tabs = [
    { k: "pending",   label: "Pending",   count: pending.length,   col: C.gold      },
    { k: "callback",  label: "Call Back", count: callback.length,  col: C.amber     },
    { k: "reached",   label: "Reached",   count: reached.length,   col: C.green     },
    { k: "incorrect", label: "Incorrect", count: incorrect.length, col: C.danger    },
    { k: "complete",  label: "Complete",  count: complete.length,  col: C.greenMid  },
    { k: "all",       label: "All",       count: visible.length,   col: C.textMuted },
  ];

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Call Queue" subtitle="3-week follow-up pipeline for every first-timer"
        action={
          <div className="call-queue-search" style={{ position: "relative" }}>
            <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
            <input value={search} onChange={e => setSearch(e.target.value)}
              style={{ ...inputBase, width: 180, paddingLeft: 30 }}  aria-label="Search records" />
          </div>
        } />

      <SCDateFilterBar dateFrom={dateFrom} setDateFrom={setDateFrom} dateTo={dateTo} setDateTo={setDateTo} label="Filter by service date:" />

      <div className="call-queue-filter-row" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 20 }}>
        <div className="call-queue-tabs" style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {tabs.map(t => (
            <button key={t.k} onClick={() => setFilter(t.k)}
              style={{
                padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                cursor: "pointer", fontFamily: F.body, transition: "all .15s",
                background: filter === t.k ? t.col : C.bg,
                color: filter === t.k ? "#fff" : C.textSecondary,
                border: `1.5px solid ${filter === t.k ? t.col : C.border}`,
              }}>
              {t.label} <span style={{ opacity: .8 }}>({t.count})</span>
            </button>
          ))}
        </div>
        <select className="call-queue-mobile-status" aria-label="Filter call queue" value={filter} onChange={e => setFilter(e.target.value)}>
          {tabs.map(t => <option key={t.k} value={t.k}>{t.label} ({t.count})</option>)}
        </select>
        <button style={{ ...btn("ghost", { padding: "6px 10px", marginLeft: "auto" }) }} onClick={reload}>
          <RefreshCw size={13} />
        </button>
      </div>

      <Alert type="error" msg={err} onClose={() => {}} />

      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.slice(0, visibleCount).map(r => {
            const latestFb   = r.fbRows[r.fbRows.length - 1];
            const complete   = pipelineComplete(r.fbRows);
            const sm         = latestFb
              ? statusMeta(latestFb.call_status)
              : { color: C.gold, bg: C.goldLight, label: "Pending" };
            const nxt        = nextWeek(r.fbRows);
            const isOpen     = expanded === r.id;
            const isMyContact = isAdmin ||
              r.assignment?.assigned_to === currentUser ||
              r.fbRows.some(f => f.caller_name === currentUser);
            // ── v5.6: name + gender + marital + life stage ──
            const displayName = `${r.full_name}${callerProfileTag(r)}`;

            return (
              <div key={r.id} style={{
                ...card, padding: 0, overflow: "hidden",
                borderLeft: `3px solid ${complete ? C.greenMid : sm.color}`,
              }}>
                <div className="et-head" style={{
                  display: "flex", justifyContent: "space-between", flexWrap: "wrap",
                  gap: 10, padding: "12px 16px",
                  cursor: isAdmin ? "pointer" : "default",
                }}
                  onClick={() => isAdmin && setExpanded(isOpen ? null : r.id)}>
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flex: 1, minWidth: 0 }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
                      background: sm.bg, display: "flex", alignItems: "center", justifyContent: "center",
                      fontWeight: 800, color: sm.color, fontSize: 14, fontFamily: F.head,
                    }}>{r.full_name?.charAt(0)}</div>
                    <div style={{ minWidth: 0 }}>
                      {/* ── gender tag in name ── */}
                      <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{displayName}</div>
                      <div style={{ fontSize: 12, color: C.textMuted }}>
                        <PhoneLink phone={r.phone} withWhatsApp /> · {r.membership_decision} · {r.service_date}
                      </div>
                      {r.assignment && (
                        <div style={{ fontSize: 11, color: C.blue, marginTop: 2, display: "flex", alignItems: "center", gap: 4 }}>
                          <UserCheck size={10} />Assigned to <strong>{r.assignment.assigned_to}</strong>
                        </div>
                      )}
                      <div style={{ marginTop: 6 }}><PipelineBar fbRows={r.fbRows} /></div>
                    </div>
                  </div>
                  <div className="et-actions" style={{ display: "flex", gap: 8, alignItems: "flex-start", flexWrap: "wrap", flexShrink: 0 }}>
                    {complete ? (
                      <span style={badge(C.greenMid, C.greenLight, { fontSize: 11 })}>
                        <CheckCircle size={10} />Complete
                      </span>
                    ) : isMyContact ? (
                      <>
                        <span style={badge(sm.color, sm.bg, { fontSize: 11 })}>
                          <span style={dot(sm.color)} />{sm.label}
                        </span>
                        <button style={btn("primary", { padding: "7px 14px", fontSize: 13 })}
                          onClick={e => { e.stopPropagation(); onLogFeedback(r); }}>
                          <Phone size={13} />Log Week {nxt}
                        </button>
                      </>
                    ) : (
                      <span style={badge(C.textMuted, C.bg, { fontSize: 11 })}>Not assigned to you</span>
                    )}
                    {isAdmin && (
                      <ChevronDown size={14} color={C.textMuted}
                        style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform .2s", alignSelf: "center" }} />
                    )}
                  </div>
                </div>

                {/* Expandable week detail — experienceadmin / admin only */}
                {isAdmin && isOpen && (
                  <div style={{ padding: "0 16px 16px", borderTop: `1px solid ${C.border}` }}>
                    {r.fbRows.length === 0 ? (
                      <p style={{ fontSize: 12, color: C.textMuted, marginTop: 12 }}>No call logs yet.</p>
                    ) : (
                      <div style={{ display: "grid", gap: 8, marginTop: 12 }}>
                        {r.fbRows.map(fb => {
                          const fsm = statusMeta(fb.call_status);
                          return (
                            <div key={fb.id} style={{
                              background: C.bg, borderRadius: 8, padding: "10px 14px",
                              border: `1px solid ${C.border}`,
                            }}>
                              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6, alignItems: "center" }}>
                                <span style={badge(fsm.color, fsm.bg, { fontSize: 11, fontFamily: F.head })}>
                                  Week {fb.week_number || "?"} · {fsm.label}
                                </span>
                                {fb.church_attendance && (
                                  <span style={badge(
                                    fb.church_attendance === "Present" ? C.green : C.danger,
                                    fb.church_attendance === "Present" ? C.greenLight : C.dangerLight,
                                    { fontSize: 11 }
                                  )}>
                                    {fb.church_attendance === "Present" ? " In church" : " Absent"}
                                  </span>
                                )}
                                {fb.flagged_for_pastoral && (
                                  <span style={badge(C.flag, C.flagLight, { fontSize: 11 })}><Flag size={10} />Flagged</span>
                                )}
                              </div>
                              <div style={{ fontSize: 12, color: C.textSecondary, marginBottom: 4 }}>
                                {fb.created_at && (
                                  <span style={{ color: C.textMuted, marginRight: 8 }}>
                                    {new Date(fb.created_at).toLocaleDateString()} {new Date(fb.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·
                                  </span>
                                )}
                                Called by <strong>{fb.caller_name || "—"}</strong>
                                {fb.experience_rating && <span style={{ marginLeft: 8 }}>· Rating: {fb.experience_rating}</span>}
                                {fb.returning && <span style={{ marginLeft: 8 }}>· Returning: {fb.returning}</span>}
                                {fb.follow_up_date && (
                                  <span style={{ marginLeft: 8, color: C.amber }}>
                                    · <Calendar size={10} style={{ verticalAlign: "middle" }} /> {fb.follow_up_date}
                                  </span>
                                )}
                              </div>
                              {fb.notes && (
                                <div style={{ fontSize: 12, color: C.textSecondary, lineHeight: 1.5 }}>{fb.notes}</div>
                              )}
                              {fb.flagged_for_pastoral && fb.flag_reason && (
                                <div style={{
                                  fontSize: 12, color: C.flag, marginTop: 6,
                                  background: C.flagLight, padding: "5px 8px", borderRadius: 5,
                                }}>🚩 {fb.flag_reason}</div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {r.overview && (
                      <div style={{
                        marginTop: 12, background: C.greenXLight, borderRadius: 8, padding: "10px 14px",
                        border: `1px solid ${C.greenBorder}`,
                      }}>
                        <div style={{
                          fontSize: 11, fontWeight: 700, color: C.green, marginBottom: 6,
                          fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".06em",
                          display: "flex", alignItems: "center", gap: 4,
                        }}>
                          <CheckCircle size={11} />VIP Retention Overview
                        </div>
                        <div style={{ fontSize: 12, color: C.textSecondary, lineHeight: 1.8 }}>
                          <strong>Move to Membership:</strong>{" "}
                          <span style={{ color: r.overview.move_to_membership ? C.green : C.danger, fontWeight: 700 }}>
                            {r.overview.move_to_membership ? "Yes" : "No"}
                          </span>
                          {r.overview.natural_groups?.length > 0 && (
                            <><br /><strong>Natural Groups:</strong>{" "}{r.overview.natural_groups.join(", ")}</>
                          )}
                          {r.overview.connect_center && (
                            <><br /><strong>Connect Center:</strong>{" "}{r.overview.connect_center}</>
                          )}
                          {r.overview.overview_notes && (
                            <><br /><strong>Notes:</strong>{" "}{r.overview.overview_notes}</>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <CheckCircle size={28} color={C.green} style={{ marginBottom: 8 }} />
              <div style={{ fontWeight: 600, fontFamily: F.head }}>No records in this category</div>
            </div>
          )}
        </div>
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right" }}>
          Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> record{filtered.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CallBackQueue — with assignment guard
// Change: name shown as "Full Name (M/F)"
// ─────────────────────────────────────────────────────────────────────────────

function CallBackQueue({ onLogFeedback, currentUser = "" }) {
  const { data, loading, err, reload } = useCallData();

  const callbacks = data.filter(r => {
    if (pipelineComplete(r.fbRows)) return false;
    const latest = r.fbRows[r.fbRows.length - 1];
    if (!latest) return false;
    const isCallBack = normaliseStatus(latest.call_status) === "Call Back";
    const isMine = r.assignment?.assigned_to === currentUser ||
      r.fbRows.some(f => f.caller_name === currentUser);
    return isCallBack && isMine;
  });
  const { visibleCount, onScroll } = usePagedScroll("callbacks", callbacks.length, 10);

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Call Backs" subtitle={`${callbacks.length} contacts requesting a follow-up call`}
        action={<button style={btn("ghost", { padding: "6px 10px" })} onClick={reload}><RefreshCw size={13} /></button>} />
      <Alert type="error" msg={err} onClose={() => {}} />

      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {callbacks.slice(0, visibleCount).map(r => {
            const latest = r.fbRows[r.fbRows.length - 1];
            const nxt    = nextWeek(r.fbRows);
            // ── v5.5: name with gender tag ──
            const displayName = `${r.full_name}${genderTag(r)}`;
            return (
              <div key={r.id} style={{ ...card, padding: "12px 16px", borderLeft: `3px solid ${C.amber}` }}>
                <div className="et-head" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* ── gender tag in name ── */}
                    <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{displayName}</div>
                    <div style={{ fontSize: 12, color: C.textMuted }}><PhoneLink phone={r.phone} withWhatsApp /> · {r.service_date}</div>
                    {latest?.follow_up_date && (
                      <div style={{ fontSize: 12, color: C.amber, marginTop: 3, display: "flex", alignItems: "center", gap: 4 }}>
                        <Calendar size={11} />Follow-up: {latest.follow_up_date}
                      </div>
                    )}
                    {latest?.notes && (
                      <div style={{ fontSize: 12, color: C.textSecondary, marginTop: 4, lineHeight: 1.5 }}>
                        Note: {latest.notes}
                      </div>
                    )}
                    <div style={{ marginTop: 6 }}><PipelineBar fbRows={r.fbRows} /></div>
                  </div>
                  <div className="et-actions" style={{ display: "flex", gap: 8, alignItems: "flex-start", flexWrap: "wrap", flexShrink: 0 }}>
                    <span style={badge(C.amber, C.amberLight)}><span style={dot(C.amber)} />Call Back</span>
                    <button style={btn("primary", { padding: "7px 14px", fontSize: 13 })}
                      onClick={() => onLogFeedback(r)}>
                      <Phone size={13} />Log Week {nxt}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {callbacks.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <CheckCircle size={32} color={C.green} style={{ marginBottom: 8 }} />
              <div style={{ fontWeight: 700, fontFamily: F.head }}>No call-backs pending</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>All follow-up calls are up to date.</div>
            </div>
          )}
        </div>
        </div>
      )}
      {!loading && callbacks.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right" }}>
          Showing <strong>{Math.min(visibleCount, callbacks.length)}</strong> of <strong>{callbacks.length}</strong> call-back{callbacks.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────
// MyCallsView — per-week Edit buttons + assignment guard
// Change: name shown as "Full Name (M/F)"
// ─────────────────────────────────────────────────────────────────────────────

function MyCallsView({ currentUser, onLogFeedback, onEditWeekFeedback, onEditOverview }) {
  const { data, loading, err, reload } = useCallData();
  const [filter, setFilter] = useState("all");

  const mine = data.filter(r =>
    r.assignment?.assigned_to === currentUser ||
    r.fbRows.some(f => f.caller_name === currentUser)
  );

  const reached  = mine.filter(r => r.fbRows.some(f => normaliseStatus(f.call_status) === "Reached"));
  const callback = mine.filter(r => {
    const last = r.fbRows[r.fbRows.length - 1];
    return last && normaliseStatus(last.call_status) === "Call Back";
  });
  const complete = mine.filter(r => pipelineComplete(r.fbRows));
  const flagged  = mine.filter(r => r.fbRows.some(f => f.flagged_for_pastoral));

  const views    = { all: mine, reached, callback, complete, flagged };
  const filtered = views[filter] || mine;
  const { visibleCount, onScroll } = usePagedScroll(`${filter}`, filtered.length, 10);

  // v5.9 — follow-ups due today or overdue. A contact is "due" when its
  // MOST RECENT call log carries a follow_up_date that has arrived, and
  // the 3-week pipeline isn't complete. Logging a newer call clears it.
  const dueTodayStr = new Date().toISOString().slice(0, 10);
  const dueEntries = mine
    .filter(r => !pipelineComplete(r.fbRows))
    .map(r => {
      const last = r.fbRows[r.fbRows.length - 1];
      if (!last || !last.follow_up_date || last.follow_up_date > dueTodayStr) return null;
      return { id: r.id, row: r, name: r.full_name, phone: r.phone, dueDate: last.follow_up_date, note: last.notes };
    })
    .filter(Boolean)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const tabs = [
    { k: "all",      label: "All",       count: mine.length,     col: C.textMuted },
    { k: "reached",  label: "Reached",   count: reached.length,  col: C.green     },
    { k: "callback", label: "Call Back", count: callback.length, col: C.amber     },
    { k: "complete", label: "Complete",  count: complete.length, col: C.greenMid  },
    { k: "flagged",  label: "Flagged",   count: flagged.length,  col: C.flag      },
  ];

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="My Calls"
        subtitle={`${mine.length} contact${mine.length !== 1 ? "s" : ""} assigned to you`}
      />

      <DueTodayPanel
        entries={dueEntries}
        actionLabel="Log Call"
        onAction={r => onLogFeedback(r)}
      />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Assigned to Me"    value={mine.length}      icon={Phone}       accent={C.green}    />
        <StatCard label="Pipeline Complete" value={complete.length}  icon={CheckCircle} accent={C.greenMid} />
        <StatCard label="Call Backs"        value={callback.length}  icon={RefreshCw}   accent={C.amber}    />
        <StatCard label="Flagged"           value={flagged.length}   icon={Flag}        accent={C.flag}
          sub={flagged.length > 0 ? "Needs pastoral attention" : ""} />
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
        {tabs.map(t => (
          <button key={t.k} onClick={() => setFilter(t.k)}
            style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
              cursor: "pointer", fontFamily: F.body, transition: "all .15s",
              background: filter === t.k ? t.col : C.bg,
              color: filter === t.k ? "#fff" : C.textSecondary,
              border: `1.5px solid ${filter === t.k ? t.col : C.border}`,
            }}>
            {t.label} ({t.count})
          </button>
        ))}
        <button style={{ ...btn("ghost", { padding: "6px 10px", marginLeft: "auto" }) }} onClick={reload}>
          <RefreshCw size={13} />
        </button>
      </div>

      <Alert type="error" msg={err} onClose={() => {}} />

      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 10 }}>
          {filtered.slice(0, visibleCount).map(r => {
            const isComplete  = pipelineComplete(r.fbRows);
            const nxt         = nextWeek(r.fbRows);
            const lastFb      = r.fbRows[r.fbRows.length - 1];
            const sm          = lastFb
              ? statusMeta(lastFb.call_status)
              : { color: C.gold, bg: C.goldLight, label: "Pending" };
            const anyFlagged  = r.fbRows.some(f => f.flagged_for_pastoral);
            const hasOverview = !!r.overview;
            // ── v5.5: name with gender tag ──
            const displayName = `${r.full_name}${genderTag(r)}`;

            return (
              <div key={r.id} {...lift} style={{
                ...card, padding: "14px 16px",
                borderLeft: `3px solid ${anyFlagged ? C.flag : isComplete ? C.greenMid : sm.color}`,
              }}>
                {/* Header */}
                <div className="et-head" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flex: 1, minWidth: 0 }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
                      background: sm.bg, display: "flex", alignItems: "center", justifyContent: "center",
                      fontWeight: 800, color: sm.color, fontSize: 14, fontFamily: F.head,
                    }}>{r.full_name?.charAt(0) || "?"}</div>
                    <div style={{ minWidth: 0 }}>
                      {/* ── gender tag in name ── */}
                      <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{displayName}</div>
                      <div style={{ fontSize: 12, color: C.textMuted }}><PhoneLink phone={r.phone} withWhatsApp /> · {r.service_date}</div>
                    </div>
                  </div>
                  <div className="et-actions" style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", flexShrink: 0 }}>
                    {anyFlagged && <span style={badge(C.flag, C.flagLight, { fontSize: 11 })}><Flag size={10} />Flagged</span>}
                    {isComplete ? (
                      <>
                        <span style={badge(C.greenMid, C.greenLight, { fontSize: 11 })}>
                          <CheckCircle size={10} />Pipeline Complete
                        </span>
                        {hasOverview ? (
                          <>
                            <button
                              style={btn("ghost", { padding: "7px 14px", fontSize: 13 })}
                              onClick={() => onEditOverview(r)}>
                              <Edit3 size={13} />Edit Overview
                            </button>
                            <span style={badge(C.green, C.greenLight, { fontSize: 11 })}>
                              <CheckCircle size={10} />Overview Submitted
                            </span>
                          </>
                        ) : (
                          <button style={btn("gold", { padding: "7px 14px", fontSize: 13 })}
                            onClick={() => onLogFeedback(r)}>
                            <FileText size={13} />Submit Overview
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <span style={badge(sm.color, sm.bg, { fontSize: 11 })}>
                          <span style={dot(sm.color)} />{sm.label}
                        </span>
                        <button style={btn("primary", { padding: "7px 14px", fontSize: 13 })}
                          onClick={() => onLogFeedback(r)}>
                          <Phone size={13} />Log Week {nxt}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Pipeline bar */}
                <div style={{ marginBottom: 10 }}><PipelineBar fbRows={r.fbRows} /></div>

                {/* Per-week call logs with Edit buttons */}
                {r.fbRows.length > 0 && (
                  <div style={{ display: "grid", gap: 6 }}>
                    {r.fbRows.map(fb => {
                      const fsm = statusMeta(fb.call_status);
                      return (
                        <div key={fb.id} style={{
                          background: C.bg, borderRadius: 8, padding: "8px 12px",
                          border: `1px solid ${C.border}`,
                        }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 4, alignItems: "center" }}>
                                <span style={badge(fsm.color, fsm.bg, { fontSize: 10, padding: "2px 8px", fontFamily: F.head })}>
                                  Week {fb.week_number || "?"} · {fsm.label}
                                </span>
                                {fb.church_attendance && (
                                  <span style={badge(
                                    fb.church_attendance === "Present" ? C.green : C.danger,
                                    fb.church_attendance === "Present" ? C.greenLight : C.dangerLight,
                                    { fontSize: 10 }
                                  )}>
                                    {fb.church_attendance === "Present" ? " In church" : " Absent"}
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: 12, color: C.textSecondary }}>
                                {fb.created_at && (
                                  <span style={{ color: C.textMuted, marginRight: 8 }}>
                                    {new Date(fb.created_at).toLocaleDateString()} {new Date(fb.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ·
                                  </span>
                                )}
                                Called by <strong>{fb.caller_name || "—"}</strong>
                                {fb.experience_rating && <span style={{ marginLeft: 8 }}>Rating: {fb.experience_rating}</span>}
                                {fb.returning && <span style={{ marginLeft: 8, color: C.goldDark }}>Returning: {fb.returning}</span>}
                                {fb.follow_up_date && (
                                  <span style={{ marginLeft: 8, color: C.amber }}>
                                    <Calendar size={10} style={{ verticalAlign: "middle" }} /> {fb.follow_up_date}
                                  </span>
                                )}
                              </div>
                              {fb.notes && (
                                <div style={{ fontSize: 12, color: C.textSecondary, marginTop: 3, lineHeight: 1.5 }}>{fb.notes}</div>
                              )}
                              {fb.flagged_for_pastoral && fb.flag_reason && (
                                <div style={{
                                  fontSize: 12, color: C.flag, marginTop: 4,
                                  background: C.flagLight, padding: "5px 8px", borderRadius: 5,
                                }}>🚩 {fb.flag_reason}</div>
                              )}
                            </div>
                            {fb.caller_name === currentUser && (
                              <button
                                style={btn("ghost", { padding: "5px 10px", fontSize: 11, flexShrink: 0 })}
                                onClick={() => onEditWeekFeedback(r, fb.week_number)}>
                                <Edit3 size={11} />Edit
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Overview summary card */}
                {hasOverview && (
                  <div style={{
                    marginTop: 10, background: C.greenXLight, borderRadius: 8, padding: "10px 14px",
                    border: `1px solid ${C.greenBorder}`,
                  }}>
                    <div style={{
                      fontSize: 11, fontWeight: 700, color: C.green, marginBottom: 6,
                      fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".06em",
                      display: "flex", alignItems: "center", gap: 4,
                    }}>
                      <CheckCircle size={11} />VIP Retention Overview
                    </div>
                    <div style={{ fontSize: 12, color: C.textSecondary, lineHeight: 1.8 }}>
                      <strong>Move to Membership:</strong>{" "}
                      <span style={{ color: r.overview.move_to_membership ? C.green : C.danger, fontWeight: 700 }}>
                        {r.overview.move_to_membership ? "Yes" : "No"}
                      </span>
                      {r.overview.natural_groups?.length > 0 && (
                        <><br /><strong>Natural Groups:</strong>{" "}{r.overview.natural_groups.join(", ")}</>
                      )}
                      {r.overview.connect_center && (
                        <><br /><strong>Connect Center:</strong>{" "}{r.overview.connect_center}</>
                      )}
                      {r.overview.overview_notes && (
                        <><br /><strong>Notes:</strong>{" "}{r.overview.overview_notes}</>
                      )}
                    </div>
                  </div>
                )}

                {r.fbRows.length === 0 && (
                  <div style={{ fontSize: 12, color: C.textMuted, marginTop: 4 }}>
                    No call logs yet — start with Week 1.
                  </div>
                )}
              </div>
            );
          })}

          {!loading && filtered.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <Phone size={28} style={{ marginBottom: 8, opacity: .4 }} />
              <div style={{ fontWeight: 600, fontFamily: F.head }}>
                {mine.length === 0
                  ? "No contacts assigned to you yet."
                  : "No contacts in this category."}
              </div>
              {mine.length === 0 && (
                <p style={{ fontSize: 13, marginTop: 6 }}>
                  Ask your Experience Admin to assign contacts to you.
                </p>
              )}
            </div>
          )}
        </div>
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right" }}>
          Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> contact{filtered.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LogFeedback — v5.5
// Change: header shows "Full Name (M/F)"
// ─────────────────────────────────────────────────────────────────────────────

function LogFeedback({ person, onBack, callerName = "", editWeek = null }) {
  const fbRows    = person.fbRows || [];
  const weekToLog = editWeek !== null ? Number(editWeek) : nextWeek(fbRows);
  // ── v5.5: name with gender tag ──
  const displayName = `${person.full_name}${genderTag(person)}`;

  const [form, setForm] = useState({
    call_status: "", experience_rating: "", returning_likelihood: "",
    notes: "", follow_up_date: "", caller_name: callerName,
    flagged_for_pastoral: false, flag_reason: "",
    church_attendance: "",
  });
  const [loading, setLoading]         = useState(false);
  const [fetching, setFetching]       = useState(true);
  const [done, setDone]               = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [err, setErr]                 = useState("");
  const [existingRow, setExistingRow] = useState(null);

  useEffect(() => {
    (async () => {
      setFetching(true);
      if (weekToLog === null) { setFetching(false); return; }
      try {
        const rows = await sb(
          `call_feedback?first_timer_id=eq.${person.id}&week_number=eq.${weekToLog}&order=created_at.desc&limit=1`
        );
        if (rows && rows.length > 0) {
          const r = rows[0];
          setExistingRow(r);
          setForm({
            call_status:          r.call_status          || "",
            experience_rating:    r.experience_rating    || "",
            returning_likelihood: r.returning            || "",
            notes:                r.notes                || "",
            follow_up_date:       r.follow_up_date       || "",
            caller_name:          callerName || r.caller_name || "",
            flagged_for_pastoral: r.flagged_for_pastoral || false,
            flag_reason:          r.flag_reason          || "",
            church_attendance:    r.church_attendance    || "",
          });
        }
      } catch { /* no existing row */ }
      setFetching(false);
    })();
  }, [person.id, weekToLog, callerName]);

  const lsRef = useRef({});
  const lset  = useCallback((key) => {
    if (!lsRef.current[key]) {
      lsRef.current[key] = (e) => {
        const val = e && e.target !== undefined ? e.target.value : e;
        setForm(f => ({ ...f, [key]: val }));
      };
    }
    return lsRef.current[key];
  }, []);

  const isReached = form.call_status === "Reached";

  const submit = async () => {
    if (!form.call_status)        { setErr("Call status is required."); return; }
    if (!form.caller_name.trim()) { setErr("Caller name is missing — please contact your admin."); return; }
    if (form.flagged_for_pastoral && !form.flag_reason.trim()) {
      setErr("Please describe the reason for flagging."); return;
    }
    setLoading(true); setErr("");
    try {
      const payload = {
        first_timer_id:       person.id,
        week_number:          weekToLog,
        call_status:          form.call_status,
        experience_rating:    isReached ? (form.experience_rating || null) : null,
        returning:            isReached ? (form.returning_likelihood || null) : null,
        notes:                form.notes          || null,
        follow_up_date:       form.follow_up_date || null,
        caller_name:          form.caller_name.trim(),
        flagged_for_pastoral: !!form.flagged_for_pastoral,
        flag_reason:          form.flagged_for_pastoral ? (form.flag_reason || null) : null,
        church_attendance:    (weekToLog >= 2) ? (form.church_attendance || null) : null,
      };
      if (existingRow) {
        await sb(`call_feedback?id=eq.${existingRow.id}`, { method: "PATCH", body: JSON.stringify(payload) });
      } else {
        await sb("call_feedback", { method: "POST", body: JSON.stringify(payload) });
      }
      if (weekToLog === 3 && !editWeek && !person.overview) {
        setShowOverview(true);
      } else {
        setDone(true);
      }
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (showOverview) {
    return (
      <PipelineOverviewForm
        person={person}
        callerName={form.caller_name || callerName}
        onBack={onBack}
        onDone={onBack}
      />
    );
  }

  if (!fetching && weekToLog === null && editWeek === null) {
    return (
      <div style={{ ...card, textAlign: "center", padding: "3rem" }} className="page-enter">
        <CheckCircle size={48} color={C.green} style={{ marginBottom: 12 }} />
        {/* ── gender tag in completion screen ── */}
        <h3 style={{ color: C.green, fontFamily: F.head, margin: "0 0 8px" }}>
          Pipeline complete for {displayName}
        </h3>
        <p style={{ fontSize: 13, color: C.textMuted }}>All 3 weeks have been logged.</p>
        <div style={{ margin: "16px 0" }}><PipelineBar fbRows={fbRows} /></div>
        {!person.overview && (
          <button style={{ ...btn("gold"), marginTop: 8 }}
            onClick={() => setShowOverview(true)}>
            <FileText size={14} />Submit VIP Retention Overview
          </button>
        )}
        <button style={{ ...btn("outline"), marginTop: 8, marginLeft: 8 }} onClick={onBack}>
          <ArrowLeft size={14} />Back
        </button>
      </div>
    );
  }

  if (fetching) return (
    <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>Loading…</div>
  );

  if (done) return (
    <div style={{ ...card, textAlign: "center", padding: "3rem" }} className="page-enter">
      <CheckCircle size={48} color={C.green} style={{ marginBottom: 12 }} />
      {/* ── gender tag in success screen ── */}
      <h3 style={{ color: C.green, fontFamily: F.head, margin: "0 0 8px" }}>
        Week {weekToLog} feedback {existingRow ? "updated" : "logged"} for {displayName}
      </h3>
      {form.flagged_for_pastoral && (
        <div style={{ ...badge(C.flag, C.flagLight), marginTop: 8, fontSize: 13, display: "inline-flex" }}>
          <Flag size={12} />Flagged for Pastoral Team
        </div>
      )}
      {weekToLog < 3 && (
        <div style={{
          marginTop: 16, padding: "12px 16px", background: C.greenXLight,
          borderRadius: 8, fontSize: 13, color: C.textSecondary,
        }}>
          Next step: <strong>Week {weekToLog + 1}</strong> call
        </div>
      )}
      <button style={{ ...btn("outline"), marginTop: 20 }} onClick={onBack}>
        <ArrowLeft size={14} />Back to queue
      </button>
    </div>
  );

  return (
    <div style={card} className="page-enter">
      {/* Header — gender tag shown here */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
        <button style={btn("ghost", { padding: "7px 10px" })} onClick={onBack}><ArrowLeft size={14} /></button>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontFamily: F.head, fontWeight: 800 }}>
            {editWeek ? `Edit Week ${weekToLog}` : `Week ${weekToLog} Call`} — {displayName}
          </h2>
          <p style={{ margin: "3px 0 0", fontSize: 13, color: C.textMuted }}>
            <PhoneLink phone={person.phone} withWhatsApp size={13} bold /> · visited {person.service_date}
          </p>
        </div>
      </div>

      {/* Pipeline progress */}
      <div style={{
        marginBottom: 16, padding: "10px 14px",
        background: C.greenXLight, borderRadius: 8, border: `1px solid ${C.greenBorder}`,
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, marginBottom: 6, fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".06em" }}>
          Pipeline Progress
        </div>
        <PipelineBar fbRows={fbRows} />
      </div>

      {existingRow && (
        <div style={{
          marginBottom: 16, padding: "8px 14px", background: C.goldLight,
          borderRadius: 8, fontSize: 13, color: C.goldDark, fontWeight: 600,
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <Edit3 size={13} />Editing existing Week {weekToLog} entry — changes will overwrite it.
        </div>
      )}

      {CREDS_MISSING && <CredsBanner />}
      <Alert type="error" msg={err} onClose={() => setErr("")} />

      {/* Caller name — locked to session */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginBottom: 5 }}>
          Your Name (Caller)
        </div>
        {callerName ? (
          <div style={{
            ...inputBase,
            background: C.greenXLight, border: `1.5px solid ${C.greenBorder}`,
            color: C.green, fontWeight: 700,
            display: "flex", alignItems: "center", gap: 8,
            cursor: "default", userSelect: "none",
          }}>
            <UserCheck size={14} color={C.green} />
            {callerName}
            <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 400, color: C.textMuted, fontStyle: "italic" }}>
              Logged as you
            </span>
          </div>
        ) : (
          <FieldInput label="" id="cn" required
            value={form.caller_name} onChange={lset("caller_name")}
            placeholder="Enter your name"
            hint="Your name could not be loaded from the session — type it manually" />
        )}
      </div>

      {/* Church attendance — Week 2 & 3 only */}
      {weekToLog >= 2 && (
        <div style={{
          marginBottom: 16, padding: "12px 14px",
          background: C.greenXLight, borderRadius: 8, border: `1px solid ${C.greenBorder}`,
        }}>
          <div style={{
            fontSize: 11, fontWeight: 700, color: C.green, marginBottom: 8,
            fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".06em",
            display: "flex", alignItems: "center", gap: 4,
          }}>
            <Calendar size={11} />Church Attendance — Week {weekToLog}
          </div>
          <FieldInput label="Was this person in church on Sunday?" id="ca" type="select"
            value={form.church_attendance} onChange={lset("church_attendance")}
            options={[
              { value: "Present", label: "Present" },
              { value: "Absent",  label: "Absent"  },
              { value: "Unknown", label: "Unknown"  },
            ]} />
        </div>
      )}

      <FieldInput label="Call Status" id="cs" type="select" required
        value={form.call_status} onChange={lset("call_status")} options={CALL_STATUS_OPTIONS} />

      {form.call_status && (() => {
        const sm = statusMeta(form.call_status);
        return (
          <div style={{
            display: "flex", alignItems: "center", gap: 8, marginTop: -8, marginBottom: 16,
            padding: "8px 12px", borderRadius: 8, background: sm.bg,
            fontSize: 13, color: sm.color, fontWeight: 600,
          }}>
            <span style={dot(sm.color)} />Will be logged as: <strong>{sm.label}</strong>
          </div>
        );
      })()}

      {isReached && (
        <>
          <FieldInput label="Experience Rating" id="er" type="select"
            value={form.experience_rating} onChange={lset("experience_rating")}
            options={[
              { value: "Excellent", label: "Excellent" }, { value: "Good", label: "Good" },
              { value: "Average",   label: "Average"   }, { value: "Poor",  label: "Poor"  },
            ]} />
          <FieldInput label="Returning?" id="rl" type="select"
            value={form.returning_likelihood} onChange={lset("returning_likelihood")}
            options={[
              { value: "Yes",       label: "Yes: will return next week"     },
              { value: "Maybe",     label: "Maybe: on special services"     },
              { value: "No",        label: "No: came to visit"              },
              { value: "Undecided", label: "Undecided"                      },
            ]} />
        </>
      )}
      {!isReached && form.call_status && (
        <FieldInput label="Scheduled Call-back Date" id="fd" type="date"
          value={form.follow_up_date} onChange={lset("follow_up_date")}
          hint="Set a date to remind the team to call back" />
      )}
      <FieldInput label="Notes" id="nt" type="textarea"
        value={form.notes} onChange={lset("notes")}
        placeholder={isReached ? "Key points from the conversation…" : "Reason / any context for the team…"} />

      {/* Pastoral flag */}
      <div style={{
        background: C.flagLight, border: `1px solid #FECACA`,
        borderRadius: 10, padding: "16px", marginBottom: 16,
      }}>
        <div style={{
          fontWeight: 700, fontSize: 13, fontFamily: F.head, color: C.flag, marginBottom: 10,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <Flag size={13} />Flag for Pastoral Team
        </div>
        <FieldInput label="Flag this person for Pastoral Team attention" id="fp" type="toggle"
          value={form.flagged_for_pastoral} onChange={lset("flagged_for_pastoral")}
          hint="Use this if the visitor raised a concern, prayer request, or needs pastoral follow-up" />
        {form.flagged_for_pastoral && (
          <FieldInput label="Reason for flagging" id="fr" type="textarea" required
            value={form.flag_reason} onChange={lset("flag_reason")}
            placeholder="Describe the concern that needs pastoral attention…" />
        )}
      </div>

      <button style={{ ...btn("primary"), width: "100%", padding: 13, fontSize: 15 }}
        onClick={submit} disabled={loading}>
        {loading
          ? "Saving…"
          : existingRow
            ? `Update Week ${weekToLog} Feedback`
            : `Save Week ${weekToLog} Feedback`}
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PipelineOverviewForm — v5.5
// Change: header and membership recommendation button show "Full Name (M/F)"
// ─────────────────────────────────────────────────────────────────────────────

function PipelineOverviewForm({ person, callerName = "", onBack, onDone }) {
  const existingOverview = person.overview || null;
  // ── v5.5: name with gender tag ──
  const displayName = `${person.full_name}${genderTag(person)}`;

  const [form, setForm] = useState({
    move_to_membership: existingOverview ? existingOverview.move_to_membership : null,
    natural_groups:     existingOverview?.natural_groups  || [],
    connect_center:     existingOverview?.connect_center  || "",
    overview_notes:     existingOverview?.overview_notes  || "",
    submitted_by:       existingOverview?.submitted_by    || callerName,
  });
  const [loading, setLoading] = useState(false);
  const [done, setDone]       = useState(false);
  const [err, setErr]         = useState("");

  const isEditing = !!existingOverview;

  const settersRef = useRef({});
  const set = useCallback((key) => {
    if (!settersRef.current[key]) {
      settersRef.current[key] = (valOrEvt) => {
        const val = valOrEvt && valOrEvt.target !== undefined ? valOrEvt.target.value : valOrEvt;
        setForm(f => ({ ...f, [key]: val }));
      };
    }
    return settersRef.current[key];
  }, []);

  const submit = async () => {
    if (form.move_to_membership === null) {
      setErr("Please indicate whether to move this person to Membership."); return;
    }
    setLoading(true); setErr("");
    try {
      const payload = {
        first_timer_id:     person.id,
        submitted_by:       form.submitted_by || callerName,
        move_to_membership: !!form.move_to_membership,
        natural_groups:     form.natural_groups.length > 0 ? form.natural_groups : null,
        connect_center:     form.connect_center || null,
        overview_notes:     form.overview_notes || null,
      };

      if (isEditing) {
        await sb(`pipeline_overviews?id=eq.${existingOverview.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        const existing = await sb(
          `pipeline_overviews?first_timer_id=eq.${person.id}&select=id&limit=1`
        ).catch(() => []);
        if (existing && existing.length > 0) {
          await sb(`pipeline_overviews?id=eq.${existing[0].id}`, {
            method: "PATCH", body: JSON.stringify(payload),
          });
        } else {
          await sb("pipeline_overviews", { method: "POST", body: JSON.stringify(payload) });
        }
      }

      if (form.move_to_membership) {
        await sb(`first_timers?id=eq.${person.id}`, {
          method: "PATCH",
          body: JSON.stringify({ membership_decision: "Member" }),
        }).catch(() => {});
      }
      setDone(true);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (done) return (
    <div style={{ ...card, textAlign: "center", padding: "3rem" }} className="page-enter">
      <CheckCircle size={56} color={C.green} style={{ marginBottom: 16 }} />
      <h3 style={{ color: C.green, fontFamily: F.head, margin: "0 0 8px", fontSize: 20 }}>
        {isEditing ? "Overview Updated!" : "VIP Retention Overview Submitted!"}
      </h3>
      <p style={{ fontSize: 13, color: C.textMuted, marginBottom: 16 }}>
        {/* ── gender tag in success screen ── */}
        {displayName}'s retention overview has been {isEditing ? "updated" : "recorded"}.
        {form.move_to_membership && " Their membership decision has been updated to Member."}
      </p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 16 }}>
        <button style={btn("outline")} onClick={onDone}>
          <ArrowLeft size={14} />Back to My Calls
        </button>
      </div>
    </div>
  );

  return (
    <div style={card} className="page-enter">
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <button style={btn("ghost", { padding: "7px 10px" })} onClick={onBack}><ArrowLeft size={14} /></button>
        <div>
          {/* ── gender tag in header ── */}
          <h2 style={{ margin: 0, fontSize: 18, fontFamily: F.head, fontWeight: 800 }}>
            {isEditing ? "Edit" : "VIP"} Retention Overview — {displayName}
          </h2>
          <p style={{ margin: "3px 0 0", fontSize: 13, color: C.textMuted }}>
            {isEditing
              ? "Update your assessment. Changes will overwrite the existing overview."
              : "Submit your 3-week assessment to help the team decide on membership."}
          </p>
        </div>
      </div>

      {isEditing && (
        <div style={{
          marginBottom: 16, padding: "8px 14px", background: C.goldLight,
          borderRadius: 8, fontSize: 13, color: C.goldDark, fontWeight: 600,
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <Edit3 size={13} />You are editing an existing overview — your changes will overwrite the saved version.
        </div>
      )}

      {!isEditing && (
        <div style={{
          marginBottom: 20, padding: "12px 16px", background: C.greenLight,
          borderRadius: 8, border: `1px solid ${C.greenBorder}`,
          fontSize: 13, color: C.green, fontWeight: 600,
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <CheckCircle size={16} />All 3 weeks have been logged. Submit your final overview below.
        </div>
      )}

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      {/* Membership decision */}
      <div style={{ marginBottom: 24 }}>
        <SH title="Membership Recommendation" icon={UserCheck} />
        <div style={{ marginBottom: 12, fontSize: 13, color: C.textSecondary }}>
          Based on your 3-week engagement, do you recommend moving{" "}
          {/* ── gender tag in body copy ── */}
          <strong>{displayName}</strong> to full membership?
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[
            {
              val: true,
              // ── first name + gender tag in button label ──
              label: `Yes — Move to Membership`,
              col: C.green,  bg: C.greenLight,
            },
            {
              val: false,
              label: "No — Not ready for membership yet",
              col: C.danger, bg: C.dangerLight,
            },
          ].map(opt => (
            <button key={String(opt.val)} type="button"
              onClick={() => setForm(f => ({ ...f, move_to_membership: opt.val }))}
              style={{
                flex: 1, minWidth: 200,
                padding: "12px 16px", borderRadius: 10, cursor: "pointer",
                border: `2px solid ${form.move_to_membership === opt.val ? opt.col : C.border}`,
                background: form.move_to_membership === opt.val ? opt.bg : C.surface,
                color: form.move_to_membership === opt.val ? opt.col : C.textSecondary,
                fontWeight: form.move_to_membership === opt.val ? 700 : 400,
                fontFamily: F.body, fontSize: 13, textAlign: "left", transition: "all .15s",
              }}>
              {form.move_to_membership === opt.val ? "✓ " : ""}{opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Natural Groups */}
      <div style={{ marginBottom: 24 }}>
        <SH title="Natural Groups Eligibility" icon={Users} />
        <p style={{ fontSize: 13, color: C.textMuted, marginBottom: 10 }}>
          Select any Natural Groups this person is eligible for (optional).
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {NATURAL_GROUPS.map(g => {
            const on = form.natural_groups.includes(g);
            return (
              <button key={g} type="button"
                onClick={() => setForm(f => ({
                  ...f,
                  natural_groups: on
                    ? f.natural_groups.filter(x => x !== g)
                    : [...f.natural_groups, g],
                }))}
                style={{
                  padding: "8px 18px", borderRadius: 20, fontSize: 13, cursor: "pointer",
                  border: `2px solid ${on ? C.green : C.border}`,
                  background: on ? C.greenLight : C.surface,
                  color: on ? C.green : C.textSecondary,
                  fontWeight: on ? 700 : 400, fontFamily: F.body, transition: "all .15s",
                }}>
                {on ? "✓ " : ""}{g}
              </button>
            );
          })}
        </div>
      </div>

      {/* Connect Center */}
      <div style={{ marginBottom: 24 }}>
        <SH title="Recommended Connect Center" icon={MapPin} />
        <FieldInput label="Connect Center" id="cc" type="select"
          value={form.connect_center} onChange={set("connect_center")}
          options={CONNECT_CENTERS.map(c => ({ value: c, label: c }))}
          hint="Select the Connect Center closest to where this person lives" />
      </div>

      {/* Notes */}
      <div style={{ marginBottom: 24 }}>
        <SH title="Overview Notes" icon={FileText} />
        <FieldInput label="Additional notes (optional)" id="on" type="textarea"
          value={form.overview_notes} onChange={set("overview_notes")}
          placeholder="Any observations or context to share with the pastoral team…" />
      </div>

      {/* Submitted by — locked to session */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginBottom: 5 }}>
          Submitted by
        </div>
        {callerName ? (
          <div style={{
            ...inputBase,
            background: C.greenXLight, border: `1.5px solid ${C.greenBorder}`,
            color: C.green, fontWeight: 700,
            display: "flex", alignItems: "center", gap: 8,
            cursor: "default", userSelect: "none",
          }}>
            <UserCheck size={14} color={C.green} />
            {callerName}
            <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 400, color: C.textMuted, fontStyle: "italic" }}>
              Logged as you
            </span>
          </div>
        ) : (
          <FieldInput label="" id="sb" required
            value={form.submitted_by} onChange={set("submitted_by")}
            placeholder="Your name" />
        )}
      </div>

      <button style={{ ...btn("gold"), width: "100%", padding: 13, fontSize: 15 }}
        onClick={submit} disabled={loading}>
        {loading
          ? "Saving…"
          : isEditing
            ? "Save Changes to Overview"
            : "Submit VIP Retention Overview"}
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Soul Care Revamp Phase 1 — Envoys Visitors: read-only archive of
// first-timers not recommended for membership at the end of the 3-week
// pipeline. Rows are auto-populated by a DB trigger, never written here.
// Same scroll/pin pattern as Members Care: ~10 rows visible with an
// internal scrollbar, ONLY the Full Name column pinned while the rest
// scrolls horizontally.
// ─────────────────────────────────────────────────────────────────────────────

function EnvoysVisitors() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(new Set());
  const [restoringId, setRestoringId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      setRows((await sb("envoys_visitors?select=*&order=moved_at.desc&limit=3000")) || []);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = rows.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return r.full_name?.toLowerCase().includes(q) || r.phone?.includes(search);
  });

  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const onSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };
  const SORT_GETTERS = {
    name: r => r.full_name?.toLowerCase(),
    phone: r => r.phone,
    gender: r => r.gender,
    dob: r => r.dob,
    marital: r => r.marital_status,
    life: r => r.life_stage,
    service_date: r => r.service_date,
    decision: r => r.membership_decision,
    moved: r => r.moved_at,
  };
  const sorted = sortKey ? genericSort(filtered, SORT_GETTERS[sortKey], sortDir) : filtered;

  const allFilteredIds = filtered.map(r => r.id);
  const allSelected  = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const someSelected = allFilteredIds.some(id => selected.has(id));
  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected(prev => {
    const n = new Set(prev);
    allFilteredIds.forEach(id => allSelected ? n.delete(id) : n.add(id));
    return n;
  });

  const restoreVisitor = async (r) => {
    if (!window.confirm(`Restore ${r.full_name} to the active call pipeline? They'll reappear in Assign Calls and Call Queue.`)) return;
    setRestoringId(r.id); setErr("");
    try {
      if (r.original_first_timer_id) {
        await sb(`first_timers?id=eq.${r.original_first_timer_id}`, {
          method: "PATCH",
          body: JSON.stringify({ is_active: true }),
        });
      }
      await sb(`envoys_visitors?id=eq.${r.id}`, {
        method: "PATCH",
        body: JSON.stringify({ restored_at: new Date().toISOString() }),
      });
      toast.success(`${r.full_name} restored to the active pipeline.`);
      load();
    } catch (e) { setErr(e.message); }
    setRestoringId(null);
  };

  const downloadCSV = () => {
    const toExport = filtered.filter(r => selected.has(r.id));
    if (!toExport.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Full Name","Phone","Gender","DOB","Marital Status","Life Stage","Service Date","Membership Decision","House Address","Nearest Landmark","Service Feedback","Connect Center","Natural Groups","Moved At","Restored At"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => [
        escape(r.full_name), escape(r.phone), escape(r.gender), escape(r.dob),
        escape(r.marital_status), escape(r.life_stage), escape(r.service_date),
        escape(r.membership_decision), escape(r.house_address), escape(r.nearest_landmark),
        escape(r.service_feedback), escape(r.connect_center),
        escape(Array.isArray(r.natural_groups) ? r.natural_groups.join("; ") : (r.natural_groups || "")),
        escape(r.moved_at ? r.moved_at.slice(0, 10) : ""),
        escape(r.restored_at ? r.restored_at.slice(0, 10) : ""),
      ].join(",")),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `envoys_visitors_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const selectedCount = filtered.filter(r => selected.has(r.id)).length;
  const GRID = "40px minmax(170px,1.2fr) 150px 90px 90px 130px 130px 130px 140px 110px 1.4fr 130px";
  const headCell = { fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".07em", fontFamily: F.head };
  const stickyLeft = (bg, z = 2) => ({
    position: "sticky", left: 0, zIndex: z, background: bg,
    boxShadow: "2px 0 5px rgba(0,0,0,.06)", paddingLeft: 16,
    alignSelf: "stretch", display: "flex", alignItems: "center",
  });

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="Envoys Visitors"
        subtitle="First-timers not recommended for membership — kept for reference, export, or restoration"
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button style={btn("ghost", { padding: "8px 10px" })} onClick={load}><RefreshCw size={14} /></button>
            <button
              style={{
                ...btn("primary"),
                background: selectedCount > 0 ? C.textSecondary : C.border,
                color: "#fff",
                cursor: selectedCount > 0 ? "pointer" : "not-allowed",
                border: "none",
              }}
              onClick={downloadCSV} disabled={selectedCount === 0}>
              <Download size={14} />Download{selectedCount > 0 ? ` (${selectedCount})` : ""}
            </button>
          </div>
        } />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
        <StatCard label="Total Visitors"   value={rows.length}     icon={Users}    accent={C.textSecondary} />
        <StatCard label="Matching Search"  value={filtered.length} icon={Filter}   accent={C.green} />
        <StatCard label="Selected"         value={selectedCount}   icon={Download} accent={selectedCount > 0 ? C.blue : C.textMuted} />
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
        <div style={{ position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 220, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      {loading ? <SkeletonList rows={6} /> : filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <Users size={32} style={{ marginBottom: 10, opacity: .4 }} />
          <div style={{ fontWeight: 700, fontFamily: F.head }}>
            {rows.length === 0 ? "No one has been archived here yet." : "No results match your search."}
          </div>
        </div>
      ) : (
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          <div className="mc-scroll mobile-data-table envoys-visitors-table" style={{ overflow: "auto", maxHeight: 600, padding: "0 16px" }}>
            <div style={{
              display: "grid", gridTemplateColumns: GRID, gap: 10, alignItems: "center",
              padding: "10px 16px", background: C.bg, borderBottom: `1px solid ${C.border}`,
              position: "sticky", top: 0, zIndex: 3, minWidth: 1420,
            }}>
              <div onClick={toggleAll} title={allSelected ? "Deselect all" : "Select all"} style={{
                width: 18, height: 18, borderRadius: 4, cursor: "pointer",
                border: `2px solid ${someSelected ? C.textSecondary : C.border}`,
                background: allSelected ? C.textSecondary : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {allSelected && <CheckCircle size={11} color="#fff" strokeWidth={3} />}
                {!allSelected && someSelected && <div style={{ width: 8, height: 2, background: "#fff", borderRadius: 1 }} />}
              </div>
              <SortableHead label="Full Name" sortKey="name" activeKey={sortKey} dir={sortDir} onSort={onSort} style={{ ...headCell, ...stickyLeft(C.bg, 4) }} />
              {[
                ["Phone", "phone"], ["Gender", "gender"], ["DOB", "dob"], ["Marital Status", "marital"],
                ["Life Stage", "life"], ["Service Date", "service_date"], ["Decision", "decision"], ["Moved", "moved"],
              ].map(([label, key]) => (
                <SortableHead key={key} label={label} sortKey={key} activeKey={sortKey} dir={sortDir} onSort={onSort} style={headCell} />
              ))}
              <div style={headCell}>Feedback</div>
              <div style={headCell}>Restore</div>
            </div>

            {sorted.map((r, i) => {
              const isChecked = selected.has(r.id);
              const isRestored = !!r.restored_at;
              return (
                <div key={r.id} style={{
                  display: "grid", gridTemplateColumns: GRID, gap: 10, alignItems: "center",
                  padding: "10px 16px", minWidth: 1420,
                  background: isChecked ? `${alpha(C.textSecondary, 6.3)}` : C.surface,
                  borderBottom: i < sorted.length - 1 ? `1px solid ${C.border}` : "none",
                }}>
                  <div onClick={() => toggleRow(r.id)} style={{
                    width: 18, height: 18, borderRadius: 4, cursor: "pointer",
                    border: `2px solid ${isChecked ? C.textSecondary : C.border}`,
                    background: isChecked ? C.textSecondary : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>{isChecked && <CheckCircle size={11} color="#fff" strokeWidth={3} />}</div>

                  <div style={stickyLeft(C.surface)}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                      <Avatar name={r.full_name} size={30} />
                      <div style={{ fontWeight: 600, fontSize: 13, fontFamily: F.head, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {r.full_name}
                      </div>
                    </div>
                  </div>

                  <div style={{ fontSize: 12 }}><PhoneLink phone={r.phone} withWhatsApp /></div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.gender || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.dob || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.marital_status || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.life_stage || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.service_date || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.membership_decision || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textMuted }}>{r.moved_at ? r.moved_at.slice(0, 10) : "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary, lineHeight: 1.5 }}>{r.service_feedback || "—"}</div>
                  <div style={{ minWidth: 0, overflow: "hidden" }}>
                    {isRestored ? (
                      <span style={badge(C.green, C.greenLight, { fontSize: 10 })} title={`Restored ${r.restored_at.slice(0, 10)}`}>
                        <CheckCircle size={10} />Restored
                      </span>
                    ) : (
                      <button style={btn("soul", { padding: "5px 10px", fontSize: 11, whiteSpace: "nowrap" })}
                        onClick={() => restoreVisitor(r)} disabled={restoringId === r.id}>
                        {restoringId === r.id ? "Restoring…" : "Restore"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted }}>
          Showing <strong>{filtered.length}</strong> of <strong>{rows.length}</strong> archived visitor{rows.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────
// Soul Care Revamp Phase 3 — New Converts: 3 WEEKLY check-ins,
// mirroring the First-Timers / Potential Envoys 3-week pipeline pattern.
// ─────────────────────────────────────────────────────────────────────────────

function ncCheckinsLogged(fbRows) {
  const done = new Set();
  (fbRows || []).forEach(r => { if (r.checkin_number) done.add(r.checkin_number); });
  return done;
}
function ncNextCheckin(fbRows) {
  const done = ncCheckinsLogged(fbRows);
  for (let m = 1; m <= 3; m++) { if (!done.has(m)) return m; }
  return null;
}
function ncComplete(fbRows) {
  return ncNextCheckin(fbRows) === null;
}

function NCPipelineBar({ fbRows, trainingCompleted }) {
  const done = ncCheckinsLogged(fbRows);
  const complete = ncComplete(fbRows);
  const weekColor = (m) => {
    if (!done.has(m)) return { bg: C.border, text: C.textMuted };
    const row = (fbRows || []).find(r => r.checkin_number === m);
    const norm = normaliseStatus(row?.call_status);
    if (norm === "Reached")           return { bg: C.green,  text: "#fff" };
    if (norm === "Call Back")         return { bg: C.amber,  text: "#fff" };
    if (norm === "Incorrect Contact") return { bg: C.danger, text: "#fff" };
    return { bg: C.greenMid, text: "#fff" };
  };
  return (
    <div className="pbar" style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
      {[1, 2, 3].map(m => {
        const c = weekColor(m);
        return (
          <div key={m} style={{
            padding: "4px 10px", borderRadius: 6, background: c.bg, color: c.text,
            fontSize: 11, fontWeight: 700, fontFamily: F.head,
            border: `1.5px solid ${done.has(m) ? "transparent" : C.border}`,
          }}>Week {m}</div>
        );
      })}
      <span style={{ ...badge(trainingCompleted ? C.green : C.gold, trainingCompleted ? C.greenLight : C.goldLight, { fontSize: 11 }), marginLeft: 4 }}>
        {trainingCompleted ? <CheckCircle size={10} /> : <Clock size={10} />}
        Training {trainingCompleted ? "Complete" : "Pending"}
      </span>
      {complete
        ? <span style={badge(C.green, C.greenLight, { fontSize: 11 })}><CheckCircle size={10} />3 weeks complete</span>
        : <span style={{ fontSize: 11, color: C.textMuted }}>Next: Week {ncNextCheckin(fbRows)}</span>
      }
    </div>
  );
}

function useNewConvertData(dateFrom, dateTo) {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr]         = useState("");
  const [tick, setTick]       = useState(0);
  const reload = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        let ncQuery = "new_converts?order=created_at.desc&limit=1000";
        if (dateFrom) ncQuery += `&conversion_date=gte.${dateFrom}`;
        if (dateTo)   ncQuery += `&conversion_date=lte.${dateTo}`;

        const [ncRows, ciRows, asgRows] = await Promise.all([
          sb(ncQuery),
          sb("new_converts_checkins?select=*&order=created_at.asc"),
          sb("new_converts_assignments?select=*").catch(() => []),
        ]);
        const ciMap = {};
        (ciRows || []).forEach(c => {
          if (!ciMap[c.new_convert_id]) ciMap[c.new_convert_id] = [];
          ciMap[c.new_convert_id].push(c);
        });
        const asgMap = {};
        (asgRows || []).forEach(a => { asgMap[a.new_convert_id] = a; });

        if (!cancelled) {
          setData((ncRows || []).map(r => ({
            ...r,
            fbRows:     ciMap[r.id]  || [],
            assignment: asgMap[r.id] || null,
          })));
        }
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [tick, dateFrom, dateTo]);

  return { data, loading, err, reload };
}

// Reuses the phoneKey() normalization already established in v6.2
async function findNewConvertDupes(phone) {
  const key = phoneKey(phone);
  if (!key) return [];
  const rows = await sb("new_converts?select=id,full_name,phone,conversion_date&limit=2000").catch(() => []);
  return (rows || []).filter(r => phoneKey(r.phone) === key);
}

function PublicNewConvertForm() {
  const [form, setForm] = useState({ full_name: "", phone: "", gender: "", conversion_type: "New Salvation" });
  const [dupes, setDupes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target ? e.target.value : e }));

  useEffect(() => {
    if (!phoneKey(form.phone)) { setDupes([]); return; }
    let cancelled = false;
    const t = setTimeout(async () => {
      const found = await findNewConvertDupes(form.phone);
      if (!cancelled) setDupes(found);
    }, 600);
    return () => { cancelled = true; clearTimeout(t); };
  }, [form.phone]);

  const submit = async () => {
    if (!form.full_name.trim() || !form.phone.trim()) { setErr("Full name and phone are required."); return; }
    setLoading(true); setErr("");
    try {
      await sb("new_converts", {
        method: "POST",
        body: JSON.stringify({
          full_name: form.full_name.trim(), phone: form.phone.trim(),
          gender: form.gender || null, conversion_type: form.conversion_type,
          source: "QR",
        }),
      });
      setDone(true);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (done) return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ ...card, maxWidth: 480, textAlign: "center", padding: "3rem 2rem" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.soulLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <Heart size={32} color={C.soul} />
        </div>
        <h2 style={{ color: C.soul, margin: "0 0 10px", fontFamily: F.head, fontWeight: 800 }}>Welcome to the Family!</h2>
        <p style={{ color: C.textSecondary, fontSize: 14, lineHeight: 1.7 }}>
          We're so glad you took this step! Our Soul Care team will reach out to walk this journey with you.
        </p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, padding: "2rem 1rem" }}>
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Logo size={72} /></div>
          <h1 style={{ margin: 0, color: C.textPrimary, fontSize: 22, fontFamily: F.head, fontWeight: 800 }}>
            Welcome to <span style={{ color: C.soul }}>New Life</span>
          </h1>
          <p style={{ color: C.textMuted, fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
            Tell us a little about yourself so our team can support you.
          </p>
        </div>
        <div style={card}>
          {CREDS_MISSING && <CredsBanner />}
          <Alert type="error" msg={err} onClose={() => setErr("")} />
          <FieldInput label="Full Name" id="ncn" required value={form.full_name} onChange={set("full_name")} />
          <FieldInput label="Phone Number" id="ncp" required value={form.phone} onChange={set("phone")} />
          {dupes.length > 0 && (
            <div style={{ background: C.soulLight, border: `1px solid ${alpha(C.soul, 18.8)}`, borderRadius: 8, padding: "10px 14px", fontSize: 13, color: C.soul, marginBottom: 14, display: "flex", gap: 8 }}>
              <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Looks like we may already have your details — no problem, go ahead and submit and our team will make sure everything's up to date.</span>
            </div>
          )}
          <FieldInput label="Gender" id="ncg" type="select" value={form.gender} onChange={set("gender")}
            options={[{ value: "Male", label: "Male" }, { value: "Female", label: "Female" }]} />
          <FieldInput label="This was my…" id="nct" type="select" value={form.conversion_type} onChange={set("conversion_type")}
            options={[{ value: "New Salvation", label: "First time giving my life to Christ" }, { value: "Rededication", label: "Rededication of my life to Christ" }]} />
          <button style={{ ...btn("soul"), width: "100%", padding: 13, fontSize: 15 }} onClick={submit} disabled={loading}>
            {loading ? "Submitting…" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}

function NewConvertQRPage() {
  const ncUrl = window.location.origin + "/new-convert";
  const [custom, setCustom] = useState(ncUrl);
  const [display, setDisplay] = useState(ncUrl);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=16&color=5B21B6&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
  const download = () => {
    const a = document.createElement("a");
    a.href = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=20&color=5B21B6&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
    a.download = "envoys-new-convert-qr.png"; a.target = "_blank"; a.click();
  };
  return (
    <div className="page-enter">
      <PageHeader title="QR Code" subtitle="Display at the altar call station — new believers scan this to connect with Soul Care." />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ ...card, textAlign: "center", flex: "0 0 auto" }}>
          <img src={qrSrc} alt="QR Code" width={240} height={240} style={{ display: "block", borderRadius: 8, border: `1px solid ${C.border}` }} />
          <div style={{ marginTop: 12, fontSize: 11, color: C.textMuted, wordBreak: "break-all", maxWidth: 240 }}>{display}</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
            <button style={btn("soul")} onClick={download}><Download size={14} />Download PNG</button>
            <button style={btn("outline")} onClick={() => window.open(display, "_blank")}>Open Link</button>
          </div>
        </div>
        <div style={{ ...card, flex: 1, minWidth: 260 }}>
          <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head, marginBottom: 4 }}>Form URL</div>
          <FieldInput label="New Convert URL" id="ncurl" value={custom} onChange={e => setCustom(e.target.value)} />
          <button style={{ ...btn("soul"), width: "100%" }} onClick={() => setDisplay(custom)}>Update QR Code</button>
        </div>
      </div>
    </div>
  );
}

function AddNewConvertPage({ currentUser, onCancel, onDone }) {
  const [form, setForm] = useState({ full_name: "", phone: "", gender: "", conversion_type: "New Salvation", conversion_date: new Date().toISOString().slice(0, 10) });
  const [dupes, setDupes] = useState([]);
  const [saveAnyway, setSaveAnyway] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target ? e.target.value : e }));

  useEffect(() => {
    setSaveAnyway(false);
    if (!phoneKey(form.phone)) { setDupes([]); return; }
    let cancelled = false;
    const t = setTimeout(async () => {
      const found = await findNewConvertDupes(form.phone);
      if (!cancelled) setDupes(found);
    }, 600);
    return () => { cancelled = true; clearTimeout(t); };
  }, [form.phone]);

  const submit = async () => {
    if (!form.full_name.trim() || !form.phone.trim()) { setErr("Full name and phone are required."); return; }
    if (dupes.length > 0 && !saveAnyway) {
      setSaveAnyway(true);
      setErr("This phone number may already be on record — press the button again to save anyway if this is genuinely a new person.");
      return;
    }
    setLoading(true); setErr("");
    try {
      await sb("new_converts", {
        method: "POST",
        body: JSON.stringify({
          full_name: form.full_name.trim(), phone: form.phone.trim(),
          gender: form.gender || null, conversion_type: form.conversion_type,
          conversion_date: form.conversion_date, source: "Manual", added_by: currentUser || null,
        }),
      });
      toast.success("New Convert added.");
      onDone?.();
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={card} className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Add New Convert" subtitle="Log someone who gave their life to Christ or rededicated at a service"
        action={onCancel && <button style={btn("ghost")} onClick={onCancel}><ArrowLeft size={14} />Back</button>} />
      <Alert type="error" msg={err} onClose={() => setErr("")} />
      <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FieldInput label="Full Name" id="ancn" required value={form.full_name} onChange={set("full_name")} />
        <FieldInput label="Phone Number" id="ancp" required value={form.phone} onChange={set("phone")} />
      </div>
      {dupes.length > 0 && (
        <div style={{ background: C.amberLight, border: `1px solid ${alpha(C.amber, 20.8)}`, borderLeft: `3px solid ${C.amber}`, borderRadius: 8, padding: "10px 14px", marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.amber, marginBottom: 6 }}>Possible duplicate</div>
          {dupes.slice(0, 3).map(d => (
            <div key={d.id} style={{ fontSize: 12, color: C.textSecondary }}>
              <strong>{d.full_name}</strong> · {d.phone} · {d.conversion_date}
            </div>
          ))}
        </div>
      )}
      <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FieldInput label="Gender" id="ancg" type="select" value={form.gender} onChange={set("gender")}
          options={[{ value: "Male", label: "Male" }, { value: "Female", label: "Female" }]} />
        <FieldInput label="Conversion Date" id="ancd" type="date" value={form.conversion_date} onChange={set("conversion_date")} />
      </div>
      <FieldInput label="Type" id="anct" type="select" value={form.conversion_type} onChange={set("conversion_type")}
        options={[{ value: "New Salvation", label: "New Salvation" }, { value: "Rededication", label: "Rededication" }]} />
      <button style={{
        ...btn(saveAnyway && dupes.length > 0 ? "amber" : "soul"), width: "100%", padding: 12, fontSize: 15,
      }} onClick={submit} disabled={loading}>
        {loading ? "Saving…" : saveAnyway && dupes.length > 0 ? "Save Anyway" : "Add New Convert"}
      </button>
    </div>
  );
}

function NewConvertsAssignView({ currentUser, role }) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const { data, loading, err, reload } = useNewConvertData(dateFrom, dateTo);
  const { options: teamOptions, loading: teamLoading } = useRoleUsers(["soulcare", "soulcareadmin"]);

  const [selectedMember, setSelectedMember] = useState("");
  const [search, setSearch]                 = useState("");
  const [filter, setFilter]                 = useState("unassigned");
  const [saving, setSaving]                 = useState(false);
  const [msg, setMsg]                       = useState("");
  const [msgType, setMsgType]               = useState("success");
  const [pendingAssign, setPendingAssign]   = useState({});
  const [showAdd, setShowAdd]               = useState(false);

  const filtered = data.filter(r => {
    const matchSearch = !search || r.full_name?.toLowerCase().includes(search.toLowerCase()) || r.phone?.includes(search);
    if (filter === "unassigned") return matchSearch && !r.assignment;
    if (filter === "assigned")   return matchSearch && !!r.assignment;
    if (filter === "completed")  return matchSearch && ncComplete(r.fbRows) && r.envoys_training_completed;
    return matchSearch;
  });
  const { visibleCount, onScroll } = usePagedScroll(`${search}|${filter}|${dateFrom}|${dateTo}`, filtered.length, 10);

  const assignedCount   = data.filter(r => !!r.assignment).length;
  const unassignedCount = data.filter(r => !r.assignment).length;
  const completedCount  = data.filter(r => ncComplete(r.fbRows) && r.envoys_training_completed).length;

  const bulkAssign = async () => {
    if (!selectedMember) { setMsg("Select a team member first."); setMsgType("warn"); return; }
    const targets = data.filter(r => !r.assignment);
    if (!targets.length) { setMsg("No unassigned New Converts to assign."); setMsgType("warn"); return; }
    setSaving(true); setMsg("");
    try {
      const payload = targets.map(r => ({ new_convert_id: r.id, assigned_to: selectedMember, assigned_by: currentUser }));
      for (let i = 0; i < payload.length; i += 50) {
        await sb("new_converts_assignments", {
          method: "POST", prefer: "resolution=merge-duplicates,return=representation",
          body: JSON.stringify(payload.slice(i, i + 50)),
        });
      }
      setMsg(`${targets.length} assigned to ${selectedMember}.`); setMsgType("success"); reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const saveAssignment = async (ncId) => {
    const member = pendingAssign[ncId];
    if (!member) return;
    setSaving(true);
    try {
      const existing = data.find(r => r.id === ncId)?.assignment;
      if (existing) {
        await sb(`new_converts_assignments?id=eq.${existing.id}`, { method: "PATCH", body: JSON.stringify({ assigned_to: member, assigned_by: currentUser }) });
      } else {
        await sb("new_converts_assignments", { method: "POST", body: JSON.stringify({ new_convert_id: ncId, assigned_to: member, assigned_by: currentUser }) });
      }
      setPendingAssign(p => { const n = { ...p }; delete n[ncId]; return n; });
      setMsg(`Assigned to ${member}.`); setMsgType("success"); reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const removeAssignment = async (asgId) => {
    setSaving(true);
    try {
      await sb(`new_converts_assignments?id=eq.${asgId}`, { method: "DELETE", prefer: "return=minimal" });
      setMsg("Assignment removed."); setMsgType("success"); reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const tabs = [
    { k: "unassigned", label: "Unassigned", count: unassignedCount, col: C.gold      },
    { k: "assigned",   label: "Assigned",   count: assignedCount,   col: C.soul      },
    { k: "completed",  label: "Completed",  count: completedCount,  col: C.green     },
    { k: "all",        label: "All",        count: data.length,     col: C.textMuted },
  ];

  if (showAdd) {
    return <AddNewConvertPage currentUser={currentUser} onCancel={() => setShowAdd(false)} onDone={() => { setShowAdd(false); reload(); }} />;
  }

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="New Converts" subtitle="3-week discipleship follow-up + Envoys Training"
        action={<button style={btn("soul")} onClick={() => setShowAdd(true)}><UserPlus size={14} />Add New Convert</button>} />

      <SCDateFilterBar dateFrom={dateFrom} setDateFrom={setDateFrom} dateTo={dateTo} setDateTo={setDateTo} label="Filter by conversion date:" />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total"      value={data.length}      icon={Heart}       accent={C.soul}  />
        <StatCard label="Assigned"   value={assignedCount}    icon={UserCheck}   accent={C.green} />
        <StatCard label="Unassigned" value={unassignedCount}  icon={AlertCircle} accent={C.gold}  />
        <StatCard label="Completed"  value={completedCount}   icon={Star}        accent={C.goldDark} sub="3 weeks + training" />
      </div>

      {role !== "dofficer" && (
        <div style={{ ...card, marginBottom: 20, padding: "1rem 1.25rem", background: C.soulLight, border: `1px solid ${alpha(C.soul, 13.3)}` }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.soul, marginBottom: 10, fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em" }}>Bulk Assignment</div>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 5 }}>Assign all <strong>{unassignedCount}</strong> unassigned to:</div>
              {teamLoading ? <div style={{ ...inputBase, color: C.textMuted }}>Loading…</div> : (
                <select value={selectedMember} onChange={e => setSelectedMember(e.target.value)} style={{ ...inputBase, cursor: "pointer" }}>
                  <option value="">Select Caller</option>
                  {teamOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              )}
            </div>
            <button style={{ ...btn("soul"), opacity: (!selectedMember || unassignedCount === 0) ? .5 : 1 }}
              onClick={bulkAssign} disabled={saving || !selectedMember || unassignedCount === 0}>
              <UserCheck size={14} />{saving ? "Saving…" : `Assign ${unassignedCount}`}
            </button>
          </div>
        </div>
      )}

      <Alert type={msgType} msg={msg} onClose={() => setMsg("")} />
      <Alert type="error" msg={err} onClose={() => {}} />

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16, alignItems: "center" }}>
        {tabs.map(t => (
          <button key={t.k} onClick={() => setFilter(t.k)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: filter === t.k ? t.col : C.bg, color: filter === t.k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${filter === t.k ? t.col : C.border}`,
          }}>{t.label} ({t.count})</button>
        ))}
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 180, paddingLeft: 30 }} aria-label="Search records" />
        </div>
        <button style={btn("ghost", { padding: "6px 10px" })} onClick={reload}><RefreshCw size={13} /></button>
      </div>

      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.slice(0, visibleCount).map(r => {
            const complete = ncComplete(r.fbRows) && r.envoys_training_completed;
            const pending  = pendingAssign[r.id];
            return (
              <div key={r.id} style={{ ...card, padding: "12px 16px", borderLeft: `3px solid ${complete ? C.green : r.assignment ? C.soul : C.gold}` }}>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flex: 1, minWidth: 220 }}>
                    <Avatar name={r.full_name} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{r.full_name}</div>
                      <div style={{ fontSize: 12, color: C.textMuted }}>
                        <PhoneLink phone={r.phone} withWhatsApp /> · {r.conversion_type} · {r.conversion_date}
                        {r.source === "QR" && <span style={{ marginLeft: 6 }}>· via QR</span>}
                      </div>
                      <div style={{ marginTop: 5 }}><NCPipelineBar fbRows={r.fbRows} trainingCompleted={r.envoys_training_completed} /></div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flexShrink: 0 }}>
                    {r.assignment && !pending ? (
                      <>
                        <span style={badge(C.soul, C.soulLight, { fontSize: 11 })}><UserCheck size={10} />{r.assignment.assigned_to}</span>
                        <button style={btn("ghost", { padding: "5px 10px", fontSize: 11 })} onClick={() => setPendingAssign(p => ({ ...p, [r.id]: r.assignment.assigned_to }))}>
                          <Edit3 size={10} />Reassign
                        </button>
                        <button style={btn("danger", { padding: "5px 10px", fontSize: 11 })} onClick={() => removeAssignment(r.assignment.id)} disabled={saving}>
                          <X size={10} />Unassign
                        </button>
                      </>
                    ) : (
                      <>
                        {teamLoading ? <span style={{ fontSize: 12, color: C.textMuted }}>Loading…</span> : (
                          <select value={pending ?? ""} onChange={e => setPendingAssign(p => ({ ...p, [r.id]: e.target.value }))} style={{ ...inputBase, width: 180, padding: "6px 10px", fontSize: 13 }}>
                            <option value="">Select Caller</option>
                            {teamOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                        )}
                        {pending && (
                          <>
                            <button style={btn("soul", { padding: "6px 14px", fontSize: 12 })} onClick={() => saveAssignment(r.id)} disabled={saving}>{saving ? "…" : "Save"}</button>
                            <button style={btn("ghost", { padding: "6px 10px", fontSize: 12 })} onClick={() => setPendingAssign(p => { const n = { ...p }; delete n[r.id]; return n; })}><X size={12} /></button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <Heart size={28} style={{ marginBottom: 8, opacity: .4 }} />
              <div style={{ fontWeight: 600, fontFamily: F.head }}>No New Converts in this category</div>
            </div>
          )}
        </div>
        </div>
      )}
    </div>
  );
}

function NCTrainingBlock({ nc, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [completed, setCompleted] = useState(nc.envoys_training_completed);
  const [date, setDate] = useState(nc.envoys_training_completed_date || new Date().toISOString().slice(0, 10));
  const [scheduled, setScheduled] = useState(nc.training_scheduled_date || "");
  const [trainer, setTrainer] = useState(nc.trainer_name || "");
  const [notes, setNotes] = useState(nc.envoys_training_notes || "");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const save = async () => {
    setSaving(true); setErr("");
    try {
      await sb(`new_converts?id=eq.${nc.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          envoys_training_completed: completed,
          envoys_training_completed_date: completed ? date : null,
          training_scheduled_date: scheduled || null,
          trainer_name: trainer || null,
          envoys_training_notes: notes || null,
        }),
      });
      toast.success("Training status updated.");
      setEditing(false);
      onSaved?.();
    } catch (e) { setErr(e.message); }
    setSaving(false);
  };

  if (!editing) {
    return (
      <div style={{
        display: "flex", alignItems: "center", gap: 10, marginTop: 8, padding: "8px 12px",
        background: nc.envoys_training_completed ? C.greenXLight : C.goldLight, borderRadius: 8,
        border: `1px solid ${nc.envoys_training_completed ? C.greenBorder : C.gold}30`,
      }}>
        {nc.envoys_training_completed ? <CheckCircle size={13} color={C.green} /> : <Clock size={13} color={C.goldDark} />}
        <span style={{ fontSize: 12, color: C.textSecondary, flex: 1 }}>
          Envoys Training: <strong>{nc.envoys_training_completed ? `Completed ${nc.envoys_training_completed_date || ""}` : (nc.training_scheduled_date ? `Scheduled ${nc.training_scheduled_date}` : "Not yet scheduled")}</strong>
        </span>
        <button style={btn("ghost", { padding: "5px 10px", fontSize: 11 })} onClick={() => setEditing(true)}>
          <Edit3 size={10} />{nc.envoys_training_completed ? "Edit" : nc.training_scheduled_date ? "Edit" : "Schedule Training"}
        </button>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 8, padding: "12px 14px", background: C.goldLight, borderRadius: 8, border: `1px solid ${alpha(C.gold, 18.8)}` }}>
      <Alert type="error" msg={err} onClose={() => setErr("")} />
      <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FieldInput label="Scheduled Training Date" id={`ncsd-${nc.id}`} type="date" value={scheduled} onChange={e => setScheduled(e.target.value)}
          hint="Coordinate with the Training Department" />
        <FieldInput label="Trainer / Facilitator" id={`nctr-${nc.id}`} value={trainer} onChange={e => setTrainer(e.target.value)} />
      </div>
      <FieldInput label="Envoys Training Completed" id={`nctc-${nc.id}`} type="bool-toggle" value={completed} onChange={setCompleted} />
      {completed && <FieldInput label="Date Completed" id={`nctd-${nc.id}`} type="date" value={date} onChange={e => setDate(e.target.value)} />}
      <FieldInput label="Notes" id={`ncnn-${nc.id}`} type="textarea" value={notes} onChange={e => setNotes(e.target.value)} />
      <div style={{ display: "flex", gap: 8 }}>
        <button style={btn("gold", { padding: "7px 14px", fontSize: 13 })} onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</button>
        <button style={btn("ghost", { padding: "7px 14px", fontSize: 13 })} onClick={() => setEditing(false)}>Cancel</button>
      </div>
    </div>
  );
}

function MyNewConverts({ currentUser, role, onLogCheckin }) {
  const { data, loading, err, reload } = useNewConvertData();
  const [filter, setFilter] = useState("active");
  const isAdmin = role === "soulcareadmin" || role === "admin";

  const mine = isAdmin ? data : data.filter(r => r.assignment?.assigned_to === currentUser);
  const active    = mine.filter(r => !(ncComplete(r.fbRows) && r.envoys_training_completed));
  const completed = mine.filter(r => ncComplete(r.fbRows) && r.envoys_training_completed);
  const flagged   = mine.filter(r => r.fbRows.some(f => f.flagged_for_pastoral));
  const views    = { active, completed, flagged, all: mine };
  const filtered = views[filter] || mine;

  const dueTodayStr = new Date().toISOString().slice(0, 10);
  const dueEntries = active
    .map(r => {
      const last = r.fbRows[r.fbRows.length - 1];
      if (!last || !last.follow_up_date || last.follow_up_date > dueTodayStr) return null;
      return { id: r.id, row: r, name: r.full_name, phone: r.phone, dueDate: last.follow_up_date, note: last.notes };
    })
    .filter(Boolean)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const tabs = [
    { k: "active",    label: "Active",    count: active.length,    col: C.soul      },
    { k: "completed", label: "Completed", count: completed.length, col: C.green     },
    { k: "flagged",   label: "Flagged",   count: flagged.length,   col: C.flag      },
    { k: "all",       label: "All",       count: mine.length,      col: C.textMuted },
  ];

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title={isAdmin ? "Call Queue" : "My New Converts"}
        subtitle={isAdmin ? `${mine.length} New Convert${mine.length !== 1 ? "s" : ""} total` : `${mine.length} assigned to you`} />
      {!isAdmin && <DueTodayPanel entries={dueEntries} actionLabel="Log Check-In" onAction={r => onLogCheckin(r)} />}

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label={isAdmin ? "Total" : "Assigned to Me"} value={mine.length}      icon={Heart}  accent={C.soul}  />
        <StatCard label="Completed"      value={completed.length} icon={Star}   accent={C.green} />
        <StatCard label="Flagged"        value={flagged.length}   icon={Flag}   accent={C.flag} sub={flagged.length > 0 ? "Needs pastoral attention" : ""} />
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {tabs.map(t => (
          <button key={t.k} onClick={() => setFilter(t.k)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: filter === t.k ? t.col : C.bg, color: filter === t.k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${filter === t.k ? t.col : C.border}`,
          }}>{t.label} ({t.count})</button>
        ))}
        <button style={{ ...btn("ghost", { padding: "6px 10px", marginLeft: "auto" }) }} onClick={reload}><RefreshCw size={13} /></button>
      </div>

      <Alert type="error" msg={err} onClose={() => {}} />

      {loading ? <SkeletonList rows={6} /> : (
        <div style={{ display: "grid", gap: 10 }}>
          {filtered.map(r => {
            const nxt = ncNextCheckin(r.fbRows);
            const isComplete = ncComplete(r.fbRows);
            const fullyDone = isComplete && r.envoys_training_completed;
            return (
              <div key={r.id} className="new-convert-queue-card" style={{ ...card, padding: "12px 14px", borderLeft: `3px solid ${fullyDone ? C.green : C.soul}` }}>
                <div className="new-convert-queue-head">
                  <div className="new-convert-queue-person">
                    <Avatar name={r.full_name} />
                    <div className="new-convert-queue-copy">
                      <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>
                        {r.full_name}{fullyDone && <span style={{ marginLeft: 6 }}>🎉</span>}
                      </div>
                      <div className="new-convert-queue-contact"><PhoneLink phone={r.phone} withWhatsApp /><span>· {r.conversion_type}</span></div>
                      {isAdmin && (
                        <div className="new-convert-assignee" style={{ color: r.assignment ? C.textMuted : C.gold }}>
                          {r.assignment ? <>Assigned to <strong>{r.assignment.assigned_to}</strong></> : "Unassigned"}
                        </div>
                      )}
                    </div>
                  </div>
                  {!isComplete && (
                    <button className="new-convert-queue-action" aria-label={`Log week ${nxt} for ${r.full_name}`} title={`Log week ${nxt}`} style={btn("soul", { padding: "7px 12px", fontSize: 12, width: "auto", minWidth: 0, minHeight: 42, height: 42, flex: "0 0 auto" })} onClick={() => onLogCheckin(r)}>
                      <Phone size={13} />Log Week {nxt}
                    </button>
                  )}
                  {fullyDone && <span className="new-convert-queue-action" style={badge(C.green, C.greenLight, { fontSize: 12 })}><Star size={11} />Fully Discipled</span>}
                </div>
                <div className="new-convert-queue-pipeline"><NCPipelineBar fbRows={r.fbRows} trainingCompleted={r.envoys_training_completed} /></div>
                {isComplete && <NCTrainingBlock nc={r} onSaved={reload} />}
                {r.fbRows.length > 0 && (
                  <div className="new-convert-queue-history">
                    {r.fbRows.map(fb => {
                      const fsm = statusMeta(fb.call_status);
                      return (
                        <div key={fb.id} style={{ background: C.bg, borderRadius: 8, padding: "8px 12px", border: `1px solid ${C.border}` }}>
                          <span style={badge(fsm.color, fsm.bg, { fontSize: 10, fontFamily: F.head })}>Week {fb.checkin_number} · {fsm.label}</span>
                          {fb.notes && <div style={{ fontSize: 12, color: C.textSecondary, marginTop: 4 }}>{fb.notes}</div>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {!loading && filtered.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <Heart size={28} color={C.soul} style={{ marginBottom: 8 }} />
              <div style={{ fontWeight: 600, fontFamily: F.head }}>{mine.length === 0 ? "No New Converts assigned to you yet." : "Nothing in this category."}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function NewConvertsRegistry() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState(new Set());
  const [typeFilter, setTypeFilter] = useState("all");
  const [trainingFilter, setTrainingFilter] = useState("all");

  const [togglingId, setTogglingId] = useState(null);

  const toggleTrainingCompleted = async (r) => {
    setTogglingId(r.id);
    try {
      const next = !r.envoys_training_completed;
      await sb(`new_converts?id=eq.${r.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          envoys_training_completed: next,
          envoys_training_completed_date: next ? new Date().toISOString().slice(0, 10) : null,
        }),
      });
      toast.success(next ? `${r.full_name} marked training complete.` : `${r.full_name} marked pending.`);
      load();
    } catch (e) { toast.error(e.message); }
    setTogglingId(null);
  };

  const clearDates = () => { setDateFrom(""); setDateTo(""); };

  const load = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      let q = "new_converts?order=created_at.desc&limit=300";
      if (dateFrom) q += `&conversion_date=gte.${dateFrom}`;
      if (dateTo)   q += `&conversion_date=lte.${dateTo}`;
      setData((await sb(q)) || []);
    }
    catch (e) { setErr(e.message); }
    setLoading(false);
  }, [dateFrom, dateTo]);
  useEffect(() => { load(); }, [load]);

  const filtered = data.filter(r => {
    const matchSearch = r.full_name?.toLowerCase().includes(search.toLowerCase()) || r.phone?.includes(search);
    if (!matchSearch) return false;
    if (typeFilter !== "all" && r.conversion_type !== typeFilter) return false;
    if (trainingFilter === "pending"   && r.envoys_training_completed) return false;
    if (trainingFilter === "completed" && !r.envoys_training_completed) return false;
    return true;
  });

  const { visibleCount, onScroll } = usePagedScroll(`${search}|${dateFrom}|${dateTo}|${typeFilter}|${trainingFilter}`, filtered.length, 10);

  const allFilteredIds = filtered.map(r => r.id);
  const allSelected = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected(prev => {
    const n = new Set(prev);
    allFilteredIds.forEach(id => allSelected ? n.delete(id) : n.add(id));
    return n;
  });
  const selectedCount = filtered.filter(r => selected.has(r.id)).length;

  const downloadCSV = () => {
    const toExport = filtered.filter(r => selected.has(r.id));
    if (!toExport.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Full Name","Phone","Conversion Type","Conversion Date","Gender","Address","Training Status","Training Scheduled Date","Trainer","Training Completed Date"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => [
        escape(r.full_name), escape(r.phone), escape(r.conversion_type),
        escape(r.conversion_date), escape(r.gender), escape(r.house_address),
        escape(r.envoys_training_completed ? "Completed" : "Pending"),
        escape(r.training_scheduled_date), escape(r.trainer_name), escape(r.envoys_training_completed_date),
      ].join(",")),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `new_converts_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const dc = {
    "New Salvation": [C.green,    C.greenLight],
    "Rededication":  [C.goldDark, C.goldLight],
  };

  const totalCount      = data.length;
  const convertsCount   = data.filter(r => r.conversion_type === "New Salvation").length;
  const rededicationCount = data.filter(r => r.conversion_type === "Rededication").length;
  const pendingCount    = data.filter(r => !r.envoys_training_completed).length;
  const completedCount  = data.filter(r => r.envoys_training_completed).length;

  const typeTabs = [
    { k: "all", label: "All", count: totalCount },
    { k: "New Salvation", label: "Converts", count: convertsCount },
    { k: "Rededication",  label: "Rededication", count: rededicationCount },
  ];
  const trainingTabs = [
    { k: "all",       label: "All Training",       count: totalCount },
    { k: "pending",   label: "Pending Training",   count: pendingCount },
    { k: "completed", label: "Training Completed", count: completedCount },
  ];

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Registry" subtitle={`${data.length} record${data.length !== 1 ? "s" : ""}${(dateFrom || dateTo) ? " in date range" : " total"}`}
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ position: "relative" }}>
              <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                style={{ ...inputBase, width: 200, paddingLeft: 32 }}  aria-label="Search records" />
            </div>
            <button style={btn("ghost")} onClick={load}><RefreshCw size={14} /></button>
          </div>
        } />

      <div style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.soulLight, borderRadius: 10, border: `1px solid ${alpha(C.soul, 13.3)}`,
      }}>
        <Calendar size={14} color={C.soul} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginRight: 4, whiteSpace: "nowrap" }}>
          Filter by conversion date:
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>From</span>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>To</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          {(dateFrom || dateTo) && (
            <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={clearDates}>
              <X size={12} />Clear dates
            </button>
          )}
        </div>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {typeTabs.map(t => (
          <button key={t.k} onClick={() => setTypeFilter(t.k)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: typeFilter === t.k ? C.soul : C.bg, color: typeFilter === t.k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${typeFilter === t.k ? C.soul : C.border}`,
          }}>{t.label} ({t.count})</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {trainingTabs.map(t => (
          <button key={t.k} onClick={() => setTrainingFilter(t.k)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: trainingFilter === t.k ? C.gold : C.bg, color: trainingFilter === t.k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${trainingFilter === t.k ? C.gold : C.border}`,
          }}>{t.label} ({t.count})</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <button onClick={toggleAll} style={{
          padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
          background: C.bg, color: C.textSecondary, border: `1.5px solid ${C.border}`,
        }}>
          {allSelected ? "Deselect All" : "Select All"}
        </button>
        <button style={{ ...btn("gold", { padding: "6px 14px", fontSize: 12 }), opacity: selectedCount === 0 ? .5 : 1 }}
          onClick={downloadCSV} disabled={selectedCount === 0}>
          <Download size={13} />Download {selectedCount > 0 ? `(${selectedCount})` : ""}
        </button>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />
      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.slice(0, visibleCount).map(r => {
            const [col, bg] = dc[r.conversion_type] || [C.textMuted, C.bg];
            return (
              <div key={r.id} {...lift} style={{
                ...card, display: "flex", justifyContent: "space-between",
                alignItems: "center", flexWrap: "wrap", gap: 12, padding: "12px 16px",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleRow(r.id)}
                    style={{ width: 16, height: 16, cursor: "pointer", flexShrink: 0 }} />
                  <Avatar name={r.full_name} size={40} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{r.full_name}</div>
                    <div style={{ fontSize: 12, color: C.textMuted }}><PhoneLink phone={r.phone} withWhatsApp /> · {r.conversion_date}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={badge(col, bg)}><span style={dot(col)} />{r.conversion_type || "–"}</span>
                  <button onClick={() => toggleTrainingCompleted(r)} disabled={togglingId === r.id}
                    style={{ ...badge(r.envoys_training_completed ? C.green : C.gold, r.envoys_training_completed ? C.greenLight : C.goldLight, { fontSize: 11 }), border: "none", cursor: "pointer" }}>
                    {r.envoys_training_completed ? <CheckCircle size={10} /> : <Clock size={10} />}
                    {togglingId === r.id ? "Saving…" : r.envoys_training_completed ? "Training Completed" : "Pending Training"}
                  </button>
                </div>
              </div>
            );
          })}
          {!loading && filtered.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <Search size={28} style={{ marginBottom: 8, opacity: .4 }} />
              <div style={{ fontWeight: 600, fontFamily: F.head }}>No records found</div>
            </div>
          )}
        </div>
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right" }}>
          Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> record{filtered.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PotentialEnvoysTrainingList — read-only, filterable/downloadable view of
// Potential Envoys for the Training Team's "VIPs" toggle. Mirrors the filter
// shape of NewConvertsRegistry (search, training status, date-ish status,
// select + CSV download) but scoped to potential_envoys fields.
// ─────────────────────────────────────────────────────────────────────────────

function PotentialEnvoysTrainingList() {
  const { data, loading, err, reload } = usePotentialEnvoyData();
  const [search, setSearch] = useState("");

  const [trainingFilter, setTrainingFilter] = useState("all");
  const [selected, setSelected] = useState(new Set());
  const [togglingId, setTogglingId] = useState(null);

  const toggleTrainingCompleted = async (r) => {
    setTogglingId(r.id);
    try {
      const next = !r.training_completed;
      await sb(`potential_envoys?id=eq.${r.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          training_completed: next,
          training_completed_date: next ? new Date().toISOString().slice(0, 10) : null,
        }),
      });
      toast.success(next ? `${r.full_name} marked training complete.` : `${r.full_name} marked pending.`);
      reload();
    } catch (e) { toast.error(e.message); }
    setTogglingId(null);
  };

  const filtered = data.filter(r => {
    const matchSearch = !search ||
      r.full_name?.toLowerCase().includes(search.toLowerCase()) || r.phone?.includes(search);
    if (!matchSearch) return false;
    if (trainingFilter === "pending"   && r.training_completed) return false;
    if (trainingFilter === "completed" && !r.training_completed) return false;
    return true;
  });

  const { visibleCount, onScroll } = usePagedScroll(`pe-training|${search}|${trainingFilter}`, filtered.length, 10);

  const allFilteredIds = filtered.map(r => r.id);
  const allSelected = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected(prev => {
    const n = new Set(prev);
    allFilteredIds.forEach(id => allSelected ? n.delete(id) : n.add(id));
    return n;
  });
  const selectedCount = filtered.filter(r => selected.has(r.id)).length;

  const downloadCSV = () => {
    const toExport = filtered.filter(r => selected.has(r.id));
    if (!toExport.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Full Name","Phone","Gender","DOB","Marital Status","Life Stage","Connect Center","Training Status","Graduated"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => [
        escape(r.full_name), escape(r.phone), escape(r.gender), escape(r.dob),
        escape(r.marital_status), escape(r.life_stage), escape(r.connect_center),
        escape(r.training_completed ? "Completed" : "Pending"),
        escape(r.promoted_to_membership ? "Yes" : "No"),
      ].join(",")),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `potential_envoys_training_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const totalCount     = data.length;
  const pendingCount   = data.filter(r => !r.training_completed).length;
  const completedCount = data.filter(r => r.training_completed).length;
  const trainingTabs = [
    { k: "all",       label: "All",                count: totalCount },
    { k: "pending",   label: "Pending Training",   count: pendingCount },
    { k: "completed", label: "Training Completed", count: completedCount },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <div style={{ position: "relative" }}>
          <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            style={{ ...inputBase, width: 200, paddingLeft: 32 }}  aria-label="Search records" />
        </div>
        <button style={btn("ghost")} onClick={reload}><RefreshCw size={14} /></button>
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {trainingTabs.map(t => (
          <button key={t.k} onClick={() => setTrainingFilter(t.k)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: trainingFilter === t.k ? C.gold : C.bg, color: trainingFilter === t.k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${trainingFilter === t.k ? C.gold : C.border}`,
          }}>{t.label} ({t.count})</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <button onClick={toggleAll} style={{
          padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
          background: C.bg, color: C.textSecondary, border: `1.5px solid ${C.border}`,
        }}>
          {allSelected ? "Deselect All" : "Select All"}
        </button>
        <button style={{ ...btn("gold", { padding: "6px 14px", fontSize: 12 }), opacity: selectedCount === 0 ? .5 : 1 }}
          onClick={downloadCSV} disabled={selectedCount === 0}>
          <Download size={13} />Download {selectedCount > 0 ? `(${selectedCount})` : ""}
        </button>
      </div>

      <Alert type="error" msg={err} onClose={() => {}} />
      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.slice(0, visibleCount).map(r => (
            <div key={r.id} {...lift} style={{
              ...card, display: "flex", justifyContent: "space-between",
              alignItems: "center", flexWrap: "wrap", gap: 12, padding: "12px 16px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleRow(r.id)}
                  style={{ width: 16, height: 16, cursor: "pointer", flexShrink: 0 }} />
                <Avatar name={r.full_name} size={40} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{r.full_name}</div>
                  <div style={{ fontSize: 12, color: C.textMuted }}><PhoneLink phone={r.phone} withWhatsApp /> · {r.connect_center || "—"}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {r.promoted_to_membership && <span style={badge(C.green, C.greenLight, { fontSize: 11 })}><Star size={10} />Graduated</span>}
                <button onClick={() => toggleTrainingCompleted(r)} disabled={togglingId === r.id}
                  style={{ ...badge(r.training_completed ? C.green : C.gold, r.training_completed ? C.greenLight : C.goldLight, { fontSize: 11 }), border: "none", cursor: "pointer" }}>
                  {r.training_completed ? <CheckCircle size={10} /> : <Clock size={10} />}
                  {togglingId === r.id ? "Saving…" : r.training_completed ? "Training Completed" : "Pending Training"}
                </button>
              </div>
            </div>
          ))}
          {!loading && filtered.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <Search size={28} style={{ marginBottom: 8, opacity: .4 }} />
              <div style={{ fontWeight: 600, fontFamily: F.head }}>No records found</div>
            </div>
          )}
        </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TrainingModule — the Training Team's home page. Toggle between "VIPs"
// (Potential Envoys) and "Converts" (New Converts registry, reused as-is).
// ─────────────────────────────────────────────────────────────────────────────

function TrainingModule() {
  const [tab, setTab] = useState("VIPs");
  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Training Module" subtitle="Everyone due for Envoys Training — VIPs (Potential Envoys) and New Converts" />
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "inline-flex", borderRadius: 10, border: `1.5px solid ${C.border}`, overflow: "hidden" }}>
          {["VIPs", "Converts"].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{
                padding: "8px 18px", fontSize: 13, fontWeight: 700, fontFamily: F.head, cursor: "pointer",
                border: "none", background: tab === t ? C.gold : C.surface,
                color: tab === t ? "#fff" : C.textSecondary,
              }}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {tab === "VIPs" ? <PotentialEnvoysTrainingList /> : <NewConvertsRegistry />}
    </div>
  );
}

function LogNewConvertCheckin({ person, callerName, onBack }) {
  const nxt = ncNextCheckin(person.fbRows);
  const [form, setForm] = useState({ call_status: "", notes: "", follow_up_date: "", flagged_for_pastoral: false, flag_reason: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e && e.target !== undefined ? e.target.value : e }));

  const submit = async () => {
    if (!form.call_status) { setErr("Status is required."); return; }
    if (form.flagged_for_pastoral && !form.flag_reason.trim()) { setErr("Describe the reason for flagging."); return; }
    setLoading(true); setErr("");
    try {
      await sb("new_converts_checkins", {
        method: "POST",
        body: JSON.stringify({
          new_convert_id: person.id, checkin_number: nxt, call_status: form.call_status,
          notes: form.notes || null, follow_up_date: form.follow_up_date || null, caller_name: callerName,
          flagged_for_pastoral: !!form.flagged_for_pastoral, flag_reason: form.flagged_for_pastoral ? form.flag_reason : null,
        }),
      });
      toast.success(`Week ${nxt} logged.`);
      setDone(true);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (done) return (
    <div style={{ ...card, textAlign: "center", padding: "3rem" }} className="page-enter">
      <CheckCircle size={48} color={C.green} style={{ marginBottom: 12 }} />
      <h3 style={{ color: C.green, fontFamily: F.head, margin: "0 0 8px" }}>Week {nxt} logged for {person.full_name}</h3>
      <button style={{ ...btn("outline"), marginTop: 12 }} onClick={onBack}><ArrowLeft size={14} />Back</button>
    </div>
  );

  return (
    <div style={card} className="page-enter">
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <button style={btn("ghost", { padding: "7px 10px" })} onClick={onBack}><ArrowLeft size={14} /></button>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontFamily: F.head, fontWeight: 800 }}>Week {nxt} Check-In — {person.full_name}</h2>
          <p style={{ margin: "3px 0 0", fontSize: 13, color: C.textMuted }}><PhoneLink phone={person.phone} withWhatsApp size={13} bold /></p>
        </div>
      </div>
      <Alert type="error" msg={err} onClose={() => setErr("")} />
      <FieldInput label="Status" id="nccs" type="select" required value={form.call_status} onChange={set("call_status")} options={CALL_STATUS_OPTIONS} />
      {form.call_status && form.call_status !== "Reached" && (
        <FieldInput label="Follow-Up Date" id="ncfd" type="date" value={form.follow_up_date} onChange={set("follow_up_date")} />
      )}
      <FieldInput label="Notes" id="ncnt" type="textarea" value={form.notes} onChange={set("notes")}
        placeholder="How is their walk with Christ progressing? Any questions, struggles, or victories shared…" />
      <div style={{ background: C.flagLight, border: "1px solid #FECACA", borderRadius: 10, padding: 16, marginBottom: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: C.flag, marginBottom: 10 }}><Flag size={13} style={{ verticalAlign: "middle", marginRight: 6 }} />Flag for Pastoral Team</div>
        <FieldInput label="Flag this person for pastoral attention" id="ncfl" type="toggle" value={form.flagged_for_pastoral} onChange={set("flagged_for_pastoral")} />
        {form.flagged_for_pastoral && <FieldInput label="Reason" id="ncfr" type="textarea" required value={form.flag_reason} onChange={set("flag_reason")} />}
      </div>
      <button style={{ ...btn("soul"), width: "100%", padding: 13, fontSize: 15 }} onClick={submit} disabled={loading}>
        {loading ? "Saving…" : `Save Week ${nxt}`}
      </button>
    </div>
  );
}

function NewConvertsRetentionReport() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const { data, loading, err } = useNewConvertData(dateFrom, dateTo);

  const total       = data.length;
  const completed   = data.filter(r => ncComplete(r.fbRows) && r.envoys_training_completed).length;
  const trainingDone = data.filter(r => r.envoys_training_completed).length;
  const retentionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const byType = { "New Salvation": 0, "Rededication": 0 };
  data.forEach(r => { if (byType[r.conversion_type] !== undefined) byType[r.conversion_type]++; });
  const typeDonut = Object.entries(byType).map(([k, v]) => ({ name: k, value: v, color: k === "New Salvation" ? C.soul : C.gold }));

  const monthDropoff = [1, 2, 3].map(m => ({
    name: `Week ${m}`,
    value: data.filter(r => ncCheckinsLogged(r.fbRows).has(m)).length,
    color: C.soul,
  }));

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="New Converts Retention" subtitle="3-week discipleship + training completion analytics"
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ ...inputBase, width: 140 }} />
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ ...inputBase, width: 140 }} />
          </div>
        } />

      {loading ? <SkeletonReport /> : (
        <>
          <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
            <StatCard label="Total New Converts"  value={total}         icon={Heart}      accent={C.soul}  />
            <StatCard label="Retention Rate"       value={`${retentionPct}%`} icon={TrendingUp} accent={C.goldDark}
              sub={`${completed} of ${total} completed both requirements`} />
            <StatCard label="Training Completed"   value={trainingDone} icon={Star}       accent={C.green} />
            <StatCard label="Fully Discipled"      value={completed}    icon={CheckCircle} accent={C.green} />
          </div>
          <Alert type="error" msg={err} onClose={() => {}} />
          <div className="greport" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={card}>
              <SH title="New Salvation vs Rededication" icon={Heart} />
              <PasDonut data={typeDonut} centerValue={total} centerLabel="New Converts" />
            </div>
            <div style={card}>
              <SH title="Check-In Reach by Month" icon={Activity} />
              <PasOutcomeBars data={monthDropoff} />
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 8 }}>
                A drop from Week 1 to Week 3 shows where people are disengaging from follow-up.
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function ConnectCentreProspects({ currentUser }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [search, setSearch] = useState("");
  const [fCentre, setFCentre] = useState("");
  const [filter, setFilter] = useState("all"); // all | confirmed | unconfirmed
  const [selected, setSelected] = useState(new Set());
  const [savingId, setSavingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      setRows((await sb("connect_centre_prospects?order=created_at.desc&limit=2000")) || []);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const toggleConfirmed = async (row) => {
    setSavingId(row.id);
    try {
      const next = !row.confirmed;
      await sb(`connect_centre_prospects?id=eq.${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          confirmed: next,
          confirmed_by: next ? (currentUser || null) : null,
          confirmed_at: next ? new Date().toISOString() : null,
        }),
      });
      toast.success(next ? `${row.full_name} marked as confirmed.` : `${row.full_name} unmarked.`);
      load();
    } catch (e) { toast.error(e.message); }
    setSavingId(null);
  };

  const filtered = rows.filter(r => {
    if (fCentre && r.connect_center !== fCentre) return false;
    if (filter === "confirmed" && !r.confirmed) return false;
    if (filter === "unconfirmed" && r.confirmed) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!r.full_name?.toLowerCase().includes(q) && !r.phone?.includes(search)) return false;
    }
    return true;
  });

  const allFilteredIds = filtered.map(r => r.id);
  const allSelected  = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const someSelected = allFilteredIds.some(id => selected.has(id));
  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected(prev => {
    const n = new Set(prev);
    allFilteredIds.forEach(id => allSelected ? n.delete(id) : n.add(id));
    return n;
  });

  const totalCount = rows.length;
  const confirmedCount = rows.filter(r => r.confirmed).length;
  const unconfirmedCount = totalCount - confirmedCount;

  const downloadCSV = () => {
    const toExport = filtered.filter(r => selected.has(r.id));
    if (!toExport.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Full Name","Phone","Gender","DOB","Marital Status","Life Stage","Connect Centre","Natural Groups","Confirmed","Confirmed By","Confirmed At","Submitted At"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => [
        escape(r.full_name), escape(r.phone), escape(r.gender), escape(r.dob),
        escape(r.marital_status), escape(r.life_stage), escape(r.connect_center),
        escape(Array.isArray(r.natural_groups) ? r.natural_groups.join("; ") : (r.natural_groups || "")),
        escape(r.confirmed ? "Yes" : "No"), escape(r.confirmed_by),
        escape(r.confirmed_at ? r.confirmed_at.slice(0, 10) : ""),
        escape(r.created_at ? r.created_at.slice(0, 10) : ""),
      ].join(",")),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const centreLabel = fCentre ? `_${fCentre.replace(/[^a-z0-9]/gi, "_")}` : "_all_centres";
    a.href = url; a.download = `prospective_connect_members${centreLabel}_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const selectedCount = filtered.filter(r => selected.has(r.id)).length;

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="Prospective Connect Members"
        subtitle="VIPs recommended to a Connect Centre — confirm once they're added to the centre's WhatsApp group"
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button style={btn("ghost", { padding: "8px 10px" })} onClick={load}><RefreshCw size={14} /></button>
            <button
              style={{
                ...btn("primary"),
                background: selectedCount > 0 ? C.soul : C.border,
                color: "#fff", cursor: selectedCount > 0 ? "pointer" : "not-allowed", border: "none",
              }}
              onClick={downloadCSV} disabled={selectedCount === 0}>
              <Download size={14} />Download{selectedCount > 0 ? ` (${selectedCount})` : ""}
            </button>
          </div>
        } />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
        <StatCard label="Total Prospects"       value={totalCount}       icon={Users}       accent={C.soul} />
        <StatCard label="Confirmed"             value={confirmedCount}   icon={CheckCircle} accent={C.green} />
        <StatCard label="Awaiting Confirmation" value={unconfirmedCount} icon={AlertCircle} accent={C.gold} />
      </div>

      <div style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.soulLight, borderRadius: 10, border: `1px solid ${alpha(C.soul, 13.3)}`,
      }}>
        <select value={fCentre} onChange={e => setFCentre(e.target.value)} style={{ ...inputBase, width: 200, cursor: "pointer" }}>
          <option value="">All Connect Centres</option>
          {CONNECT_CENTERS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        {["all", "unconfirmed", "confirmed"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
              background: filter === f ? C.soul : C.bg, color: filter === f ? "#fff" : C.textSecondary,
              border: `1.5px solid ${filter === f ? C.soul : C.border}`,
            }}>
            {f === "all" ? "All" : f === "unconfirmed" ? "Awaiting" : "Confirmed"}
          </button>
        ))}
        <div style={{ marginLeft: "auto", position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 200, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      {loading ? <SkeletonList rows={6} /> : filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <Users size={32} style={{ marginBottom: 10, opacity: .4 }} />
          <div style={{ fontWeight: 700, fontFamily: F.head }}>
            {rows.length === 0 ? "No Connect Centre recommendations yet." : "No prospects match your filters."}
          </div>
        </div>
      ) : (
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          <div className="mc-scroll" style={{ overflow: "auto", maxHeight: 600, padding: "0 16px" }}>
            <div style={{
              display: "grid", gridTemplateColumns: "40px minmax(160px,1.2fr) 140px 80px 90px 130px 170px 1fr 160px",
              gap: 10, alignItems: "center", padding: "10px 16px", background: C.bg,
              borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 3, minWidth: 1250,
            }}>
              <div onClick={toggleAll} title={allSelected ? "Deselect all" : "Select all"} style={{
                width: 18, height: 18, borderRadius: 4, cursor: "pointer",
                border: `2px solid ${someSelected ? C.soul : C.border}`,
                background: allSelected ? C.soul : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {allSelected && <CheckCircle size={11} color="#fff" strokeWidth={3} />}
                {!allSelected && someSelected && <div style={{ width: 8, height: 2, background: "#fff", borderRadius: 1 }} />}
              </div>
              {["Full Name", "Phone", "Gender", "DOB", "Life Stage", "Connect Centre", "Natural Groups", "Confirmed"].map(h => (
                <div key={h} style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".07em", fontFamily: F.head }}>{h}</div>
              ))}
            </div>
            {filtered.map((r, i) => {
              const isChecked = selected.has(r.id);
              const groups = Array.isArray(r.natural_groups) ? r.natural_groups : (r.natural_groups ? [r.natural_groups] : []);
              return (
                <div key={r.id} style={{
                  display: "grid", gridTemplateColumns: "40px minmax(160px,1.2fr) 140px 80px 90px 130px 170px 1fr 160px",
                  gap: 10, alignItems: "center", padding: "10px 16px", minWidth: 1250,
                  background: isChecked ? `${alpha(C.soul, 3.1)}` : C.surface,
                  borderBottom: i < filtered.length - 1 ? `1px solid ${C.border}` : "none",
                }}>
                  <div onClick={() => toggleRow(r.id)} style={{
                    width: 18, height: 18, borderRadius: 4, cursor: "pointer",
                    border: `2px solid ${isChecked ? C.soul : C.border}`,
                    background: isChecked ? C.soul : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>{isChecked && <CheckCircle size={11} color="#fff" strokeWidth={3} />}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    <Avatar name={r.full_name} size={28} />
                    <div style={{ fontWeight: 600, fontSize: 13, fontFamily: F.head, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.full_name}</div>
                  </div>
                  <div style={{ fontSize: 12 }}><PhoneLink phone={r.phone} withWhatsApp /></div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.gender || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.dob || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.life_stage || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{r.connect_center || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{groups.length ? groups.join(", ") : "—"}</div>
                  <div>
                    {r.confirmed ? (
                      <button style={{ ...badge(C.green, C.greenLight, { fontSize: 11 }), border: "none", cursor: "pointer" }}
                        onClick={() => toggleConfirmed(r)} disabled={savingId === r.id}>
                        <CheckCircle size={11} />Confirmed
                      </button>
                    ) : (
                      <button style={btn("soul", { padding: "5px 10px", fontSize: 11 })}
                        onClick={() => toggleConfirmed(r)} disabled={savingId === r.id}>
                        {savingId === r.id ? "Saving…" : "Mark Confirmed"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted }}>
          Showing <strong>{filtered.length}</strong> of <strong>{rows.length}</strong> prospect{rows.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// VIP Journey Dashboard — aggregates the full pipeline: First-Timer →
// contacted within 48hrs → VIP Overview decision → Connect Centre
// confirmation → Potential Envoys 3-week track → graduation. Reuses
// PasDonut / PasOutcomeBars / PasEmpty already built for Pastoral Report.
// ─────────────────────────────────────────────────────────────────────────────

function useVipJourneyStats(dateFrom, dateTo) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        let ftQ = "first_timers?select=id,service_date";
        if (dateFrom) ftQ += `&service_date=gte.${dateFrom}`;
        if (dateTo)   ftQ += `&service_date=lte.${dateTo}`;

        const [ftRows, fbRows, ovRows, peRows, ccpRows] = await Promise.all([
          sb(ftQ).catch(() => []),
          sb("call_feedback?select=first_timer_id,created_at,church_attendance").catch(() => []),
          sb("pipeline_overviews?select=first_timer_id,move_to_membership").catch(() => []),
          sb("potential_envoys?select=original_first_timer_id,training_completed,promoted_to_membership").catch(() => []),
          sb("connect_centre_prospects?select=original_first_timer_id,confirmed").catch(() => []),
        ]);

        const ftIds = new Set((ftRows || []).map(f => f.id));
        const ftMap = {}; (ftRows || []).forEach(f => { ftMap[f.id] = f; });

        // Stage: contacted within 48 hours of service_date
        const earliestCallByFt = {};
        (fbRows || []).forEach(f => {
          if (!ftIds.has(f.first_timer_id) || !f.created_at) return;
          if (!earliestCallByFt[f.first_timer_id] || f.created_at < earliestCallByFt[f.first_timer_id]) {
            earliestCallByFt[f.first_timer_id] = f.created_at;
          }
        });
        let contactedWithin48 = 0;
        Object.entries(earliestCallByFt).forEach(([ftId, callTime]) => {
          const ft = ftMap[ftId];
          if (!ft || !ft.service_date) return;
          const hoursDiff = (new Date(callTime) - new Date(ft.service_date)) / 36e5;
          if (hoursDiff <= 48) contactedWithin48++;
        });
        const anyCalled = Object.keys(earliestCallByFt).length;

        // Stage: returned within the follow-up window (any "Present" church_attendance)
        const returnedSet = new Set();
        (fbRows || []).forEach(f => {
          if (ftIds.has(f.first_timer_id) && f.church_attendance === "Present") returnedSet.add(f.first_timer_id);
        });

        // Stage: VIP Overview decision
        const ovInCohort = (ovRows || []).filter(o => ftIds.has(o.first_timer_id));
        const recommended = ovInCohort.filter(o => o.move_to_membership).length;
        const declined = ovInCohort.length - recommended;

        // Stage: Connect Centre confirmation
        const ccpInCohort = (ccpRows || []).filter(c => ftIds.has(c.original_first_timer_id));
        const connectTotal = ccpInCohort.length;
        const connectConfirmed = ccpInCohort.filter(c => c.confirmed).length;

        // Stage: Potential Envoys 3-week track + training + graduation
        const peInCohort = (peRows || []).filter(p => ftIds.has(p.original_first_timer_id));
        const trainingDone = peInCohort.filter(p => p.training_completed).length;
        const graduated = peInCohort.filter(p => p.promoted_to_membership).length;

        const totalRegistered = (ftRows || []).length;

        if (!cancelled) {
          setStats({
            totalRegistered,
            anyCalled,
            contactedWithin48,
            contactedWithin48Pct: totalRegistered > 0 ? Math.round((contactedWithin48 / totalRegistered) * 100) : 0,
            returnedCount: returnedSet.size,
            returnedPct: totalRegistered > 0 ? Math.round((returnedSet.size / totalRegistered) * 100) : 0,
            overviewsSubmitted: ovInCohort.length,
            recommended, declined,
            connectTotal, connectConfirmed,
            connectConfirmedPct: connectTotal > 0 ? Math.round((connectConfirmed / connectTotal) * 100) : 0,
            peTotal: peInCohort.length,
            trainingDone,
            graduated,
            graduatedPct: recommended > 0 ? Math.round((graduated / recommended) * 100) : 0,
            overallConversionPct: totalRegistered > 0 ? Math.round((graduated / totalRegistered) * 100) : 0,
          });
        }
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [dateFrom, dateTo]);

  return { stats, loading, err };
}

function generateVipJourneySummary(stats) {
  if (!stats || stats.totalRegistered === 0) {
    return "No First-Timers registered in this period.";
  }
  const sentences = [];
  sentences.push(
    `This period, ${stats.totalRegistered} First-Timer${stats.totalRegistered !== 1 ? "s" : ""} registered, with ${stats.contactedWithin48} (${stats.contactedWithin48Pct}%) contacted within the first 48 hours.`
  );
  if (stats.contactedWithin48Pct >= 70) {
    sentences.push(`A ${stats.contactedWithin48Pct}% same-window contact rate reflects strong responsiveness from the Experience Team.`);
  } else if (stats.totalRegistered > 0 && stats.contactedWithin48Pct < 40) {
    sentences.push(`A ${stats.contactedWithin48Pct}% contact-within-48-hours rate may be worth a closer look — first impressions matter most in this early window.`);
  }
  if (stats.overviewsSubmitted > 0) {
    sentences.push(`${stats.overviewsSubmitted} VIP Retention Overview${stats.overviewsSubmitted !== 1 ? "s were" : " was"} submitted, recommending ${stats.recommended} for membership.`);
  }
  if (stats.connectTotal > 0) {
    sentences.push(`Of those recommended to a Connect Centre, ${stats.connectConfirmed} of ${stats.connectTotal} (${stats.connectConfirmedPct}%) have been confirmed as added to their centre's WhatsApp group.`);
  }
  if (stats.recommended > 0) {
    sentences.push(`${stats.graduated} of ${stats.recommended} Potential Envoys (${stats.graduatedPct}%) have completed the full journey and graduated to Membership.`);
  }
  return sentences.join(" ");
}

function VipJourneyDashboard() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const { stats, loading, err } = useVipJourneyStats(dateFrom, dateTo);

  const dateFilterAction = (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ ...inputBase, width: 140 }} />
      <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ ...inputBase, width: 140 }} />
    </div>
  );

  if (loading || !stats) {
    return (
      <div className="page-enter">
        <PageHeader title="VIP Journey Dashboard" subtitle="The full 8-week journey, from first contact to Membership" action={dateFilterAction} />
        <SkeletonReport />
      </div>
    );
  }

  const funnelBars = [
    { name: "Registered",          value: stats.totalRegistered,     color: C.blue },
    { name: "Contacted (48h)",     value: stats.contactedWithin48,   color: C.soul },
    { name: "Overview Submitted",  value: stats.overviewsSubmitted,  color: C.green },
    { name: "Recommended",         value: stats.recommended,         color: C.goldDark },
    { name: "Connect Confirmed",   value: stats.connectConfirmed,    color: C.research },
    { name: "Graduated",           value: stats.graduated,           color: C.flag },
  ];

  const decisionDonut = [
    { name: "Recommended",     value: stats.recommended, color: C.green },
    { name: "Not Recommended", value: stats.declined,    color: C.amber },
  ].filter(d => d.value > 0);

  const summaryText = generateVipJourneySummary(stats);

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="VIP Journey Dashboard" subtitle="The full 8-week journey, from first contact to Membership" action={dateFilterAction} />
      <Alert type="error" msg={err} onClose={() => {}} />

      <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13, color: C.textMuted, fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em" }}>
        Handover Metrics
      </div>
      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Contacted Within 48h"  value={`${stats.contactedWithin48Pct}%`} icon={Phone}      accent={C.soul}
          sub={`${stats.contactedWithin48} of ${stats.totalRegistered}`} />
        <StatCard label="Returned & Attended Service"   value={`${stats.returnedPct}%`}          icon={CheckCircle} accent={C.green}
          sub={`${stats.returnedCount} of ${stats.totalRegistered}`} />
        <StatCard label="Connected to Cells"    value={`${stats.connectConfirmedPct}%`}  icon={MapPin}     accent={C.research}
          sub={`${stats.connectConfirmed} of ${stats.connectTotal} recommended`} />
        <StatCard label="Active After 8 Weeks"  value={`${stats.overallConversionPct}%`} icon={Star}       accent={C.goldDark}
          sub={`${stats.graduated} graduated to Membership`} />
      </div>

      <div style={{ marginBottom: 8, fontWeight: 700, fontSize: 13, color: C.textMuted, fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em" }}>
        Journey Funnel
      </div>
      <div className="greport" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div style={{ ...card, gridColumn: "1 / -1" }}>
          <SH title="First-Timer → Membership, Stage by Stage" icon={TrendingUp} />
          {stats.totalRegistered === 0 ? <PasEmpty label="No First-Timers registered in this range" /> : <PasOutcomeBars data={funnelBars} height={260} />}
        </div>

        <div style={card}>
          <SH title="VIP Decision Split" icon={UserCheck} />
          {decisionDonut.length === 0
            ? <PasEmpty label="No overviews submitted in this range" />
            : <PasDonut data={decisionDonut} centerValue={stats.overviewsSubmitted} centerLabel="Overviews Submitted" />}
        </div>

        <div style={card}>
          <SH title="Potential Envoys Progress" icon={Star} />
          {stats.peTotal === 0 ? <PasEmpty label="No Potential Envoys in this range" /> : (
            <>
              <PasBarRow label="Training Completed" value={stats.trainingDone} max={stats.peTotal} color={C.gold} sub={`${stats.trainingDone} of ${stats.peTotal}`} />
              <PasBarRow label="Graduated to Membership" value={stats.graduated} max={stats.peTotal} color={C.green} sub={`${stats.graduated} of ${stats.peTotal}`} />
            </>
          )}
        </div>
      </div>

      <div style={{ ...card, background: C.goldLight, border: `1px solid ${alpha(C.gold, 18.8)}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <FileText size={15} color={C.goldDark} />
          <span style={{ fontSize: 13, fontWeight: 700, fontFamily: F.head, color: C.goldDark }}>Period Summary</span>
        </div>
        <div style={{ fontSize: 14, color: C.textPrimary, lineHeight: 1.75, background: "#fff", borderRadius: 8, padding: "14px 16px", border: `1px solid ${alpha(C.gold, 12.5)}` }}>
          {summaryText}
        </div>
      </div>

      <div style={{ marginTop: 16, fontSize: 12, color: C.textMuted, lineHeight: 1.6 }}>
        For call-level detail, see <strong>Pastoral Report</strong> or the <strong>Experience Dashboard</strong>. For Connect Centre specifics, see <strong>Prospective Connect Members</strong>.
      </div>
    </div>
  );
}

function usePotentialEnvoyData() {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr]         = useState("");
  const [tick, setTick]       = useState(0);
  const reload = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        const peRows = await sb("potential_envoys?order=created_at.desc&limit=500");
        if (!cancelled) setData(peRows || []);
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [tick]);

  return { data, loading, err, reload };
}

function CompletedPipelines({ onBack }) {
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [err, setErr]           = useState("");
  const [search, setSearch]     = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const [selected, setSelected] = useState(new Set());

  useEffect(() => {
    (async () => {
      setLoading(true); setErr("");
      try {
        // ── v5.5: fetch gender alongside the join ──
        const data = await sb(
          "pipeline_overviews?select=*,first_timers(full_name,phone,service_date,gender)&order=submitted_at.desc&limit=500"
        );
        setRows(data || []);
      } catch (e) { setErr(e.message); }
      setLoading(false);
    })();
  }, []);

  const filtered = rows.filter(r => {
    const ft = r.first_timers || {};
    if (search) {
      const q = search.toLowerCase();
      if (
        !ft.full_name?.toLowerCase().includes(q) &&
        !r.submitted_by?.toLowerCase().includes(q)
      ) return false;
    }
    const submittedDate = r.submitted_at ? r.submitted_at.slice(0, 10) : "";
    if (dateFrom && submittedDate < dateFrom) return false;
    if (dateTo   && submittedDate > dateTo)   return false;
    return true;
  });

  const { visibleCount, onScroll } = usePagedScroll(`${search}|${dateFrom}|${dateTo}`, filtered.length, 10);
  const pageRows = filtered.slice(0, visibleCount);

  const allFilteredIds = filtered.map(r => r.id);
  const allSelected    = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const someSelected   = allFilteredIds.some(id => selected.has(id));

  const toggleRow = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const toggleAll = () => {
    if (allSelected) {
      setSelected(prev => { const n = new Set(prev); allFilteredIds.forEach(id => n.delete(id)); return n; });
    } else {
      setSelected(prev => { const n = new Set(prev); allFilteredIds.forEach(id => n.add(id)); return n; });
    }
  };

  const clearDates = () => { setDateFrom(""); setDateTo(""); };

  const downloadCSV = () => {
    const toExport = filtered.filter(r => selected.has(r.id));
    if (toExport.length === 0) return;

    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };

    // ── v5.5: Gender column added to CSV ──
    const header = ["VIP Name", "Gender", "Phone", "Service Date", "Move to Membership", "Natural Groups", "Connect Center", "Submitted By", "Submitted At"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => {
        const ft = r.first_timers || {};
        return [
          escape(ft.full_name),
          escape(ft.gender || ""),
          escape(ft.phone),
          escape(ft.service_date),
          escape(r.move_to_membership ? "Yes" : "No"),
          escape(Array.isArray(r.natural_groups) ? r.natural_groups.join("; ") : (r.natural_groups || "")),
          escape(r.connect_center),
          escape(r.submitted_by),
          escape(r.submitted_at ? r.submitted_at.slice(0, 10) : ""),
        ].join(",");
      }),
    ];

    const blob  = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url   = URL.createObjectURL(blob);
    const a     = document.createElement("a");
    const dateLabel = dateFrom || dateTo
      ? `_${dateFrom || "start"}_to_${dateTo || "end"}`
      : `_${new Date().toISOString().slice(0, 10)}`;
    a.href     = url;
    a.download = `envoys_completed_pipelines${dateLabel}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedCount = filtered.filter(r => selected.has(r.id)).length;

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="Completed Pipelines"
        subtitle="Overview submissions after each 3-week follow-up cycle"
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <button style={btn("ghost")} onClick={onBack}><ArrowLeft size={14} />Back</button>
            <button
              style={{
                ...btn("primary"),
                background: selectedCount > 0 ? C.blue : C.border,
                color: selectedCount > 0 ? "#fff" : C.textMuted,
                cursor: selectedCount > 0 ? "pointer" : "not-allowed",
                border: "none",
              }}
              onClick={downloadCSV}
              disabled={selectedCount === 0}>
              <Download size={14} />
              Download{selectedCount > 0 ? ` (${selectedCount})` : ""}
            </button>
          </div>
        }
      />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total Overviews"  value={rows.length}     icon={FileText} accent={C.blue}                                      />
        <StatCard label="Matching Filter"  value={filtered.length} icon={Filter}   accent={C.green}                                     />
        <StatCard label="Selected"         value={selectedCount}   icon={Download} accent={selectedCount > 0 ? C.blue : C.textMuted}
          />
      </div>

      {/* Date filter bar */}
      <div className="mobile-compact-filter pipeline-filter" style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.blueLight, borderRadius: 10, border: `1px solid ${alpha(C.blue, 13.3)}`,
      }}>
        <Calendar size={14} color={C.blue} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginRight: 4, whiteSpace: "nowrap" }}>
          Filter by submission date:
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>From</span>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>To</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          {(dateFrom || dateTo) && (
            <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={clearDates}>
              <X size={12} />Clear
            </button>
          )}
        </div>
        <div style={{ position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            style={{ ...inputBase, width: 200, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      {selectedCount > 0 && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "10px 16px", marginBottom: 12,
          background: `${alpha(C.blue, 6.3)}`, borderRadius: 8, border: `1px solid ${alpha(C.blue, 18.8)}`,
          fontSize: 13, color: C.blue, fontWeight: 600, flexWrap: "wrap", gap: 10,
        }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <CheckCircle size={14} />{selectedCount} record{selectedCount !== 1 ? "s" : ""} selected
          </span>
          <button style={{ ...btn("primary", { padding: "6px 14px", fontSize: 12 }), background: C.blue }}
            onClick={downloadCSV}>
            <Download size={13} />Download CSV
          </button>
        </div>
      )}

      {loading ? (
        <SkeletonList rows={6} />
      ) : filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <FileText size={32} style={{ marginBottom: 10, opacity: .4 }} />
          <div style={{ fontWeight: 700, fontFamily: F.head }}>
            {rows.length === 0 ? "No pipeline overviews submitted yet." : "No results match your filters."}
          </div>
        </div>
      ) : (
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          <div className="mc-scroll mobile-data-table completed-pipelines-table" onScroll={onScroll} style={{ overflowX: "auto", overflowY: "auto", maxHeight: 640 }}>
          {/* Table header */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "40px 1fr 130px 120px 1fr 1fr",
            padding: "10px 16px", background: C.bg,
            borderBottom: `1px solid ${C.border}`, gap: 10, alignItems: "center",
            minWidth: 760, position: "sticky", top: 0, zIndex: 2,
          }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div onClick={toggleAll} title={allSelected ? "Deselect all" : "Select all"}
                style={{
                  width: 18, height: 18, borderRadius: 4, cursor: "pointer",
                  border: `2px solid ${someSelected ? C.blue : C.border}`,
                  background: allSelected ? C.blue : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all .15s",
                }}>
                {allSelected && <CheckCircle size={11} color="#fff" strokeWidth={3} />}
                {!allSelected && someSelected && (
                  <div style={{ width: 8, height: 2, background: C.blue, borderRadius: 1 }} />
                )}
              </div>
            </div>
            {["VIP Name", "Membership", "Connect Center", "Natural Groups", "Submitted By"].map(h => (
              <div key={h} style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".07em", fontFamily: F.head }}>
                {h}
              </div>
            ))}
          </div>

          {/* Table rows */}
          {pageRows.map((r, i) => {
            const ft        = r.first_timers || {};
            const isChecked = selected.has(r.id);
            const groups    = Array.isArray(r.natural_groups)
              ? r.natural_groups
              : (r.natural_groups ? [r.natural_groups] : []);
            // ── v5.5: gender tag in table name cell ──
            const ftDisplayName = `${ft.full_name}${genderTag(ft)}`;

            return (
              <div key={r.id} onClick={() => toggleRow(r.id)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "40px 1fr 130px 120px 1fr 1fr",
                  minWidth: 760,
                  padding: "12px 16px", gap: 10,
                  alignItems: "flex-start",
                  borderBottom: i < pageRows.length - 1 ? `1px solid ${C.border}` : "none",
                  background: isChecked ? `${alpha(C.blue, 3.1)}` : C.surface,
                  cursor: "pointer", transition: "background .12s",
                }}
                onMouseOver={e => { if (!isChecked) e.currentTarget.style.background = C.greenXLight; }}
                onMouseOut={e => { e.currentTarget.style.background = isChecked ? `${alpha(C.blue, 3.1)}` : C.surface; }}>

                <div style={{ display: "flex", justifyContent: "center", paddingTop: 2 }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 4,
                    border: `2px solid ${isChecked ? C.blue : C.border}`,
                    background: isChecked ? C.blue : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all .15s",
                  }}>
                    {isChecked && <CheckCircle size={11} color="#fff" strokeWidth={3} />}
                  </div>
                </div>

                {/* Name — with gender tag */}
                <div>
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%", background: C.blueLight,
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 800, color: C.blue, fontSize: 12, fontFamily: F.head,
                    marginBottom: 4, border: `1.5px solid ${alpha(C.blue, 18.8)}`,
                  }}>
                    {ft.full_name?.charAt(0) || "?"}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13, fontFamily: F.head, color: C.textPrimary }}>
                    {ftDisplayName}
                  </div>
                  <div style={{ fontSize: 11, color: C.textMuted }}>{ft.phone} · {ft.service_date}</div>
                </div>

                {/* Membership */}
                <div style={{ paddingTop: 6 }}>
                  <span style={badge(
                    r.move_to_membership ? C.green : C.danger,
                    r.move_to_membership ? C.greenLight : C.dangerLight,
                    { fontSize: 11 }
                  )}>
                    {r.move_to_membership ? "✓ Yes" : "✗ No"}
                  </span>
                </div>

                {/* Connect Center */}
                <div style={{ fontSize: 12, color: C.textSecondary, paddingTop: 6 }}>
                  {r.connect_center || <span style={{ color: C.textMuted }}>—</span>}
                </div>

                {/* Natural Groups */}
                <div style={{ paddingTop: 6 }}>
                  {groups.length > 0
                    ? groups.map(g => (
                        <span key={g} style={{
                          ...badge(C.green, C.greenLight, { fontSize: 10, marginRight: 4, marginBottom: 4 }),
                          display: "inline-flex",
                        }}>{g}</span>
                      ))
                    : <span style={{ fontSize: 12, color: C.textMuted }}>—</span>
                  }
                </div>

                {/* Submitted by + date */}
                <div style={{ fontSize: 12, color: C.textSecondary, paddingTop: 6 }}>
                  {r.submitted_by || "—"}
                  {r.submitted_at && (
                    <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2, display: "flex", alignItems: "center", gap: 3 }}>
                      <Calendar size={10} />{r.submitted_at.slice(0, 10)}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div style={{
          marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right",
          display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8,
        }}>
          <span>
            Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> overview{filtered.length !== 1 ? "s" : ""} matching your filters (of {rows.length} total)
          </span>
          {selectedCount === 0 && filtered.length > 0 && (
            <span style={{ color: C.blue, fontWeight: 600 }}>
            </span>
          )}
        </div>
      )}
    </div>
  );
}


// ║  END MODULE: EXPERIENCE TEAM — CALL MANAGEMENT  (v5.5)                    ║




// ║  MODULE: PASTORAL TEAM — FEEDBACK VIEWS & REPORT  (v6.1)                  ║
// ║  Includes: AllFeedback, FlaggedRecords, Report                            ║
// ║                                                                             ║
// ║  CHANGES FROM v6.0:                                                        ║
// ║   1. "Retention Snapshot" renamed to "VIPs Membership Decision" and is     ║
// ║      now sourced from pipeline_overviews (the 3-week-follow-up Membership  ║
// ║      Recommendation), NOT from first_timers.membership_decision.           ║
// ║   2. "Conversion Rate" stat card now = Yes-recommendations ÷ total         ║
// ║      pipeline_overviews submitted (within the active date filter),        ║
// ║      instead of first_timers.membership_decision === "Member".            ║
// ║   3. New "New Golden Envoys" widget — a compact, scrollable mini-table     ║
// ║      of the most recent people whose VIP Retention Overview recommended   ║
// ║      "Yes — Move to Membership". A small download icon sits directly in   ║
// ║      front of the widget title and exports the full filtered list (not    ║
// ║      just the 5 visible rows) as CSV — handy for monthly membership       ║
// ║      reporting using the existing date filter.                            ║
// ║   4. Report's date filter (dateFrom/dateTo) now also drives the           ║
// ║      pipeline_overviews query (filtered on submitted_at) in addition to   ║
// ║      the first_timers query (filtered on service_date), so both halves    ║
// ║      of the dashboard respect the same date range control.                ║
// ║                                                                             ║
// ║  REQUIRES: `recharts` (see INTEGRATION_GUIDE.md). All other helpers        ║
// ║  (C, F, SHADOW, card, btn, badge, dot, inputBase, Alert, PageHeader,       ║
// ║  StatCard, SH, FieldInput, AREAS, parseAreas, normaliseStatus,             ║
// ║  statusMeta, sb, CredsBanner) are assumed already in scope from earlier    ║
// ║  modules in the same file.                                                 ║


// ─────────────────────────────────────────────────────────────────────────────
// PasEmpty — small reusable "no data" placeholder for chart cards
// ─────────────────────────────────────────────────────────────────────────────

function PasEmpty({ label = "No data yet" }) {
  return (
    <div style={{
      height: 200, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", color: C.textMuted, gap: 6,
    }}>
      <BarChart2 size={22} style={{ opacity: .35 }} />
      <span style={{ fontSize: 12 }}>{label}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PasDonut — recharts PieChart wrapped with a center label + legend chips
// data: [{ name, value, color }]
// ─────────────────────────────────────────────────────────────────────────────

function PasDonut({ data, centerLabel, centerValue, height = 230 }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <PasEmpty />;
  return (
    <div>
      <div style={{ position: "relative", height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data} dataKey="value" nameKey="name"
              cx="50%" cy="50%" innerRadius="62%" outerRadius="92%"
              paddingAngle={2} stroke="none" startAngle={90} endAngle={-270}>
              {data.map((d, i) => <Cell key={i} fill={d.color} />)}
            </Pie>
            <Tooltip
              contentStyle={{
                borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12, fontFamily: F.body,
                boxShadow: SHADOW.sm,
              }}
              formatter={(v, n) => [`${v} (${Math.round((v / total) * 100)}%)`, n]} />
          </PieChart>
        </ResponsiveContainer>
        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", pointerEvents: "none",
        }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.textPrimary, fontFamily: F.head, lineHeight: 1 }}>
            {centerValue}
          </div>
          <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3, textAlign: "center", maxWidth: 110 }}>
            {centerLabel}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", marginTop: 10 }}>
        {data.map(d => (
          <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textSecondary }}>
            <span style={{ width: 9, height: 9, borderRadius: 3, background: d.color, display: "inline-block" }} />
            {d.name} <strong style={{ color: C.textPrimary }}>{d.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PasBarRow — single horizontal progress-style bar (used for leaderboards)
// ─────────────────────────────────────────────────────────────────────────────

function PasBarRow({ label, value, sub, max, color }) {
  const pct = Math.round((value / (max || 1)) * 100);
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
        <span style={{ color: C.textSecondary, fontWeight: 600 }}>{label}</span>
        <span style={{ color: C.textMuted, fontSize: 12 }}>{sub}</span>
      </div>
      <div style={{ height: 8, background: C.bg, borderRadius: 5, overflow: "hidden" }}>
        <div style={{
          height: 8, borderRadius: 5, background: color || C.green,
          width: `${pct}%`, transition: "width .5s ease",
        }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PasTrendChart — stacked area chart of weekly call outcomes
// rows: [{ week: "Jun 02", Reached, "Call Back", Incorrect }]
// ─────────────────────────────────────────────────────────────────────────────

function PasTrendChart({ rows }) {
  if (!rows.length) return <PasEmpty label="No calls logged in this range" />;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={rows} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="pasReached" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={C.green} stopOpacity={0.55} />
            <stop offset="95%" stopColor={C.green} stopOpacity={0.04} />
          </linearGradient>
          <linearGradient id="pasCallback" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={C.amber} stopOpacity={0.5} />
            <stop offset="95%" stopColor={C.amber} stopOpacity={0.03} />
          </linearGradient>
          <linearGradient id="pasIncorrect" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={C.danger} stopOpacity={0.45} />
            <stop offset="95%" stopColor={C.danger} stopOpacity={0.03} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 5" stroke={C.border} vertical={false} />
        <XAxis dataKey="week" tick={{ fontSize: 11, fill: C.textMuted, fontFamily: F.body }}
          axisLine={{ stroke: C.border }} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: C.textMuted, fontFamily: F.body }}
          axisLine={false} tickLine={false} width={28} />
        <Tooltip contentStyle={{
          borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12, fontFamily: F.body, boxShadow: SHADOW.sm,
        }} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: F.body }} iconType="circle" iconSize={8} />
        <Area type="monotone" dataKey="Reached" stackId="1" stroke={C.green} fill="url(#pasReached)" strokeWidth={2} />
        <Area type="monotone" dataKey="Call Back" stackId="1" stroke={C.amber} fill="url(#pasCallback)" strokeWidth={2} />
        <Area type="monotone" dataKey="Incorrect Contact" stackId="1" stroke={C.danger} fill="url(#pasIncorrect)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PasOutcomeBars — vertical bar chart for call outcomes / ratings / returning
// ─────────────────────────────────────────────────────────────────────────────

function PasOutcomeBars({ data, height = 220 }) {
  if (!data.length) return <PasEmpty />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 5" stroke={C.border} vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: C.textMuted, fontFamily: F.body }}
          axisLine={{ stroke: C.border }} tickLine={false} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: C.textMuted, fontFamily: F.body }}
          axisLine={false} tickLine={false} width={28} />
        <Tooltip
          cursor={{ fill: C.bg }}
          contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12, fontFamily: F.body, boxShadow: SHADOW.sm }} />
        <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={46}>
          {data.map((d, i) => <Cell key={i} fill={d.color || C.green} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PasGoldenEnvoys — compact scrollable mini-table of new confirmed members,
// drawn from pipeline_overviews where move_to_membership = true.
// A download icon sits in front of the title and exports the full filtered
// list (every row passed in, not just the visible scroll window) as CSV.
// ─────────────────────────────────────────────────────────────────────────────

function PasGoldenEnvoys({ rows, dateFrom, dateTo }) {
  const escape = (v) => {
    if (v === null || v === undefined) return "";
    const str = String(v).replace(/"/g, '""');
    return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
  };

  const downloadCSV = () => {
    if (!rows.length) return;
    const header = ["Name", "Gender", "Phone", "Connect Center", "Natural Groups", "Submitted By", "Confirmed At"];
    const csvRows = [
      header.join(","),
      ...rows.map(r => {
        const ft = r.first_timers || {};
        const groups = Array.isArray(r.natural_groups) ? r.natural_groups.join("; ") : (r.natural_groups || "");
        return [
          escape(ft.full_name),
          escape(ft.gender || ""),
          escape(ft.phone),
          escape(r.connect_center),
          escape(groups),
          escape(r.submitted_by),
          escape(r.submitted_at ? r.submitted_at.slice(0, 10) : ""),
        ].join(",");
      }),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    const dateLabel = dateFrom || dateTo
      ? `_${dateFrom || "start"}_to_${dateTo || "end"}`
      : `_${new Date().toISOString().slice(0, 10)}`;
    a.href     = url;
    a.download = `envoys_new_golden_members${dateLabel}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={card}>
      {/* Header: download icon sits directly in front of the title */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap",
        marginBottom: 16, paddingBottom: 8, borderBottom: `1.5px solid ${C.greenLight}`,
      }}>
        <button
          onClick={downloadCSV}
          disabled={!rows.length}
          title="Download full list as CSV"
          style={{
            width: 24, height: 24, borderRadius: 6, flexShrink: 0,
            background: rows.length ? C.goldLight : C.bg,
            border: `1px solid ${rows.length ? C.gold : C.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: rows.length ? "pointer" : "not-allowed",
            color: rows.length ? C.goldDark : C.textMuted,
          }}>
          <Download size={12} />
        </button>
        <span style={{
          display: "flex", alignItems: "center", gap: 8, fontSize: 11, fontWeight: 700,
          letterSpacing: ".08em", color: C.textMuted, textTransform: "uppercase", fontFamily: F.head,
        }}>
          <Star size={13} strokeWidth={2} color={C.goldDark} />
          New Golden Envoys
        </span>
        <span style={{
          marginLeft: "auto", fontSize: 11, color: C.green, fontWeight: 700,
          background: C.greenLight, padding: "2px 10px", borderRadius: 10,
        }}>
          {rows.length} confirmed
        </span>
      </div>

      {rows.length === 0 ? (
        <PasEmpty label="No confirmed members in this date range yet" />
      ) : (
        <>
          <div style={{ maxHeight: 235, overflowY: "auto", paddingRight: 4 }}>
            <div style={{ display: "grid", gap: 6 }}>
              {rows.map(r => {
                const ft = r.first_timers || {};
                const groups = Array.isArray(r.natural_groups) ? r.natural_groups : (r.natural_groups ? [r.natural_groups] : []);
                return (
                  <div key={r.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "8px 10px", borderRadius: 8, background: C.goldLight,
                    border: `1px solid ${alpha(C.gold, 13.3)}`,
                  }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                      background: "#fff", border: `1.5px solid ${alpha(C.gold, 31.4)}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontWeight: 800, color: C.goldDark, fontSize: 13, fontFamily: F.head,
                    }}>
                      {ft.full_name?.charAt(0) || "?"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 13, fontFamily: F.head, color: C.textPrimary }}>
                        {ft.full_name}
                      </div>
                      <div style={{ fontSize: 11, color: C.textMuted, display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {r.connect_center && <span>{r.connect_center}</span>}
                        {groups.length > 0 && <span>· {groups.join(", ")}</span>}
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: C.goldDark, fontWeight: 600, flexShrink: 0, whiteSpace: "nowrap" }}>
                      {r.submitted_at ? r.submitted_at.slice(0, 10) : "—"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {rows.length > 5 && (
            <div style={{ fontSize: 11, color: C.textMuted, textAlign: "center", marginTop: 8 }}>
              Scroll for {rows.length - 5} more · download icon exports all {rows.length}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AllFeedback — call log browser with quick-stat chips + tidied filters
// ─────────────────────────────────────────────────────────────────────────────

function AllFeedback() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true); setErr("");
      try {
        const data = await sb("call_feedback?select=*,first_timers(full_name,phone,gender,membership_decision,service_date)&order=created_at.desc&limit=500");
        setRows(data || []);
      } catch (e) { setErr(e.message); }
      setLoading(false);
    })();
  }, []);

  const filtered = rows.filter(r => {
    const norm = normaliseStatus(r.call_status);
    if (filter && norm !== filter) return false;

    const ft = r.first_timers || {};
    if (search) {
      const q = search.toLowerCase();
      const matchName = ft.full_name?.toLowerCase().includes(q);
      const matchCaller = r.caller_name?.toLowerCase().includes(q);
      if (!matchName && !matchCaller) return false;
    }

    if (dateFrom || dateTo) {
      const callDate = r.created_at ? r.created_at.slice(0, 10) : "";
      if (dateFrom && callDate < dateFrom) return false;
      if (dateTo   && callDate > dateTo)   return false;
    }

    return true;
  });
  const { visibleCount, onScroll } = usePagedScroll(`${filter}|${search}|${dateFrom}|${dateTo}`, filtered.length, 10);

  const clearDates = () => { setDateFrom(""); setDateTo(""); };

  const reachedCount   = filtered.filter(r => normaliseStatus(r.call_status) === "Reached").length;
  const callbackCount  = filtered.filter(r => normaliseStatus(r.call_status) === "Call Back").length;
  const flaggedCount   = filtered.filter(r => r.flagged_for_pastoral).length;

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title={`All Feedback (${rows.length})`}
        action={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ position: "relative" }}>
              <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
              <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 160, paddingLeft: 30 }}  aria-label="Search records" />
            </div>
            <select value={filter} onChange={e => setFilter(e.target.value)}
              style={{ ...inputBase, width: 160 }}>
              <option value="">All statuses</option>
              <option value="Reached">Reached</option>
              <option value="Call Back">Call Back</option>
              <option value="Incorrect Contact">Incorrect Contact</option>
            </select>
          </div>
        } />

      {/* Quick-stat chips */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <span style={badge(C.green, C.greenLight, { fontSize: 12, padding: "5px 12px" })}>
          <span style={dot(C.green)} />{reachedCount} Reached
        </span>
        <span style={badge(C.amber, C.amberLight, { fontSize: 12, padding: "5px 12px" })}>
          <span style={dot(C.amber)} />{callbackCount} Call Back
        </span>
        <span style={badge(C.flag, C.flagLight, { fontSize: 12, padding: "5px 12px" })}>
          <Flag size={10} />{flaggedCount} Flagged
        </span>
      </div>

      <div style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 20, padding: "12px 16px",
        background: C.greenXLight, borderRadius: 10, border: `1px solid ${C.greenBorder}`,
      }}>
        <Calendar size={14} color={C.green} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginRight: 4 }}>
          Filter by call date:
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>From</span>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>To</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
          </div>
          {(dateFrom || dateTo) && (
            <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={clearDates}>
              <X size={12} />Clear dates
            </button>
          )}
        </div>
        {(dateFrom || dateTo) && (
          <span style={{
            fontSize: 12, color: C.green, fontWeight: 600,
            background: C.greenLight, padding: "3px 10px", borderRadius: 10, whiteSpace: "nowrap",
          }}>
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />
      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.slice(0, visibleCount).map(r => {
            const ft = r.first_timers || {};
            const sm = statusMeta(r.call_status);
            return (
              <div key={r.id} style={{
                ...card, padding: "12px 16px",
                borderLeft: r.flagged_for_pastoral ? `3px solid ${C.flag}` : `3px solid ${sm.color}`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                  <div>
                    <span style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{ft.full_name}</span>
                    <span style={{ fontSize: 12, color: C.textMuted, marginLeft: 8 }}>{ft.phone} · {ft.service_date}</span>
                    {r.caller_name && (
                      <span style={{ fontSize: 12, color: C.textMuted, marginLeft: 8 }}>
                        · Called by <strong>{r.caller_name}</strong>
                      </span>
                    )}
                    {r.created_at && (
                      <span style={{ fontSize: 11, color: C.textMuted, marginLeft: 8 }}>
                        · Logged {r.created_at.slice(0, 10)}
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    {r.flagged_for_pastoral && (
                      <span style={badge(C.flag, C.flagLight, { fontSize: 11 })}><Flag size={10} />Flagged</span>
                    )}
                    <span style={badge(sm.color, sm.bg, { fontSize: 11 })}><span style={dot(sm.color)} />{sm.label}</span>
                  </div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: r.notes || r.flag_reason ? 8 : 0 }}>
                  {r.experience_rating && (
                    <span style={badge(C.textSecondary, C.bg, { fontSize: 11 })}>Rating: {r.experience_rating}</span>
                  )}
                  {r.returning && (
                    <span style={badge(C.goldDark, C.goldLight, { fontSize: 11 })}>Returning: {r.returning}</span>
                  )}
                  {r.follow_up_date && (
                    <span style={badge(C.amber, C.amberLight, { fontSize: 11 })}><Calendar size={10} />{r.follow_up_date}</span>
                  )}
                </div>
                {r.notes && (
                  <p style={{ margin: "0 0 4px", fontSize: 13, color: C.textSecondary, lineHeight: 1.55 }}>{r.notes}</p>
                )}
                {r.flag_reason && (
                  <p style={{
                    margin: 0, fontSize: 13, color: C.flag, lineHeight: 1.55,
                    background: C.flagLight, padding: "6px 10px", borderRadius: 6,
                  }}>
                    🚩 {r.flag_reason}
                  </p>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p style={{ color: C.textMuted, textAlign: "center", marginTop: 40 }}>
              {rows.length === 0 ? "No feedback yet." : "No results match your filters."}
            </p>
          )}
        </div>
        </div>
      )}
      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right" }}>
          Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> entr{filtered.length !== 1 ? "ies" : "y"}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FlaggedRecords — pastoral attention queue, with an "aging" indicator
// ─────────────────────────────────────────────────────────────────────────────

function FlaggedRecords({ currentUser }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("open");
  const [resolvingKey, setResolvingKey] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
      setLoading(true); setErr("");
      try {
        const [cf, scl, resolutions] = await Promise.all([
          sb("call_feedback?flagged_for_pastoral=eq.true&select=*,first_timers(full_name,phone,gender,membership_decision,service_date)&order=created_at.desc"),
          sb("soul_call_logs?flagged_for_pastoral=eq.true&select=*&order=created_at.desc").catch(() => []),
          sb("pastoral_flag_resolutions?select=*").catch(() => []),
        ]);

        const stewardIds = [...new Set((scl || []).filter(r => r.person_table === "stewards").map(r => r.person_id))];
        const memberIds  = [...new Set((scl || []).filter(r => r.person_table === "church_members").map(r => r.person_id))];
        const [swPeople, cmPeople] = await Promise.all([
          stewardIds.length ? sb(`stewards?id=in.(${stewardIds.join(",")})&select=id,full_name,phone`).catch(() => []) : [],
          memberIds.length  ? sb(`church_members?id=in.(${memberIds.join(",")})&select=id,full_name,phone`).catch(() => []) : [],
        ]);
        const peopleMap = {};
        [...(swPeople || []), ...(cmPeople || [])].forEach(p => { peopleMap[String(p.id)] = p; });

        const resMap = {};
        (resolutions || []).forEach(r => { resMap[`${r.source_table}:${r.source_id}`] = r; });

        const cfRows  = (cf  || []).map(r => ({ ...r, _source: "call", _sourceTable: "call_feedback" }));
        const sclRows = (scl || []).map(r => ({ ...r, _source: "soulcare", _sourceTable: "soul_call_logs", person: peopleMap[String(r.person_id)] || {} }));

        const merged = [...cfRows, ...sclRows]
          .map(r => ({ ...r, resolution: resMap[`${r._sourceTable}:${r.id}`] || null }))
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setRows(merged);
      } catch (e) { setErr(e.message); }
      setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const daysOpen = (createdAt) => {
    if (!createdAt) return 0;
    const ms = Date.now() - new Date(createdAt).getTime();
    return Math.floor(ms / (1000 * 60 * 60 * 24));
  };

  const submitResolution = async (r) => {
    setSaving(true);
    try {
      await sb("pastoral_flag_resolutions", {
        method: "POST",
        body: JSON.stringify({
          source_table: r._sourceTable,
          source_id: String(r.id),
          resolved_by: currentUser || null,
          resolution_notes: resolutionNotes.trim() || null,
        }),
      });
      toast.success("Case marked resolved.");
      setResolvingKey(null);
      setResolutionNotes("");
      load();
    } catch (e) { toast.error(e.message); }
    setSaving(false);
  };

  const reopen = async (r) => {
    if (!window.confirm(`Reopen the case for ${(r._source === "soulcare" ? r.person?.full_name : r.first_timers?.full_name) || "this record"}?`)) return;
    try {
      await sb(`pastoral_flag_resolutions?source_table=eq.${r._sourceTable}&source_id=eq.${r.id}`, { method: "DELETE", prefer: "return=minimal" });
      toast.success("Case reopened.");
      load();
    } catch (e) { toast.error(e.message); }
  };

  const openRows     = rows.filter(r => !r.resolution);
  const resolvedRows = rows.filter(r => r.resolution);
  const shownRows     = tab === "open" ? openRows : tab === "resolved" ? resolvedRows : rows;

  const agingCount = openRows.filter(r => daysOpen(r.created_at) >= 3).length;
  const { visibleCount, onScroll } = usePagedScroll(`flagged|${tab}`, shownRows.length, 10);

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Flagged for Pastoral"
        subtitle={`${openRows.length} open record${openRows.length !== 1 ? "s" : ""} requiring pastoral attention`}
        action={agingCount > 0 && (
          <span style={badge(C.danger, C.dangerLight, { fontSize: 12, padding: "6px 12px" })}>
            <AlertCircle size={12} />{agingCount} aging 3+ days
          </span>
        )} />

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {[
          { k: "open",     label: "Open",     count: openRows.length },
          { k: "resolved", label: "Resolved", count: resolvedRows.length },
          { k: "all",      label: "All",      count: rows.length },
        ].map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: tab === t.k ? C.green : C.bg, color: tab === t.k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${tab === t.k ? C.green : C.border}`,
          }}>{t.label} ({t.count})</button>
        ))}
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />
      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 10 }}>
          {shownRows.slice(0, visibleCount).map(r => {
            const isSoulCare = r._source === "soulcare";
            const person = isSoulCare ? (r.person || {}) : (r.first_timers || {});
            const sm = isSoulCare
              ? (SC_CALL_STATUS_META[r.call_status] || { color: C.textMuted, bg: C.bg })
              : statusMeta(r.call_status);
            const age = daysOpen(r.created_at);
            const aging = age >= 3;
            const key = `${r._source}-${r.id}`;
            const isResolving = resolvingKey === key;
            return (
              <div key={key} style={{
                ...card, padding: "14px 16px",
                borderLeft: `3px solid ${r.resolution ? C.green : aging ? C.danger : C.flag}`,
                opacity: r.resolution ? .85 : 1,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, fontFamily: F.head }}>
                      {person.full_name || "Unknown"}
                      {isSoulCare && (
                        <span style={badge(r.person_table === "stewards" ? C.goldDark : C.soul, r.person_table === "stewards" ? C.goldLight : C.soulLight, { fontSize: 10, marginLeft: 8 })}>
                          {r.person_table === "stewards" ? "Steward" : "Member"}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: C.textMuted }}>{person.phone}{!isSoulCare ? ` · ${person.service_date || ""}` : ""}</div>
                    {(r.caller_name || r.called_by) && (
                      <div style={{ fontSize: 12, color: C.textMuted, marginTop: 2 }}>
                        Reported by <strong>{r.caller_name || r.called_by}</strong>
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "flex-start", flexWrap: "wrap" }}>
                    {r.resolution ? (
                      <span style={badge(C.green, C.greenLight)}><CheckCircle size={11} />Resolved</span>
                    ) : aging ? (
                      <span style={badge(C.danger, C.dangerLight)}><AlertCircle size={11} />Aging · {age}d open</span>
                    ) : (
                      <span style={badge(C.flag, C.flagLight)}><Flag size={11} />Flagged · {age}d open</span>
                    )}
                    <span style={badge(sm.color, sm.bg, { fontSize: 11 })}><span style={dot(sm.color)} />{isSoulCare ? r.call_status : sm.label}</span>
                  </div>
                </div>
                <div style={{
                  background: C.flagLight, borderRadius: 8, padding: "10px 14px",
                  fontSize: 13, color: C.flag, lineHeight: 1.6,
                }}>
                  <strong>Reason flagged:</strong> {r.flag_reason || (isSoulCare ? r.notes : null) || "No reason provided"}
                </div>
                {(r.flag_reason || !isSoulCare) && r.notes && (
                  <p style={{ margin: "8px 0 0", fontSize: 13, color: C.textSecondary, lineHeight: 1.55 }}>
                    <strong>Call notes:</strong> {r.notes}
                  </p>
                )}

                {r.resolution ? (
                  <div style={{ marginTop: 10, background: C.greenLight, borderRadius: 8, padding: "10px 14px" }}>
                    <div style={{ fontSize: 12, color: C.greenDark, marginBottom: r.resolution.resolution_notes ? 4 : 0 }}>
                      <strong>Resolved</strong> by {r.resolution.resolved_by || "—"} on {(r.resolution.created_at || "").slice(0, 10)}
                    </div>
                    {r.resolution.resolution_notes && (
                      <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.5 }}>{r.resolution.resolution_notes}</div>
                    )}
                    <button style={btn("ghost", { padding: "5px 12px", fontSize: 11, marginTop: 8 })} onClick={() => reopen(r)}>
                      Reopen Case
                    </button>
                  </div>
                ) : isResolving ? (
                  <div style={{ marginTop: 10 }}>
                    <FieldInput label="Resolution notes (optional)" id={`resolve-${key}`} type="textarea"
                      value={resolutionNotes} onChange={e => setResolutionNotes(e.target.value)}
                      placeholder="What was done to resolve this?" />
                    <div style={{ display: "flex", gap: 8 }}>
                      <button style={btn("primary", { padding: "7px 16px", fontSize: 12 })} onClick={() => submitResolution(r)} disabled={saving}>
                        <CheckCircle size={13} />{saving ? "Saving…" : "Confirm Resolved"}
                      </button>
                      <button style={btn("ghost", { padding: "7px 16px", fontSize: 12 })} onClick={() => { setResolvingKey(null); setResolutionNotes(""); }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button style={btn("outline", { padding: "6px 14px", fontSize: 12, marginTop: 10 })}
                    onClick={() => { setResolvingKey(key); setResolutionNotes(""); }}>
                    <CheckCircle size={13} />Mark Resolved
                  </button>
                )}
              </div>
            );
          })}
          {shownRows.length === 0 && (
            <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
              <Shield size={36} color={C.green} style={{ marginBottom: 8 }} />
              <div style={{ fontWeight: 700, fontFamily: F.head }}>
                {tab === "resolved" ? "No resolved cases yet" : "No flagged records"}
              </div>
              <div style={{ fontSize: 13, marginTop: 4 }}>
                {tab === "resolved" ? "Cases you resolve will show up here." : "Nothing requires pastoral attention right now."}
              </div>
            </div>
          )}
        </div>
        </div>
      )}
      {!loading && rows.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, textAlign: "right" }}>
          Showing <strong>{Math.min(visibleCount, rows.length)}</strong> of <strong>{rows.length}</strong> record{rows.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Report — Recharts-based analytics. Membership decision + conversion rate
// now sourced from pipeline_overviews (post 3-week-follow-up recommendation)
// rather than the raw first_timers.membership_decision field. Also includes
// the new "New Golden Envoys" scrollable mini-table with CSV export.
// ─────────────────────────────────────────────────────────────────────────────

function Report() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      // ── first_timers: general registry stats (unchanged) ──
      let ftq = "first_timers?select=membership_decision,life_stage,gender,areas_of_interest,service_date";
      if (dateFrom) ftq += `&service_date=gte.${dateFrom}`;
      if (dateTo)   ftq += `&service_date=lte.${dateTo}`;
      const ft = await sb(ftq) || [];

      // ── call_feedback: call outcomes / ratings / trend (unchanged) ──
      const fb = await sb("call_feedback?select=call_status,experience_rating,returning,caller_name,flagged_for_pastoral,created_at") || [];

      // ── pipeline_overviews: drives Membership Decision donut + Conversion
      //    Rate + New Golden Envoys, filtered on submitted_at (the date the
      //    3-week follow-up was actually completed) so it respects the same
      //    date-range control as the rest of the report. ──
      let ovq = "pipeline_overviews?select=*,first_timers(full_name,phone,gender,service_date)&order=submitted_at.desc&limit=1000";
      if (dateFrom) ovq += `&submitted_at=gte.${dateFrom}`;
      if (dateTo)   ovq += `&submitted_at=lte.${dateTo}T23:59:59`;
      const overviews = await sb(ovq).catch(() => []) || [];

      const tally = (arr, key) => arr.reduce((a, r) => {
        const v = r[key] || "Unknown"; a[v] = (a[v] || 0) + 1; return a;
      }, {});

      const areasTally = {};
      ft.forEach(r => {
        parseAreas(r.areas_of_interest).forEach(v => { areasTally[v] = (areasTally[v] || 0) + 1; });
      });

      const callerTally = {};
      fb.forEach(f => {
        if (!f.caller_name) return;
        if (!callerTally[f.caller_name]) callerTally[f.caller_name] = { total: 0, reached: 0 };
        callerTally[f.caller_name].total++;
        if (normaliseStatus(f.call_status) === "Reached") callerTally[f.caller_name].reached++;
      });

      const callStatusNorm = {};
      fb.forEach(f => {
        const n = normaliseStatus(f.call_status) || "Unknown";
        callStatusNorm[n] = (callStatusNorm[n] || 0) + 1;
      });

      // ── Weekly trend: bucket calls by week of created_at ──
      const weekKey = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "2-digit" });
      const weekBuckets = {};
      fb.filter(f => f.created_at).forEach(f => {
        const label = weekKey(f.created_at);
        if (!weekBuckets[label]) weekBuckets[label] = { week: label, ts: new Date(f.created_at).getTime(), Reached: 0, "Call Back": 0, "Incorrect Contact": 0 };
        const norm = normaliseStatus(f.call_status) || "Call Back";
        weekBuckets[label][norm] = (weekBuckets[label][norm] || 0) + 1;
      });
      const trend = Object.values(weekBuckets).sort((a, b) => a.ts - b.ts).slice(-10);

      // ── Overview-derived stats ──
      const totalOverviews = overviews.length;
      const yesCount = overviews.filter(o => o.move_to_membership).length;
      const noCount  = totalOverviews - yesCount;
      const goldenEnvoys = overviews.filter(o => o.move_to_membership); // already sorted desc by submitted_at

      setStats({
        total: ft.length, totalCalls: fb.length,
        flagged: fb.filter(f => f.flagged_for_pastoral).length,
        lifeStage: tally(ft, "life_stage"), gender: tally(ft, "gender"),
        callStatus: callStatusNorm, rating: tally(fb, "experience_rating"),
        returning: tally(fb, "returning"), areas: areasTally, callers: callerTally,
        trend, totalOverviews, yesCount, noCount, goldenEnvoys,
      });
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, [dateFrom, dateTo]);
  useEffect(() => { load(); }, [load]);

  if (loading) return <SkeletonReport />;
  if (!stats) return null;

  const conversionPct = stats.totalOverviews > 0 ? Math.round((stats.yesCount / stats.totalOverviews) * 100) : 0;

  const decisionDonut = [
    { name: "Yes — Move to Membership",      value: stats.yesCount, color: C.green },
    { name: "No — Not Ready Yet",            value: stats.noCount,  color: C.amber },
  ].filter(d => d.value > 0);

  const callStatusColor = k => k === "Reached" ? C.green : k === "Call Back" ? C.amber : C.danger;
  const callOutcomeBars = Object.entries(stats.callStatus).map(([k, v]) => ({ name: k, value: v, color: callStatusColor(k) }));

  const ratingColor = { Excellent: C.green, Good: C.greenMid, Average: C.amber, Poor: C.danger };
  const ratingBars   = Object.entries(stats.rating).map(([k, v]) => ({ name: k, value: v, color: ratingColor[k] || C.textMuted }));

  const returningColor = { Yes: C.green, Maybe: C.gold, No: C.danger, Undecided: C.textMuted };
  const returningBars   = Object.entries(stats.returning).map(([k, v]) => ({ name: k, value: v, color: returningColor[k] || C.textMuted }));

  const genderDonut = Object.entries(stats.gender).map(([k, v]) => ({
    name: k, value: v, color: k === "Female" ? C.goldMid : k === "Male" ? C.green : C.textMuted,
  }));

  const topCallers = Object.entries(stats.callers)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 6);
  const maxCallerTotal = Math.max(...topCallers.map(([, s]) => s.total), 1);

  const topAreas = Object.entries(stats.areas)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const maxArea = Math.max(...topAreas.map(([, v]) => v), 1);

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <Alert type="error" msg={err} onClose={() => setErr("")} />
      <PageHeader title="Pastoral Report" subtitle="Membership retention overview"
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              style={{ ...inputBase, width: 148 }} />
            <button style={btn("primary")} onClick={load}><Filter size={14} />Filter</button>
          </div>
        } />

      {/* Top-line stats */}
      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="First-Timers"      value={stats.total}                    icon={Users}     accent={C.green}   />
        <StatCard label="Calls Logged"      value={stats.totalCalls}               icon={Phone}     accent={C.greenMid} />
        <StatCard label="Conversion Rate"   value={`${conversionPct}%`}            icon={TrendingUp}accent={C.goldDark}
          sub={stats.totalOverviews > 0
            ? `${stats.yesCount} of ${stats.totalOverviews} are now Golden Envoys`
            : "No VIP Overviews submitted yet"} />
        <StatCard label="Flagged"           value={stats.flagged}                  icon={Flag}      accent={C.flag}
          sub={stats.flagged > 0 ? "Needs attention" : ""} />
      </div>

      <div style={{ marginBottom: 16 }}><BirthdaysWidget showEmpty={false} /></div>

      <div className="greport" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

        {/* Membership decision donut — sourced from pipeline_overviews */}
        <div style={card}>
          <SH title="VIPs Membership Decision" icon={UserCheck} />
          <PasDonut data={decisionDonut} centerValue={`${conversionPct}%`} centerLabel="recommended for Membership" />
          <div style={{ fontSize: 11, color: C.textMuted, textAlign: "center", marginTop: 4 }}>
            Based on the Membership Recommendation in each VIP Retention Overview, submitted after the 3-week follow-up.
          </div>
        </div>

        {/* Call outcomes bar */}
        <div style={card}>
          <SH title="Call Outcomes" icon={Phone} />
          <PasOutcomeBars data={callOutcomeBars} />
        </div>

        {/* Weekly trend — full width */}
        <div style={{ ...card, gridColumn: "1 / -1" }}>
          <SH title="Weekly Call Activity" icon={Activity} />
          <PasTrendChart rows={stats.trend} />
        </div>

        {/* New Golden Envoys — full width */}
        <div style={{ gridColumn: "1 / -1" }}>
          <PasGoldenEnvoys rows={stats.goldenEnvoys} dateFrom={dateFrom} dateTo={dateTo} />
        </div>

        {/* Returning likelihood */}
        <div style={card}>
          <SH title="Returning Likelihood" icon={TrendingUp} />
          <PasOutcomeBars data={returningBars} height={200} />
        </div>

        {/* Experience rating */}
        <div style={card}>
          <SH title="Experience Rating" icon={Star} />
          <PasOutcomeBars data={ratingBars} height={200} />
        </div>

        {/* Gender + life stage */}
        <div style={card}>
          <SH title="Gender Split" icon={Users} />
          <PasDonut data={genderDonut} centerValue={stats.total} centerLabel="First-Timers" height={200} />
        </div>

        {/* Caller leaderboard */}
        <div style={card}>
          <SH title="Caller Leaderboard" icon={UserCheck} />
          {topCallers.length === 0 ? <PasEmpty label="No calls logged yet" /> : topCallers.map(([name, s]) => (
            <PasBarRow key={name} label={name}
              value={s.total} max={maxCallerTotal} color={C.green}
              sub={`${s.reached}/${s.total} reached (${Math.round((s.reached / s.total) * 100)}%)`} />
          ))}
        </div>

        {/* Areas of interest — full width */}
        <div style={{ ...card, gridColumn: "1 / -1" }}>
          <SH title="Areas of Interest" icon={Star} />
          {topAreas.length === 0 ? <PasEmpty label="No area-of-interest data yet" /> : (
            <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 32px" }}>
              {topAreas.map(([k, v]) => {
                const label = AREAS.find(a => a.value === k)?.label || k;
                return <PasBarRow key={k} label={label} value={v} max={maxArea} sub={v} color={C.greenMid} />;
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Experience Dashboard — call pipeline analytics for Experience Team /
// Experience Admin / Admin. Reuses PasDonut / PasOutcomeBars / PasTrendChart /
// PasBarRow / PasEmpty from the Pastoral Report module rather than
// reinventing chart rendering.
// ─────────────────────────────────────────────────────────────────────────────

function useExperienceAnalytics(dateFrom, dateTo) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        let ftQ = "first_timers?select=id,service_date";
        if (dateFrom) ftQ += `&service_date=gte.${dateFrom}`;
        if (dateTo)   ftQ += `&service_date=lte.${dateTo}`;

        let fbQ = "call_feedback?select=call_status,caller_name,week_number,flagged_for_pastoral,created_at";
        if (dateFrom) fbQ += `&created_at=gte.${dateFrom}`;
        if (dateTo)   fbQ += `&created_at=lte.${dateTo}T23:59:59`;

        let ovQ = "pipeline_overviews?select=id,move_to_membership,submitted_at";
        if (dateFrom) ovQ += `&submitted_at=gte.${dateFrom}`;
        if (dateTo)   ovQ += `&submitted_at=lte.${dateTo}T23:59:59`;

        const [ftRows, fbRows, ovRows] = await Promise.all([
          sb(ftQ).catch(() => []),
          sb(fbQ).catch(() => []),
          sb(ovQ).catch(() => []),
        ]);

        const callStatusTally = {};
        (fbRows || []).forEach(f => {
          const n = normaliseStatus(f.call_status) || "Unknown";
          callStatusTally[n] = (callStatusTally[n] || 0) + 1;
        });

        const callerTally = {};
        (fbRows || []).forEach(f => {
          if (!f.caller_name) return;
          if (!callerTally[f.caller_name]) callerTally[f.caller_name] = { total: 0, reached: 0 };
          callerTally[f.caller_name].total++;
          if (normaliseStatus(f.call_status) === "Reached") callerTally[f.caller_name].reached++;
        });

        const weekKey = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "2-digit" });
        const weekBuckets = {};
        (fbRows || []).filter(f => f.created_at).forEach(f => {
          const label = weekKey(f.created_at);
          if (!weekBuckets[label]) weekBuckets[label] = { week: label, ts: new Date(f.created_at).getTime(), Reached: 0, "Call Back": 0, "Incorrect Contact": 0 };
          const norm = normaliseStatus(f.call_status) || "Call Back";
          weekBuckets[label][norm] = (weekBuckets[label][norm] || 0) + 1;
        });
        const trend = Object.values(weekBuckets).sort((a, b) => a.ts - b.ts).slice(-10);

        const totalOverviews = (ovRows || []).length;
        const recommended = (ovRows || []).filter(o => o.move_to_membership).length;

        if (!cancelled) {
          setStats({
            totalFirstTimers: (ftRows || []).length,
            totalCalls: (fbRows || []).length,
            callStatusTally,
            flaggedCount: (fbRows || []).filter(f => f.flagged_for_pastoral).length,
            callerTally,
            trend,
            totalOverviews, recommended,
            recommendationRate: totalOverviews > 0 ? Math.round((recommended / totalOverviews) * 100) : 0,
          });
        }
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [dateFrom, dateTo]);

  return { stats, loading, err };
}

function ExperienceAnalyticsDashboard() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const { stats, loading, err } = useExperienceAnalytics(dateFrom, dateTo);

  const dateFilterAction = (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ ...inputBase, width: 140 }} />
      <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ ...inputBase, width: 140 }} />
    </div>
  );

  if (loading || !stats) {
    return (
      <div className="page-enter">
        <PageHeader title="Experience Dashboard" subtitle="Call pipeline performance and trends" action={dateFilterAction} />
        <SkeletonReport />
      </div>
    );
  }

  const callOutcomeColor = k => k === "Reached" ? C.green : k === "Call Back" ? C.amber : C.danger;
  const callOutcomeBars = Object.entries(stats.callStatusTally).map(([k, v]) => ({ name: k, value: v, color: callOutcomeColor(k) }));

  const decisionDonut = [
    { name: "Recommended",     value: stats.recommended, color: C.green },
    { name: "Not Recommended", value: stats.totalOverviews - stats.recommended, color: C.amber },
  ].filter(d => d.value > 0);

  const topCallers = Object.entries(stats.callerTally).sort((a, b) => b[1].total - a[1].total).slice(0, 6);
  const maxCallerTotal = Math.max(...topCallers.map(([, s]) => s.total), 1);

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Experience Dashboard" subtitle="Call pipeline performance and trends" action={dateFilterAction} />
      <Alert type="error" msg={err} onClose={() => {}} />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="First-Timers"        value={stats.totalFirstTimers} icon={Users}    accent={C.green} />
        <StatCard label="Calls Logged"        value={stats.totalCalls}       icon={Phone}    accent={C.greenMid} />
        <StatCard label="Overviews Submitted" value={stats.totalOverviews}   icon={FileText} accent={C.blue}
          sub={`${stats.recommendationRate}% recommended`} />
        <StatCard label="Flagged"             value={stats.flaggedCount}     icon={Flag}     accent={C.flag}
          sub={stats.flaggedCount > 0 ? "Needs pastoral attention" : ""} />
      </div>

      <div className="greport" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={card}>
          <SH title="Call Outcomes" icon={Phone} />
          {callOutcomeBars.length === 0 ? <PasEmpty label="No calls logged in this range" /> : <PasOutcomeBars data={callOutcomeBars} />}
        </div>

        <div style={card}>
          <SH title="VIP Decision Split" icon={UserCheck} />
          {decisionDonut.length === 0
            ? <PasEmpty label="No overviews submitted in this range" />
            : <PasDonut data={decisionDonut} centerValue={`${stats.recommendationRate}%`} centerLabel="recommended" />}
        </div>

        <div style={{ ...card, gridColumn: "1 / -1" }}>
          <SH title="Weekly Call Activity" icon={Activity} />
          <PasTrendChart rows={stats.trend} />
        </div>

        <div style={{ ...card, gridColumn: "1 / -1" }}>
          <SH title="Caller Leaderboard" icon={UserCheck} />
          {topCallers.length === 0 ? <PasEmpty label="No calls logged yet" /> : topCallers.map(([name, s]) => (
            <PasBarRow key={name} label={name}
              value={s.total} max={maxCallerTotal} color={C.green}
              sub={`${s.reached}/${s.total} reached (${Math.round((s.reached / s.total) * 100)}%)`} />
          ))}
        </div>
      </div>
    </div>
  );
}


// ║  END MODULE: PASTORAL TEAM — FEEDBACK VIEWS & REPORT  (v6.1)              ║



// ─────────────────────────────────────────────────────────────────────────────
// SCDateFilterBar — reusable date-range filter bar (used across every page)
// ─────────────────────────────────────────────────────────────────────────────

function SCDateFilterBar({ dateFrom, setDateFrom, dateTo, setDateTo, label = "Filter by date:" }) {
  const clear = () => { setDateFrom(""); setDateTo(""); };
  return (
    <div className="sc-date-filter" style={{
      display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
      marginBottom: 16, padding: "12px 16px",
      background: C.soulLight, borderRadius: 10, border: `1px solid ${alpha(C.soul, 18.8)}`,
    }}>
      <Calendar className="sc-date-filter-icon" size={14} color={C.soul} style={{ flexShrink: 0 }} />
      <span className="sc-date-filter-title" style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginRight: 4, whiteSpace: "nowrap" }}>
        {label}
      </span>
      <div className="sc-date-range-fields" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
        <div className="sc-date-field" style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>From</span>
          <label className="sc-date-picker" aria-label="Choose start date" title="Choose start date"><Calendar size={16} /><input aria-label="From date" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ ...inputBase, width: 148 }} />{dateFrom && <span className="sc-date-current">{dateFrom.slice(5).replace("-", "/")}</span>}</label>
        </div>
        <div className="sc-date-field" style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>To</span>
          <label className="sc-date-picker" aria-label="Choose end date" title="Choose end date"><Calendar size={16} /><input aria-label="To date" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ ...inputBase, width: 148 }} />{dateTo && <span className="sc-date-current">{dateTo.slice(5).replace("-", "/")}</span>}</label>
        </div>
        {(dateFrom || dateTo) && (
          <button className="sc-date-clear" style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={clear}>
            <X size={12} />Clear dates
          </button>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v6.4 — downloadable CSV templates for bulk imports
// ─────────────────────────────────────────────────────────────────────────────

// Proper CSV parser — handles quoted fields (so commas and newlines INSIDE
// quotes, e.g. dates like "Aug 25, 1998" or multi-line addresses, don't get
// treated as delimiters), and "" as an escaped quote inside a quoted field.
// A naive `line.split(",")` breaks on any such field and silently shifts
// every column after it — this is the single parser every CSV importer in
// the app uses so that bug can't recur.
function parseCSVText(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const src = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else { inQuotes = false; }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field); field = "";
    } else if (c === "\n") {
      row.push(field); field = "";
      rows.push(row); row = [];
    } else {
      field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }

  const nonEmpty = rows.filter(r => r.some(v => v.trim() !== ""));
  if (nonEmpty.length < 2) return [];
  const headers = nonEmpty[0].map(h => h.trim().toLowerCase());
  return nonEmpty.slice(1).map(vals => {
    const obj = {};
    headers.forEach((h, i) => { obj[h] = (vals[i] ?? "").trim(); });
    return obj;
  });
}

function downloadCSVTemplate(filename, headers, example) {
  const csv = [headers.join(","), example.join(",")].join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const MEMBERS_TEMPLATE_HEADERS = [
  "full_name", "phone", "email", "gender", "dob", "marital_status", "life_stage",
  "category", "membership_status", "date_joined", "house_address", "nearest_landmark",
];
const MEMBERS_TEMPLATE_EXAMPLE = [
  "Tunde Adeyemi", "08065554321", "tunde@example.com", "Male", "1988-11-02", "Single", "Business Owner",
  "Member", "Active", "2024-06-01", "5 Unity Close Ogba", "Opposite Excel Mall",
];

// ─────────────────────────────────────────────────────────────────────────────
// v6.4 — MembersCareCSVImport: bulk import into church_members, with an
// optional "also add to visit pool" pass (skips phones already in the pool).
// ─────────────────────────────────────────────────────────────────────────────

function MembersCareCSVImport({ currentUser, onDone }) {
  const [rows, setRows]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr]         = useState("");
  const [success, setSuccess] = useState("");
  const fileRef = useRef();

  const parseCSV = (text) => parseCSVText(text);

  const onFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setRows(parseCSV(ev.target.result)); setErr(""); setSuccess(""); };
    reader.readAsText(file);
  };

  const oneOf = (v, list) => {
    const c = (v || "").toString().trim().toLowerCase();
    const hit = list.find(x => x.toLowerCase() === c);
    return hit || null;
  };
  const cleanDate = (raw) => {
    const s = (raw || "").toString().trim();
    const parts = s.split(/[/-]/);
    if (parts.length !== 3) return null;
    const [a, b, c2] = parts;
    if (a.length === 4) return `${a}-${b.padStart(2, "0")}-${c2.padStart(2, "0")}`;
    return `${c2}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`;
  };

  const importAll = async () => {
    if (!rows.length) return;
    setLoading(true); setErr("");
    try {
      const n = (v) => (v === "" || v === undefined || v === null) ? null : v;
      const payload = rows
        .map(r => ({
          full_name:         (r.full_name || r.name || "").toString().trim(),
          phone:             (r.phone || r.phone_number || "").toString().trim(),
          email:             n(r.email?.toString().trim()),
          gender:            oneOf(r.gender, ["Male", "Female"]),
          dob:               cleanDate(r.dob || r.date_of_birth),
          marital_status:    oneOf(r.marital_status, ["Single", "Married", "Divorced", "Widowed"]),
          life_stage:        oneOf(r.life_stage, ["Student", "Employee", "Business Owner"]),
          category:          "Member",
          membership_status: oneOf(r.membership_status, ["Active", "Inactive", "Travelled"]) || "Active",
          date_joined:       cleanDate(r.date_joined || r.joined),
          house_address:     n((r.house_address || r.address || "").toString().trim()),
          nearest_landmark:  n((r.nearest_landmark || r.landmark || "").toString().trim()),
          added_by:          currentUser || null,
        }))
        .filter(r => r.full_name && r.phone);

      if (!payload.length) {
        setErr("No valid rows found. Each row needs at least full_name and phone.");
        setLoading(false); return;
      }

      await sb("church_members", { method: "POST", body: JSON.stringify(payload) });

      setSuccess(`${payload.length} member${payload.length !== 1 ? "s" : ""} imported.`);
      toast.success("Import complete.");
      setRows([]);
      onDone?.();
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ ...card, marginBottom: 20, border: `1px solid ${alpha(C.soul, 18.8)}` }}>
      <SH title="Bulk CSV Import — Church Members" icon={Upload} />
      <p style={{ fontSize: 13, color: C.textMuted, marginBottom: 12, lineHeight: 1.6 }}>
        For regular Members only — Stewards now have their own registry and bulk import under{" "}
        <strong>Stewards Care</strong>. Required columns:{" "}
        <code style={{ background: C.bg, padding: "1px 5px", borderRadius: 4 }}>full_name</code>,{" "}
        <code style={{ background: C.bg, padding: "1px 5px", borderRadius: 4 }}>phone</code>. Optional: email, gender, dob,
        marital_status, life_stage, membership_status (Active/Inactive/Travelled), date_joined, house_address, nearest_landmark.
      </p>
      <Alert type="error"   msg={err}     onClose={() => setErr("")} />
      <Alert type="success" msg={success} onClose={() => setSuccess("")} />

      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: rows.length ? 16 : 0 }}>
        <input ref={fileRef} type="file" accept=".csv" onChange={onFile} style={{ display: "none" }} />
        <button style={btn("outline", { color: C.soul, border: `1.5px solid ${C.soul}` })} onClick={() => fileRef.current.click()}>
          <Upload size={14} />Choose CSV File
        </button>
        <button style={btn("ghost", { fontSize: 12 })}
          onClick={() => downloadCSVTemplate("envoys_members_import_template.csv", MEMBERS_TEMPLATE_HEADERS, MEMBERS_TEMPLATE_EXAMPLE)}>
          <Download size={12} />Download Template
        </button>
        {rows.length > 0 && (
          <button style={btn("soul")} onClick={importAll} disabled={loading}>
            {loading ? "Importing…" : `Import ${rows.length} rows`}
          </button>
        )}
      </div>

      {rows.length > 0 && (
        <div style={{ overflowX: "auto", borderRadius: 8, border: `1px solid ${C.border}` }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, fontFamily: F.body }}>
            <thead>
              <tr style={{ background: C.bg }}>
                {Object.keys(rows[0]).slice(0, 6).map(h => (
                  <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 600, color: C.textSecondary, borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 5).map((r, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${C.border}` }}>
                  {Object.values(r).slice(0, 6).map((v, j) => (
                    <td key={j} style={{ padding: "7px 12px", color: C.textPrimary }}>{v || "—"}</td>
                  ))}
                </tr>
              ))}
              {rows.length > 5 && (
                <tr><td colSpan={6} style={{ padding: "7px 12px", color: C.textMuted, fontStyle: "italic" }}>
                  …and {rows.length - 5} more rows
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function MemberProfile({ member, currentUser, role, onBack }) {
  const [err, setErr] = useState("");
  const [currentStatus, setCurrentStatus] = useState(member.membership_status || "Active");
  const [savingStatus, setSavingStatus] = useState(false);
  const [department, setDepartment] = useState(member.department || "");
  const [savingDept, setSavingDept] = useState(false);
  const [position, setPosition] = useState(member.position || "");
  const [savingPosition, setSavingPosition] = useState(false);
  const table = member._table || "church_members";

  const [callHistory, setCallHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingHistory(true);
      try {
        const logs = await sb(`soul_call_logs?person_table=eq.${table}&person_id=eq.${member.id}&select=*&order=call_date.desc,created_at.desc`);
        if (!cancelled) setCallHistory(logs || []);
      } catch { if (!cancelled) setCallHistory([]); }
      if (!cancelled) setLoadingHistory(false);
    })();
    return () => { cancelled = true; };
  }, [table, member.id]);

  const changeStatus = async (newStatus) => {
    if (newStatus === currentStatus) return;
    setSavingStatus(true);
    try {
      await sb(`${table}?id=eq.${member.id}`, {
        method: "PATCH",
        body: JSON.stringify({ membership_status: newStatus }),
      });
      setCurrentStatus(newStatus);
      toast.success(`${member.full_name}'s status updated to ${newStatus}.`);
    } catch (e) { toast.error(e.message); }
    setSavingStatus(false);
  };

  const saveDepartment = async () => {
    setSavingDept(true);
    try {
      await sb(`${table}?id=eq.${member.id}`, {
        method: "PATCH",
        body: JSON.stringify({ department: department.trim() || null }),
      });
      toast.success(`Department updated for ${member.full_name}.`);
    } catch (e) { toast.error(e.message); }
    setSavingDept(false);
  };

  const savePosition = async () => {
    setSavingPosition(true);
    try {
      await sb(`${table}?id=eq.${member.id}`, {
        method: "PATCH",
        body: JSON.stringify({ position: position.trim() || "Steward" }),
      });
      toast.success(`Position updated for ${member.full_name}.`);
    } catch (e) { toast.error(e.message); }
    setSavingPosition(false);
  };

  const ageOf = (dob) => {
    if (!dob) return null;
    const [y, m, d] = String(dob).slice(0, 10).split("-").map(Number);
    if (!y) return null;
    const t = new Date();
    let a = t.getFullYear() - y;
    if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) a--;
    return a;
  };

  const statusMeta2 = MC_STATUS_META[currentStatus] || MC_STATUS_META.Active;

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title={member.full_name}
        subtitle={`${member.category || "Member"}${member.position && member.position !== "Steward" ? ` · ${member.position}` : ""} · Member details`}
        action={<button style={btn("ghost")} onClick={onBack}><ArrowLeft size={14} />Back</button>}
      />

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      <div style={{ ...card, marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
          <Avatar name={member.full_name} size={56} />
          <div style={{ flex: 1, minWidth: 240 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
              <span style={{ fontWeight: 800, fontSize: 18, fontFamily: F.head }}>{member.full_name}</span>
              <span style={badge(
                member.category === "Steward" ? C.goldDark : C.soul,
                member.category === "Steward" ? C.goldLight : C.soulLight, { fontSize: 11 }
              )}>{member.category || "Member"}</span>
              {table === "stewards" && member.position && member.position !== "Steward" && (
                <span style={badge(C.gold, C.goldLight, { fontSize: 11 })}>{member.position}</span>
              )}
              <span style={badge(statusMeta2.color, statusMeta2.bg, { fontSize: 11 })}>{currentStatus}</span>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: C.textMuted }}>Change status:</span>
              {["Active", "Inactive", "Travelled"].map(s => (
                <button key={s}
                  onClick={() => changeStatus(s)}
                  disabled={savingStatus || s === currentStatus}
                  style={{
                    padding: "4px 12px", borderRadius: 16, fontSize: 11, fontWeight: 600,
                    cursor: s === currentStatus ? "default" : "pointer",
                    background: s === currentStatus ? (MC_STATUS_META[s]?.bg || C.bg) : C.surface,
                    color: s === currentStatus ? (MC_STATUS_META[s]?.color || C.textMuted) : C.textSecondary,
                    border: `1.5px solid ${s === currentStatus ? (MC_STATUS_META[s]?.color || C.border) : C.border}`,
                  }}>
                  {s}
                </button>
              ))}
            </div>
            {table === "stewards" && (
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, color: C.textMuted }}>Department:</span>
                <input value={department} onChange={e => setDepartment(e.target.value)}
                  placeholder="e.g. Ushering, Media, Choir"
                  style={{ ...inputBase, width: 200, padding: "4px 10px", fontSize: 12 }} />
                <button style={btn("gold", { padding: "4px 12px", fontSize: 11 })}
                  onClick={saveDepartment} disabled={savingDept || department === (member.department || "")}>
                  {savingDept ? "…" : "Save"}
                </button>
              </div>
            )}
            {table === "stewards" && (
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, color: C.textMuted }}>Position:</span>
                <input value={position} onChange={e => setPosition(e.target.value)}
                  placeholder="Steward, Team Lead, etc."
                  style={{ ...inputBase, width: 200, padding: "4px 10px", fontSize: 12 }} />
                <button style={btn("gold", { padding: "4px 12px", fontSize: 11 })}
                  onClick={savePosition} disabled={savingPosition || position === (member.position || "")}>
                  {savingPosition ? "…" : "Save"}
                </button>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))", gap: "6px 20px", fontSize: 13, color: C.textSecondary }}>
              <div><PhoneLink phone={member.phone} withWhatsApp bold /></div>
              <div>{member.email || "No email on file"}</div>
              <div>{member.gender || "—"} {ageOf(member.dob) !== null ? `· Age ${ageOf(member.dob)}` : ""}</div>
              <div>{member.marital_status || "—"} · {member.life_stage || "—"}</div>
              <div style={{ gridColumn: "1 / -1" }}>{member.house_address || "No address on file"}{member.nearest_landmark ? ` · Near ${member.nearest_landmark}` : ""}</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>Call History</div>
        <span style={{ fontSize: 12, color: C.textMuted }}>
          {loadingHistory ? "Loading…" : `${callHistory.length} call${callHistory.length !== 1 ? "s" : ""} logged`}
        </span>
      </div>
      {loadingHistory ? <SkeletonList rows={2} /> : callHistory.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "2rem", color: C.textMuted }}>
          <Phone size={22} style={{ marginBottom: 6, opacity: .4 }} />
          <div style={{ fontSize: 13 }}>No calls logged yet for {member.full_name}.</div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {callHistory.map(h => {
            const sm = SC_CALL_STATUS_META[h.call_status] || { color: C.textMuted, bg: C.bg };
            return (
              <div key={h.id} style={{ ...card, padding: "12px 16px", borderLeft: `3px solid ${sm.color}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: (h.notes || h.flag_reason || h.visitation_date) ? 6 : 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={badge(sm.color, sm.bg, { fontSize: 11 })}>{h.call_status}</span>
                    <span style={{ fontSize: 12, color: C.textSecondary }}>{h.call_date}</span>
                    <span style={{ fontSize: 12, color: C.textMuted }}>· by {h.called_by || "—"}</span>
                    {h.flagged_for_pastoral && (
                      <span style={badge(C.flag, C.flagLight, { fontSize: 11 })}><Flag size={10} />Flagged</span>
                    )}
                    {h.visitation_availability && (
                      <span style={badge(h.visitation_availability === "Available" ? C.green : C.textMuted, h.visitation_availability === "Available" ? C.greenLight : C.bg, { fontSize: 11 })}>
                        Visit: {h.visitation_availability}
                      </span>
                    )}
                  </div>
                </div>
                {h.visitation_availability === "Available" && (h.visitation_date || h.visitation_time) && (
                  <div style={{ fontSize: 13, color: C.green, marginBottom: 4 }}>
                    <Calendar size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />
                    Proposed visit: {h.visitation_date || "date TBC"}{h.visitation_time ? ` at ${h.visitation_time.slice(0, 5)}` : ""}
                  </div>
                )}
                {h.flag_reason && <div style={{ fontSize: 13, color: C.flag, marginBottom: 4 }}><strong>Flagged:</strong> {h.flag_reason}</div>}
                {h.notes && <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.5 }}>{h.notes}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────
// v6.4 — MembersCare: the full-congregation care registry.
// ─────────────────────────────────────────────────────────────────────────────

const MC_STATUS_META = {
  Active:    { color: C.green,  bg: C.greenLight  },
  Inactive:  { color: C.danger, bg: C.dangerLight },
  Travelled: { color: C.amber,  bg: C.amberLight  },
};

const STEWARDS_TEMPLATE_HEADERS = [
  "full_name", "phone", "email", "gender", "dob", "marital_status", "life_stage",
  "department", "position", "membership_status", "date_joined", "house_address", "nearest_landmark",
];
const STEWARDS_TEMPLATE_EXAMPLE = [
  "Ngozi Eze", "08099998888", "ngozi@example.com", "Female", "1990-04-18", "Married", "Employee",
  "Ushering", "Steward", "Active", "2023-01-15", "9 Adeola Street Ikeja", "Behind City Mall",
];

function StewardsCSVImport({ currentUser, onDone }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const fileRef = useRef();

  const parseCSV = (text) => parseCSVText(text);

  const onFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setRows(parseCSV(ev.target.result)); setErr(""); setSuccess(""); };
    reader.readAsText(file);
  };

  const oneOf = (v, allowed) => {
    if (!v) return null;
    const s = v.toString().trim();
    const hit = allowed.find(a => a.toLowerCase() === s.toLowerCase());
    return hit || null;
  };
  const cleanDate = (dateStr) => {
    if (!dateStr) return null;
    const s = dateStr.toString().trim();
    if (!s) return null;
    // Numeric d/m/y or y/m/d style dates, e.g. "2024-06-01" or "01/06/2024"
    const parts = s.split(/[/-]/);
    if (parts.length === 3 && parts.every(p => /^\d+$/.test(p.trim()))) {
      const [a, b, c2] = parts.map(p => p.trim());
      if (a.length === 4) return `${a}-${b.padStart(2, "0")}-${c2.padStart(2, "0")}`;
      return `${c2}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`;
    }
    // Fallback for spelled-out dates like "Aug 25, 1998"
    const parsed = new Date(s);
    if (!isNaN(parsed.getTime())) {
      const y = parsed.getFullYear();
      const m = String(parsed.getMonth() + 1).padStart(2, "0");
      const d = String(parsed.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
    return null;
  };

  const importAll = async () => {
    if (!rows.length) return;
    setLoading(true); setErr(""); setSuccess("");
    try {
      const n = (v) => (v === "" || v === undefined || v === null) ? null : v;
      const mapped = rows
        .map(r => ({
          full_name:         (r.full_name || r.name || "").toString().trim(),
          phone:             n((r.phone || r.phone_number || "").toString().trim()),
          email:             n(r.email?.toString().trim()),
          gender:            oneOf(r.gender, ["Male", "Female"]),
          dob:               cleanDate(r.dob || r.date_of_birth),
          marital_status:    oneOf(r.marital_status, ["Single", "Married", "Divorced", "Widowed"]),
          life_stage:        oneOf(r.life_stage, ["Student", "Employee", "Business Owner"]),
          department:        n((r.department || r.dept || "").toString().trim()),
          position:          (r.position || r.role || "").toString().trim() || "Steward",
          membership_status: oneOf(r.membership_status, ["Active", "Inactive", "Travelled"]) || "Active",
          date_joined:       cleanDate(r.date_joined || r.joined),
          house_address:     n((r.house_address || r.address || "").toString().trim()),
          nearest_landmark:  n((r.nearest_landmark || r.landmark || "").toString().trim()),
          added_by:          currentUser || null,
        }))
        .filter(r => r.full_name);

      if (!mapped.length) {
        setErr("No valid rows found. Each row needs at least full_name.");
        setLoading(false); return;
      }

      // A duplicate phone number WITHIN this file would make the whole batch
      // insert fail (Postgres can't apply an upsert twice to the same
      // conflict target in one statement). Keep the first occurrence of
      // each phone and set the rest aside instead of blocking everyone else.
      const seenPhones = new Map();
      const payload = [];
      const skippedDupes = [];
      for (const r of mapped) {
        const key = r.phone ? phoneKey(r.phone) : null;
        if (key && seenPhones.has(key)) {
          skippedDupes.push({ name: r.full_name, phone: r.phone, clashesWith: seenPhones.get(key) });
          continue;
        }
        if (key) seenPhones.set(key, r.full_name);
        payload.push(r);
      }

      // Upsert on phone so re-running an import (or a CSV that overlaps with
      // existing Stewards) updates that person instead of erroring.
      await sb("stewards?on_conflict=phone", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=representation",
        body: JSON.stringify(payload),
      });

      let msg = `${payload.length} Steward record(s) imported.`;
      if (skippedDupes.length) {
        msg += ` ${skippedDupes.length} row(s) skipped \u2014 same phone number as someone else in this file: ` +
          skippedDupes.map(d => `"${d.name}" (clashes with "${d.clashesWith}")`).join(", ") +
          `. Fix the phone number and re-upload just those rows.`;
      }
      setSuccess(msg);
      toast.success(skippedDupes.length ? "Import complete, with some rows skipped \u2014 see details." : "Import complete.");
      setRows([]);
      onDone?.();
    } catch (e) {
      if (/duplicate key value violates unique constraint/i.test(e.message || "")) {
        setErr(`${e.message} \u2014 this usually means two rows in your file share the same phone number, or this file overlaps with a Steward already in the system under a differently-formatted (but equivalent) phone number.`);
      } else {
        setErr(e.message);
      }
    }
    setLoading(false);
  };

  return (
    <div style={{ ...card, marginBottom: 20, border: `1px solid ${alpha(C.gold, 18.8)}` }}>
      <SH title="Bulk CSV Import \u2014 Stewards" icon={Upload} />
      <p style={{ fontSize: 13, color: C.textMuted, marginBottom: 12, lineHeight: 1.6 }}>
        Required column: <code style={{ background: C.bg, padding: "1px 5px", borderRadius: 4 }}>full_name</code>.
        Optional: phone, email, gender, dob, marital_status, life_stage,{" "}
        <code style={{ background: C.bg, padding: "1px 5px", borderRadius: 4 }}>department</code>,{" "}
        <code style={{ background: C.bg, padding: "1px 5px", borderRadius: 4 }}>position</code> membership_status, date_joined, house_address,
        nearest_landmark.
      </p>
      <Alert type="error"   msg={err}     onClose={() => setErr("")} />
      <Alert type="success" msg={success} onClose={() => setSuccess("")} />
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <button style={btn("ghost", { padding: "8px 12px", fontSize: 12 })}
          onClick={() => downloadCSVTemplate("envoys_stewards_import_template.csv", STEWARDS_TEMPLATE_HEADERS, STEWARDS_TEMPLATE_EXAMPLE)}>
          <Download size={13} />Download Template
        </button>
        <input ref={fileRef} type="file" accept=".csv" onChange={onFile} style={{ display: "none" }} />
        <button style={btn("outline", { color: C.goldDark, border: `1.5px solid ${C.gold}` })} onClick={() => fileRef.current.click()}>
          <Upload size={14} />Choose CSV File
        </button>
        {rows.length > 0 && (
          <>
            <span style={{ fontSize: 13, color: C.textSecondary }}>{rows.length} row(s) ready</span>
            <button style={btn("gold")} onClick={importAll} disabled={loading}>{loading ? "Importing\u2026" : `Import ${rows.length}`}</button>
          </>
        )}
      </div>
    </div>
  );
}

function StewardsCare({ currentUser, role, onViewProfile }) {
  const [stewards, setStewards]         = useState([]);
  const [lastCalledByKey, setLastCalled] = useState({});
  const [loading, setLoading]           = useState(true);
  const [err, setErr]                   = useState("");
  const [msg, setMsg]                   = useState("");
  const [search, setSearch]             = useState("");
  const [fStatus, setFStatus]           = useState("");
  const [fMarital, setFMarital]         = useState("");
  const [fLife, setFLife]               = useState("");
  const [fPosition, setFPosition]       = useState("");
  const [showImport, setShowImport]     = useState(false);
  const [quickName, setQuickName]       = useState("");
  const [quickPhone, setQuickPhone]     = useState("");
  const [quickDept, setQuickDept]       = useState("");
  const [quickPosition, setQuickPosition] = useState("Steward");
  const [savingQuick, setSavingQuick]   = useState(false);
  const [tick, setTick]                 = useState(0);
  const reload = () => setTick(t => t + 1);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        const [sw, logs] = await Promise.all([
          sb("stewards?select=*&order=created_at.desc&limit=3000"),
          sb("soul_call_logs?person_table=eq.stewards&select=person_id,call_date&order=call_date.asc").catch(() => []),
        ]);
        if (cancelled) return;
        const lc = {};
        (logs || []).forEach(l => {
          if (!lc[l.person_id] || l.call_date > lc[l.person_id]) lc[l.person_id] = l.call_date;
        });
        setStewards((sw || []).map(m => ({ ...m, _table: "stewards", category: "Steward" })));
        setLastCalled(lc);
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [tick]);

  const ageOf = (dob) => {
    if (!dob) return null;
    const [y, m, d] = String(dob).slice(0, 10).split("-").map(Number);
    if (!y) return null;
    const t = new Date();
    let a = t.getFullYear() - y;
    if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) a--;
    return a;
  };
  const dobDayMonth = (dob) => {
    if (!dob) return "\u2014";
    const [, m, d] = String(dob).slice(0, 10).split("-").map(Number);
    if (!m || !d) return "\u2014";
    return new Date(2000, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };

  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const total          = stewards.length;
  const activeCount    = stewards.filter(m => (m.membership_status || "Active") === "Active").length;
  const newThisMonth   = stewards.filter(m => ((m.date_joined || (m.created_at || "").slice(0, 10)) >= monthStart)).length;
  const leadershipCount = stewards.filter(m => (m.position || "Steward") !== "Steward").length;

  const filtered = stewards.filter(m => {
    if (fStatus   && (m.membership_status || "Active") !== fStatus) return false;
    if (fMarital  && m.marital_status !== fMarital) return false;
    if (fLife     && m.life_stage !== fLife) return false;
    if (fPosition && (m.position || "Steward") !== fPosition) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!m.full_name?.toLowerCase().includes(q) && !m.phone?.includes(search)) return false;
    }
    return true;
  });

  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const onSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };
  const SORT_GETTERS = {
    name: m => m.full_name?.toLowerCase(),
    phone: m => m.phone,
    email: m => m.email?.toLowerCase(),
    gender: m => m.gender,
    dob: m => m.dob,
    status: m => m.membership_status || "Active",
    department: m => m.department?.toLowerCase(),
    position: m => m.position?.toLowerCase(),
    lastCalled: m => lastCalledByKey[m.id] || null,
  };
  const sorted = sortKey ? genericSort(filtered, SORT_GETTERS[sortKey], sortDir) : filtered;

  const toggleQuickStatus = async (m) => {
    const next = (m.membership_status || "Active") === "Active" ? "Inactive" : "Active";
    try {
      await sb(`stewards?id=eq.${m.id}`, {
        method: "PATCH",
        body: JSON.stringify({ membership_status: next }),
      });
      toast.success(`${m.full_name} marked ${next}.`);
      reload();
    } catch (e) { toast.error(e.message); }
  };

  const addQuickSteward = async () => {
    if (!quickName.trim()) { toast.error("Full name is required."); return; }
    setSavingQuick(true);
    try {
      await sb("stewards", {
        method: "POST",
        body: JSON.stringify({
          full_name: quickName.trim(),
          phone: quickPhone.trim() || null,
          department: quickDept.trim() || null,
          position: quickPosition.trim() || "Steward",
        }),
      });
      setQuickName(""); setQuickPhone(""); setQuickDept(""); setQuickPosition("Steward");
      toast.success("Steward added.");
      reload();
    } catch (e) { toast.error(e.message); }
    setSavingQuick(false);
  };

  const GRID = "minmax(186px,1.3fr) 175px minmax(150px,1fr) 62px 74px 96px 130px 110px 110px";
  const headCell = {
    fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: "uppercase",
    letterSpacing: ".07em", fontFamily: F.head,
  };
  const stickyLeft = (bg, z = 2) => ({
    position: "sticky", left: 0, zIndex: z, background: bg,
    boxShadow: "2px 0 5px rgba(0,0,0,.06)", paddingLeft: 16,
    alignSelf: "stretch", display: "flex", alignItems: "center",
  });

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="Stewards Care"
        subtitle="Stewards & Leadership Registry"
        action={<button style={btn("ghost", { padding: "8px 10px" })} onClick={reload}><RefreshCw size={14} /></button>}
      />

      <div style={{ marginBottom: 20 }}><BirthdaysFromList people={stewards} /></div>

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total Stewards"      value={total}           icon={Shield}      accent={C.goldDark} />
        <StatCard label="Active Stewards"     value={activeCount}     icon={CheckCircle} accent={C.green}    />
        <StatCard label="New This Month"      value={newThisMonth}    icon={UserPlus}    accent={C.soul}     />
        <StatCard label="In Leadership Roles" value={leadershipCount} icon={Award}       accent={C.gold} />
      </div>

      <div className="stewards-quick-add" style={{ ...card, marginBottom: 20 }}>
        <SH title="Quick Add" icon={UserPlus} />
        <div className="g4 steward-quick-fields" style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr 1fr 1fr", gap: "0 16px" }}>
          <FieldInput label="Full Name" id="qsname" value={quickName} onChange={e => setQuickName(e.target.value)} placeholder="e.g. Ngozi Eze" />
          <FieldInput label="Phone" id="qsphone" value={quickPhone} onChange={e => setQuickPhone(e.target.value)} placeholder="Optional" />
          <FieldInput label="Department" id="qsdept" value={quickDept} onChange={e => setQuickDept(e.target.value)} placeholder="e.g. Ushering" />
          <FieldInput label="Position" id="qsposition" value={quickPosition} onChange={e => setQuickPosition(e.target.value)} placeholder="Steward, Team Lead, etc." />
        </div>
        <div className="steward-quick-actions" style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button style={btn("gold")} onClick={addQuickSteward} disabled={savingQuick}>
            <UserPlus size={14} />{savingQuick ? "Saving\u2026" : "Add Steward"}
          </button>
          <button style={btn("ghost", { padding: "9px 14px" })} onClick={() => setShowImport(s => !s)}>
            <Upload size={13} />{showImport ? "Hide Bulk Import" : "Bulk Import (CSV)"}
          </button>
        </div>
      </div>

      {showImport && <StewardsCSVImport currentUser={currentUser} onDone={() => { reload(); }} />}

      <div className="care-filterbar stewards-filterbar" style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.goldLight, borderRadius: 10, border: `1px solid ${alpha(C.gold, 18.8)}`,
      }}>
        <Filter className="care-filter-icon" size={14} color={C.goldDark} style={{ flexShrink: 0 }} />
        <select className="care-filter-select" value={fStatus} onChange={e => setFStatus(e.target.value)} style={{ ...inputBase, width: 170, cursor: "pointer" }}>
          <option value="">Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Travelled">Travelled</option>
        </select>
        <select className="care-filter-select" value={fMarital} onChange={e => setFMarital(e.target.value)} style={{ ...inputBase, width: 170, cursor: "pointer" }}>
          <option value="">Marital</option>
          <option value="Single">Single</option>
          <option value="Married">Married</option>
          <option value="Divorced">Divorced</option>
          <option value="Widowed">Widowed</option>
        </select>
        <select className="care-filter-select" value={fLife} onChange={e => setFLife(e.target.value)} style={{ ...inputBase, width: 170, cursor: "pointer" }}>
          <option value="">Life Stage</option>
          <option value="Student">Student</option>
          <option value="Employee">Employee</option>
          <option value="Business Owner">Business Owner</option>
        </select>
        <select className="care-filter-select" value={fPosition} onChange={e => setFPosition(e.target.value)} style={{ ...inputBase, width: 170, cursor: "pointer" }}>
          <option value="">All Positions</option>
          <option value="Steward">Steward Only</option>
          {[...new Set(stewards.map(s => s.position).filter(p => p && p !== "Steward"))].sort().map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        {(fStatus || fMarital || fLife || fPosition) && (
          <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })}
            onClick={() => { setFStatus(""); setFMarital(""); setFLife(""); setFPosition(""); }}>
            <X size={12} />Clear
          </button>
        )}
        <div className="care-filter-search" style={{ marginLeft: "auto", position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            style={{ ...inputBase, width: 200, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
      </div>

      <div className="stewards-mobile-sort">
        <label htmlFor="stewards-mobile-sort-select">Sort by</label>
        <select id="stewards-mobile-sort-select" value={sortKey || ""} onChange={e => { setSortKey(e.target.value || null); setSortDir("asc"); }}>
          <option value="">Default order</option>
          {[["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["gender", "Gender"], ["dob", "Date of birth"], ["status", "Membership status"], ["department", "Department"], ["position", "Position"], ["lastCalled", "Last called"]].map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <button type="button" aria-label={`Sort ${sortDir === "asc" ? "descending" : "ascending"}`} title={`Sort ${sortDir === "asc" ? "descending" : "ascending"}`} onClick={() => { if (!sortKey) setSortKey("name"); setSortDir(dir => dir === "asc" ? "desc" : "asc"); }}>
          <ArrowUpDown size={16} />
        </button>
      </div>

      <Alert type="error"   msg={err} onClose={() => setErr("")} />
      <Alert type="success" msg={msg} onClose={() => setMsg("")} />

      {loading ? <SkeletonList rows={6} /> : filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <Shield size={32} style={{ marginBottom: 10, opacity: .4 }} />
          <div style={{ fontWeight: 700, fontFamily: F.head }}>
            {stewards.length === 0
              ? "No Stewards yet \u2014 use Quick Add or Bulk Import (CSV) above."
              : "No Stewards match your filters."}
          </div>
        </div>
      ) : (
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          <div className="mc-scroll stewards-table-scroll" style={{ overflow: "auto", maxHeight: 600, padding: "0 16px" }}>
            <div className="stewards-table-header" style={{
              display: "grid", gridTemplateColumns: GRID, gap: 10, alignItems: "center",
              padding: "10px 16px", background: C.bg, borderBottom: `1px solid ${C.border}`,
              position: "sticky", top: 0, zIndex: 3, minWidth: 1190,
            }}>
              <SortableHead label="Name" sortKey="name" activeKey={sortKey} dir={sortDir} onSort={onSort} style={{ ...headCell, ...stickyLeft(C.bg, 4) }} />
              {[
                ["Phone", "phone"], ["Email", "email"], ["Gender", "gender"], ["DOB", "dob"],
                ["Status", "status"], ["Department", "department"], ["Position", "position"], ["Last Called", "lastCalled"],
              ].map(([label, key]) => (
                <SortableHead key={key} label={label} sortKey={key} activeKey={sortKey} dir={sortDir} onSort={onSort} style={headCell} />
              ))}
            </div>

            {sorted.map((m, i) => {
              const stm      = MC_STATUS_META[m.membership_status || "Active"] || MC_STATUS_META.Active;
              return (
                <div key={m.id} className="stewards-table-row" style={{
                  display: "grid", gridTemplateColumns: GRID, gap: 10, alignItems: "center",
                  padding: "10px 0", background: C.surface, minWidth: 1190,
                  borderBottom: i < sorted.length - 1 ? `1px solid ${C.border}` : "none",
                }}>
                  <div className="stewards-name-cell" style={stickyLeft(C.surface)}>
                    <div onClick={() => onViewProfile && onViewProfile(m)} style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, cursor: onViewProfile ? "pointer" : "default" }}>
                      <Avatar name={m.full_name} size={30} />
                      <div style={{
                        fontWeight: 600, fontSize: 13, fontFamily: F.head, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        color: onViewProfile ? C.soul : C.textPrimary, textDecoration: onViewProfile ? "underline" : "none", textDecorationColor: `${alpha(C.soul, 25.1)}`,
                      }}>
                        {m.full_name}
                      </div>
                    </div>
                  </div>
                  <div className="stewards-phone-cell" style={{ fontSize: 12 }}><PhoneLink phone={m.phone} withWhatsApp /></div>
                  <div style={{ fontSize: 12, color: C.textSecondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {m.email || <span style={{ color: C.textMuted }}>—</span>}
                  </div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{m.gender || "\u2014"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{dobDayMonth(m.dob)}</div>
                  <div className="stewards-status-cell">
                    <button className="status-toggle" onClick={() => toggleQuickStatus(m)} title="Click to toggle Active / Inactive"
                      style={{ ...badge(stm.color, stm.bg, { fontSize: 10 }), border: "none", cursor: "pointer" }}>
                      <span className="status-toggle-pill" style={badge(stm.color, stm.bg, { fontSize: 10 })}><span style={dot(stm.color)} />{m.membership_status || "Active"}</span>
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{m.department || <span style={{ color: C.textMuted }}>—</span>}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{m.position || "Steward"}</div>
                  <div style={{ fontSize: 12, color: lastCalledByKey[m.id] ? C.textSecondary : C.textMuted }}>
                    {lastCalledByKey[m.id] || "Never"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted }}>
          Showing <strong>{filtered.length}</strong> of <strong>{stewards.length}</strong> Steward{stewards.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

function MembersCare({ currentUser, role, onViewProfile }) {
  const isAdmin = role === "soulcareadmin" || role === "admin";
  const [members, setMembers]           = useState([]);
  const [lastCalledByKey, setLastCalled] = useState({});
  const [loading, setLoading]           = useState(true);
  const [err, setErr]                   = useState("");
  const [msg, setMsg]                   = useState("");
  const [search, setSearch]             = useState("");
  const [fStatus, setFStatus]           = useState("");
  const [fMarital, setFMarital]         = useState("");
  const [fLife, setFLife]               = useState("");
  const [showImport, setShowImport]     = useState(false);
  const [tick, setTick]                 = useState(0);
  const reload = () => setTick(t => t + 1);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        const [cm, logs] = await Promise.all([
          sb("church_members?select=*&order=created_at.desc&limit=3000"),
          sb("soul_call_logs?person_table=eq.church_members&select=person_id,call_date&order=call_date.asc").catch(() => []),
        ]);
        if (cancelled) return;
        const lc = {};
        (logs || []).forEach(l => {
          if (!lc[l.person_id] || l.call_date > lc[l.person_id]) lc[l.person_id] = l.call_date;
        });
        setMembers((cm || []).map(m => ({ ...m, _table: "church_members" })));
        setLastCalled(lc);
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [tick]);

  const ageOf = (dob) => {
    if (!dob) return null;
    const [y, m, d] = String(dob).slice(0, 10).split("-").map(Number);
    if (!y) return null;
    const t = new Date();
    let a = t.getFullYear() - y;
    if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) a--;
    return a;
  };
  const dobDayMonth = (dob) => {
    if (!dob) return "—";
    const [, m, d] = String(dob).slice(0, 10).split("-").map(Number);
    if (!m || !d) return "—";
    return new Date(2000, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  };

  const now = new Date();
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const total        = members.length;
  const activeCount  = members.filter(m => (m.membership_status || "Active") === "Active").length;
  const newThisMonth = members.filter(m => ((m.date_joined || (m.created_at || "").slice(0, 10)) >= monthStart)).length;
  const children     = members.filter(m => { const a = ageOf(m.dob); return a !== null && a < 18; }).length;

  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const onSort = (key) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = members.filter(m => {
    if (fStatus  && (m.membership_status || "Active") !== fStatus) return false;
    if (fMarital && m.marital_status !== fMarital) return false;
    if (fLife    && m.life_stage !== fLife) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!m.full_name?.toLowerCase().includes(q) && !m.phone?.includes(search)) return false;
    }
    return true;
  });
  const SORT_GETTERS = {
    name: m => m.full_name?.toLowerCase(),
    phone: m => m.phone,
    email: m => m.email?.toLowerCase(),
    gender: m => m.gender,
    dob: m => m.dob,
    category: m => m.category,
    status: m => m.membership_status || "Active",
    lastCalled: m => lastCalledByKey[m.id] || null,
  };
  const sorted = sortKey ? genericSort(filtered, SORT_GETTERS[sortKey], sortDir) : filtered;
  const { visibleCount, onScroll } = usePagedScroll(`${fStatus}|${fMarital}|${fLife}|${search}|${sortKey}|${sortDir}`, sorted.length, 15);
  const pageRows = sorted.slice(0, visibleCount);

  const toggleQuickStatus = async (m) => {
    const next = (m.membership_status || "Active") === "Active" ? "Inactive" : "Active";
    try {
      await sb(`church_members?id=eq.${m.id}`, {
        method: "PATCH",
        body: JSON.stringify({ membership_status: next }),
      });
      toast.success(`${m.full_name} marked ${next}.`);
      reload();
    } catch (e) { toast.error(e.message); }
  };

  const GRID = "minmax(186px,1.3fr) 175px minmax(150px,1fr) 62px 74px 92px 96px 110px";
  const headCell = {
    fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: "uppercase",
    letterSpacing: ".07em", fontFamily: F.head,
  };
  const stickyLeft = (bg, z = 2) => ({
    position: "sticky", left: 0, zIndex: z, background: bg,
    boxShadow: "2px 0 5px rgba(0,0,0,.06)", paddingLeft: 16,
    alignSelf: "stretch", display: "flex", alignItems: "center",
  });
  const stickyRight = (bg, z = 2) => ({
    position: "sticky", right: 0, zIndex: z, background: bg,
    boxShadow: "-2px 0 5px rgba(0,0,0,.06)", paddingRight: 16, paddingLeft: 6,
    alignSelf: "stretch", display: "flex", alignItems: "center",
  });

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="Members Care"
        subtitle="Members registry for consistent follow-up"
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {isAdmin && (
              <button style={btn("outline", { color: C.soul, border: `1.5px solid ${C.soul}` })} onClick={() => setShowImport(s => !s)}>
                <Upload size={14} />{showImport ? "Hide Import" : "Bulk Import"}
              </button>
            )}
            <button style={btn("ghost", { padding: "8px 10px" })} onClick={reload}><RefreshCw size={14} /></button>
          </div>
        } />

      {isAdmin && showImport && <MembersCareCSVImport currentUser={currentUser} onDone={reload} />}

      <div style={{ marginBottom: 20 }}><BirthdaysFromList people={members} /></div>

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total Members"           value={total}        icon={Users}    accent={C.soul}     />
        <StatCard label="Active Members"          value={activeCount}  icon={CheckCircle} accent={C.green} />
        <StatCard label="New Members This Month"  value={newThisMonth} icon={UserPlus} accent={C.green}    />
        <StatCard label="Children"                value={children}     icon={Heart}    accent={C.research}
          sub={children === 0 && total > 0 ? "Counted from recorded DOBs" : ""} />
      </div>

      {/* Filters */}
      <div className="care-filterbar members-filterbar" style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.soulLight, borderRadius: 10, border: `1px solid ${alpha(C.soul, 18.8)}`,
      }}>
        <Filter className="care-filter-icon" size={14} color={C.soul} style={{ flexShrink: 0 }} />
        <select className="care-filter-select" value={fStatus} onChange={e => setFStatus(e.target.value)} style={{ ...inputBase, width: 170, cursor: "pointer" }}>
          <option value="">Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Travelled">Travelled</option>
        </select>
        <select className="care-filter-select" value={fMarital} onChange={e => setFMarital(e.target.value)} style={{ ...inputBase, width: 170, cursor: "pointer" }}>
          <option value="">Marital</option>
          <option value="Single">Single</option>
          <option value="Married">Married</option>
          <option value="Divorced">Divorced</option>
          <option value="Widowed">Widowed</option>
        </select>
        <select className="care-filter-select" value={fLife} onChange={e => setFLife(e.target.value)} style={{ ...inputBase, width: 170, cursor: "pointer" }}>
          <option value="">Life Stage</option>
          <option value="Student">Student</option>
          <option value="Employee">Employee</option>
          <option value="Business Owner">Business Owner</option>
        </select>
        {(fStatus || fMarital || fLife) && (
          <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })}
            onClick={() => { setFStatus(""); setFMarital(""); setFLife(""); }}>
            <X size={12} />Clear
          </button>
        )}
        <div className="care-filter-search" style={{ marginLeft: "auto", position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            style={{ ...inputBase, width: 200, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
      </div>

      <Alert type="error"   msg={err} onClose={() => setErr("")} />
      <Alert type="success" msg={msg} onClose={() => setMsg("")} />

      {loading ? <SkeletonList rows={6} /> : filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <Users size={32} style={{ marginBottom: 10, opacity: .4 }} />
          <div style={{ fontWeight: 700, fontFamily: F.head }}>
            {members.length === 0 ? "No members yet — use Bulk Import to load the congregation." : "No members match your filters."}
          </div>
        </div>
      ) : (
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          <div className="mc-scroll" onScroll={onScroll} style={{ overflow: "auto", maxHeight: 600, padding: "0 16px" }}>

            {/* Sticky header */}
            <div className="members-table-header" style={{
              display: "grid", gridTemplateColumns: GRID, gap: 10, alignItems: "center",
              padding: "10px 16px", background: C.bg, borderBottom: `1px solid ${C.border}`,
              position: "sticky", top: 0, zIndex: 3, minWidth: 1010,
            }}>
              <SortableHead label="Name" sortKey="name" activeKey={sortKey} dir={sortDir} onSort={onSort} style={{ ...headCell, ...stickyLeft(C.bg, 4) }} />
              {[
                ["Phone", "phone"], ["Email", "email"], ["Gender", "gender"], ["DOB", "dob"],
                ["Category", "category"], ["Status", "status"], ["Last Called", "lastCalled"],
              ].map(([label, key]) => (
                <SortableHead key={key} label={label} sortKey={key} activeKey={sortKey} dir={sortDir} onSort={onSort} style={headCell} />
              ))}
            </div>

            {/* Rows */}
            {pageRows.map((m, i) => {
              const stm      = MC_STATUS_META[m.membership_status || "Active"] || MC_STATUS_META.Active;
              return (
                <div key={m.id} className="members-table-row" style={{
                  display: "grid", gridTemplateColumns: GRID, gap: 10, alignItems: "center",
                  padding: "10px 0", background: C.surface, minWidth: 1010,
                  borderBottom: i < pageRows.length - 1 ? `1px solid ${C.border}` : "none",
                }}>
                  <div className="members-name-cell" style={stickyLeft(C.surface)}>
                    <div onClick={() => onViewProfile && onViewProfile(m)} style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, cursor: onViewProfile ? "pointer" : "default" }}>
                      <Avatar name={m.full_name} size={30} />
                      <div style={{
                        fontWeight: 600, fontSize: 13, fontFamily: F.head, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        color: onViewProfile ? C.soul : C.textPrimary, textDecoration: onViewProfile ? "underline" : "none", textDecorationColor: `${alpha(C.soul, 25.1)}`,
                      }}>
                        {m.full_name}
                      </div>
                    </div>
                  </div>
                  <div className="members-phone-cell" style={{ fontSize: 12 }}><PhoneLink phone={m.phone} withWhatsApp /></div>
                  <div style={{ fontSize: 12, color: C.textSecondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {m.email || <span style={{ color: C.textMuted }}>—</span>}
                  </div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{m.gender || "—"}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{dobDayMonth(m.dob)}</div>
                  <div className="members-category-cell">
                    <span style={badge(
                      m.category === "Steward" ? C.goldDark : C.soul,
                      m.category === "Steward" ? C.goldLight : C.soulLight,
                      { fontSize: 10 }
                    )}>{m.category || "Member"}</span>
                  </div>
                  <div className="members-status-cell">
                    <button className="status-toggle" onClick={() => toggleQuickStatus(m)} title="Click to toggle Active / Inactive"
                      style={{ ...badge(stm.color, stm.bg, { fontSize: 10 }), border: "none", cursor: "pointer" }}>
                      <span className="status-toggle-pill" style={badge(stm.color, stm.bg, { fontSize: 10 })}><span style={dot(stm.color)} />{m.membership_status || "Active"}</span>
                    </button>
                  </div>
                  <div style={{ fontSize: 12, color: lastCalledByKey[m.id] ? C.textSecondary : C.textMuted }}>
                    {lastCalledByKey[m.id] || "Never"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <span>
            Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> member{filtered.length !== 1 ? "s" : ""} matching your filters (of {members.length} total)
          </span>
          {filtered.length > 10 && (
            <span>Name column stays pinned while scrolling</span>
          )}
        </div>
      )}
    </div>
  );
}

function CarePriorityList({ onViewProfile }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        const [inactiveMembers, inactiveStewards] = await Promise.all([
          sb("church_members?membership_status=eq.Inactive&order=full_name.asc&limit=1000"),
          sb("stewards?membership_status=eq.Inactive&order=full_name.asc&limit=1000"),
        ]);
        if (cancelled) return;
        const merged = [
          ...(inactiveMembers || []).map(m => ({ ...m, _table: "church_members" })),
          ...(inactiveStewards || []).map(m => ({ ...m, _table: "stewards", category: "Steward" })),
        ];
        setMembers(merged);
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = members
    .filter(m => !search || m.full_name?.toLowerCase().includes(search.toLowerCase()) || m.phone?.includes(search))
    .sort((a, b) => (a.full_name || "").localeCompare(b.full_name || ""));

  const totalInactive   = members.length;
  const stewardCount    = members.filter(m => m.category === "Steward").length;
  const memberCount     = totalInactive - stewardCount;

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Care Priority List" subtitle="Inactive Members and Stewards"
        action={
          <div style={{ position: "relative" }}>
            <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
            <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 200, paddingLeft: 30 }}  aria-label="Search records" />
          </div>
        } />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total Inactive"    value={totalInactive}   icon={AlertCircle} accent={C.danger} />
        <StatCard label="Inactive Members"  value={memberCount}     icon={Users}       accent={C.soul} />
        <StatCard label="Inactive Stewards" value={stewardCount}    icon={Shield}      accent={C.goldDark} />
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      {loading ? <SkeletonList rows={6} /> : filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <CheckCircle size={32} color={C.green} style={{ marginBottom: 10, opacity: .6 }} />
          <div style={{ fontWeight: 700, fontFamily: F.head }}>No one is currently marked Inactive.</div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.map(m => (
            <div key={m.id} {...lift} style={{
              ...card, padding: "12px 16px", display: "flex", justifyContent: "space-between",
              alignItems: "center", flexWrap: "wrap", gap: 12,
              borderLeft: `3px solid ${C.amber}`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Avatar name={m.full_name} size={40} />
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{m.full_name}</span>
                    <span style={badge(m.category === "Steward" ? C.goldDark : C.soul, m.category === "Steward" ? C.goldLight : C.soulLight, { fontSize: 10 })}>
                      {m.category || "Member"}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: C.textMuted }}><PhoneLink phone={m.phone} withWhatsApp /></div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button style={btn("soul", { padding: "6px 14px", fontSize: 12 })} onClick={() => onViewProfile(m)}>
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SOUL CARE CALLING SYSTEM — Assign Calls / Call Queue / My Assigned Calls
// Covers Stewards Care + Members Care only (never first-timers/VIPs, which
// stay on the Experience Team's separate 3-week pipeline).
// ─────────────────────────────────────────────────────────────────────────────

const SC_CALL_STATUS_META = {
  "Reached":             { color: C.green,  bg: C.greenLight  },
  "No Answer":           { color: C.amber,  bg: C.amberLight  },
  "Call Back Requested": { color: C.blue,   bg: C.blueLight   },
  "Wrong Number":        { color: C.danger, bg: C.dangerLight },
};

// useSoulCallData — merges Stewards + Members into one list, each row
// carrying its current assignment (if any) and its last-called date, derived
// from the most recent soul_call_logs row for that person.
function useSoulCallData() {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr]         = useState("");
  const [tick, setTick]       = useState(0);
  const reload = useCallback(() => setTick(t => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        const [stewards, members, assignments, logs] = await Promise.all([
          sb("stewards?select=id,full_name,phone,gender,marital_status,life_stage,position,membership_status&order=full_name.asc&limit=3000"),
          sb("church_members?select=id,full_name,phone,gender,marital_status,life_stage,membership_status&order=full_name.asc&limit=3000"),
          sb("soul_call_assignments?select=*").catch(() => []),
          sb("soul_call_logs?select=person_table,person_id,call_date,call_status&order=call_date.asc").catch(() => []),
        ]);

        const asgMap = {};
        (assignments || []).forEach(a => { asgMap[`${a.person_table}:${a.person_id}`] = a; });

        const lastCalledMap = {};
        const lastStatusMap = {};
        const callCountMap  = {};
        (logs || []).forEach(l => {
          const k = `${l.person_table}:${l.person_id}`;
          if (!lastCalledMap[k] || l.call_date >= lastCalledMap[k]) {
            lastCalledMap[k] = l.call_date;
            lastStatusMap[k] = l.call_status;
          }
          callCountMap[k] = (callCountMap[k] || 0) + 1;
        });

        const merged = [
          ...(stewards || []).map(m => ({ ...m, _table: "stewards", category: "Steward" })),
          ...(members  || []).map(m => ({ ...m, _table: "church_members", category: "Member" })),
        ].map(m => {
          const k = `${m._table}:${m.id}`;
          return {
            ...m,
            assignment: asgMap[k] || null,
            lastCalled: lastCalledMap[k] || null,
            lastStatus: lastStatusMap[k] || null,
            callCount:  callCountMap[k] || 0,
          };
        });

        if (!cancelled) setData(merged);
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [tick]);

  return { data, loading, err, reload };
}

// Ascending by last-called date, "never called" (null) ranked first — the
// same fairness ordering used by Care Priority List, so the longest-
// neglected contacts always surface to the top regardless of who's assigned.
function sortByCallPriority(rows) {
  return [...rows].sort((a, b) => {
    if (!a.lastCalled && !b.lastCalled) return (a.full_name || "").localeCompare(b.full_name || "");
    if (!a.lastCalled) return -1;
    if (!b.lastCalled) return 1;
    return a.lastCalled < b.lastCalled ? -1 : a.lastCalled > b.lastCalled ? 1 : 0;
  });
}

// genericSort — shared column-sort used by Members Care / Stewards Care tables.
// `getter` pulls the comparable value for a row; null/undefined always sort last
// regardless of direction, since an empty cell isn't meaningfully "less than".
function genericSort(rows, getter, dir) {
  const withVal = rows.map(r => ({ r, v: getter(r) }));
  withVal.sort((a, b) => {
    const av = a.v, bv = b.v;
    if (av === null || av === undefined || av === "") return 1;
    if (bv === null || bv === undefined || bv === "") return -1;
    if (av < bv) return dir === "asc" ? -1 : 1;
    if (av > bv) return dir === "asc" ? 1 : -1;
    return 0;
  });
  return withVal.map(x => x.r);
}

// SortableHead — a headCell that toggles asc/desc on click and shows a small
// arrow when it's the active sort column.
function SortableHead({ label, sortKey, activeKey, dir, onSort, style }) {
  const active = activeKey === sortKey;
  return (
    <div onClick={() => onSort(sortKey)} style={{
      ...style, cursor: "pointer", userSelect: "none",
      display: "flex", alignItems: "center", gap: 3,
      color: active ? C.textSecondary : style.color,
    }}>
      {label}
      <span style={{ fontSize: 9, opacity: active ? 1 : .25 }}>{active && dir === "desc" ? "▼" : "▲"}</span>
    </div>
  );
}

function daysSince(dateStr) {
  if (!dateStr) return null;
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

// scPersonDetailLine — "Male · Married · Employee · Team Lead" style summary
// used on every Soul Care calling row so callers know who they're speaking to
// before dialing. Position only shown for stewards who hold a role other
// than plain "Steward".
function scPersonDetailLine(r) {
  const parts = [r.gender, r.marital_status, r.life_stage].filter(Boolean);
  if (r._table === "stewards" && r.position && r.position !== "Steward") {
    parts.push(r.position);
  }
  return parts.join(" · ");
}

// CategoryToggle — Stewards / Members segmented switch, shared by all three
// Soul Care calling pages.
function CategoryToggle({ value, onChange, counts }) {
  return (
        <div className="sc-category-toggle" style={{ display: "inline-flex", borderRadius: 10, border: `1.5px solid ${C.border}`, overflow: "hidden" }}>
      {["Steward", "Member"].map(cat => (
        <button key={cat} onClick={() => onChange(cat)}
          style={{
            padding: "8px 18px", fontSize: 13, fontWeight: 700, fontFamily: F.head, cursor: "pointer",
            border: "none", background: value === cat ? C.soul : C.surface,
            color: value === cat ? "#fff" : C.textSecondary,
          }}>
          {cat === "Steward" ? "Stewards" : "Members"}{counts ? ` (${counts[cat] || 0})` : ""}
        </button>
      ))}
    </div>
  );
}

// LogSoulCallForm — records a call outcome for one person, updates their
// Last Called date, and optionally flags the case for pastoral attention.
function LogSoulCallForm({ person, loggedBy, onCancel, onDone }) {
  const [status, setStatus] = useState("Reached");
  const [notes, setNotes]   = useState("");
  const [flag, setFlag]     = useState(false);
  const [flagReason, setFlagReason] = useState("");
  const [visitAvailability, setVisitAvailability] = useState(null);
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr]       = useState("");

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingHistory(true);
      try {
        const logs = await sb(`soul_call_logs?person_table=eq.${person._table}&person_id=eq.${person.id}&select=*&order=call_date.desc,created_at.desc&limit=5`);
        if (!cancelled) setHistory(logs || []);
      } catch { if (!cancelled) setHistory([]); }
      if (!cancelled) setLoadingHistory(false);
    })();
    return () => { cancelled = true; };
  }, [person._table, person.id]);

  const submit = async () => {
    if (flag && !flagReason.trim()) { setErr("Describe the reason for flagging."); return; }
    setSaving(true); setErr("");
    try {
      await sb("soul_call_logs", {
        method: "POST",
        body: JSON.stringify({
          person_table: person._table,
          person_id: String(person.id),
          called_by: loggedBy || null,
          call_status: status,
          notes: notes.trim() || null,
          flagged_for_pastoral: flag,
          flag_reason: flag ? flagReason.trim() : null,
          visitation_availability: visitAvailability,
          visitation_date: visitAvailability === "Available" ? (visitDate || null) : null,
          visitation_time: visitAvailability === "Available" ? (visitTime || null) : null,
        }),
      });
      toast.success(`Call logged for ${person.full_name}.`);
      onDone?.();
    } catch (e) { setErr(e.message); }
    setSaving(false);
  };

  return (
    <div className="page-enter">
      <PageHeader title={`Log Call — ${person.full_name}`}
        subtitle={`${person.category} · ${person.phone || "No phone on file"}`}
        action={<button style={btn("ghost")} onClick={onCancel}><ArrowLeft size={14} />Back</button>} />

      <div style={{ maxWidth: 560, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.textSecondary, fontFamily: F.head }}>Before you call — recent history</div>
          {history.length >= 5 && <span style={{ fontSize: 11, color: C.textMuted }}>showing last 5</span>}
        </div>
        {loadingHistory ? <SkeletonList rows={2} /> : history.length === 0 ? (
          <div style={{ ...card, padding: "14px 16px", color: C.textMuted, fontSize: 13 }}>
            No previous calls on record — this will be the first.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {history.map(h => {
              const sm = SC_CALL_STATUS_META[h.call_status] || { color: C.textMuted, bg: C.bg };
              return (
                <div key={h.id} style={{ ...card, padding: "10px 14px", borderLeft: `3px solid ${sm.color}` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: (h.notes || h.flag_reason || h.visitation_date) ? 4 : 0 }}>
                    <span style={badge(sm.color, sm.bg, { fontSize: 10 })}>{h.call_status}</span>
                    <span style={{ fontSize: 12, color: C.textSecondary }}>{h.call_date}</span>
                    <span style={{ fontSize: 11, color: C.textMuted }}>· by {h.called_by || "—"}</span>
                    {h.flagged_for_pastoral && <span style={badge(C.flag, C.flagLight, { fontSize: 10 })}><Flag size={9} />Flagged</span>}
                    {h.visitation_availability && (
                      <span style={badge(h.visitation_availability === "Available" ? C.green : C.textMuted, h.visitation_availability === "Available" ? C.greenLight : C.bg, { fontSize: 10 })}>
                        Visit: {h.visitation_availability}
                      </span>
                    )}
                  </div>
                  {h.visitation_availability === "Available" && (h.visitation_date || h.visitation_time) && (
                    <div style={{ fontSize: 12, color: C.green, marginBottom: 4 }}>
                      <Calendar size={10} style={{ verticalAlign: "middle", marginRight: 3 }} />
                      Proposed: {h.visitation_date || "date TBC"}{h.visitation_time ? ` at ${h.visitation_time.slice(0, 5)}` : ""}
                    </div>
                  )}
                  {h.flag_reason && <div style={{ fontSize: 12, color: C.flag, marginBottom: 4 }}><strong>Flagged:</strong> {h.flag_reason}</div>}
                  {h.notes && <div style={{ fontSize: 12, color: C.textSecondary, lineHeight: 1.45 }}>{h.notes}</div>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ ...card, maxWidth: 560 }}>
        <Alert type="error" msg={err} onClose={() => setErr("")} />
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginBottom: 6 }}>Call Status</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {Object.keys(SC_CALL_STATUS_META).map(s => {
              const sm = SC_CALL_STATUS_META[s];
              return (
                <button key={s} onClick={() => setStatus(s)}
                  style={{
                    padding: "8px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    border: `1.5px solid ${status === s ? sm.color : C.border}`,
                    background: status === s ? sm.color : C.surface,
                    color: status === s ? "#fff" : C.textSecondary,
                  }}>
                  {s}
                </button>
              );
            })}
          </div>
        </div>
        <FieldInput label="Notes (optional)" id="sc-call-notes" type="textarea"
          value={notes} onChange={e => setNotes(e.target.value)} placeholder="Prayer requests, welfare notes, anything worth remembering…" />

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginBottom: 6 }}>
            Open to a visit from the Visitation Team? <span style={{ fontWeight: 400, color: C.textMuted }}>(optional)</span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["Available", "Unavailable"].map(v => (
              <button key={v} onClick={() => setVisitAvailability(cur => cur === v ? null : v)}
                style={{
                  padding: "8px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
                  border: `1.5px solid ${visitAvailability === v ? (v === "Available" ? C.green : C.textMuted) : C.border}`,
                  background: visitAvailability === v ? (v === "Available" ? C.green : C.textMuted) : C.surface,
                  color: visitAvailability === v ? "#fff" : C.textSecondary,
                }}>
                {v}
              </button>
            ))}
          </div>
          {visitAvailability === "Available" && (
            <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>Preferred date</div>
                <input type="date" value={visitDate} onChange={e => setVisitDate(e.target.value)} style={inputBase} />
              </div>
              <div style={{ flex: 1, minWidth: 140 }}>
                <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>Preferred time</div>
                <input type="time" value={visitTime} onChange={e => setVisitTime(e.target.value)} style={inputBase} />
              </div>
            </div>
          )}
        </div>

        <div style={{
          background: C.flagLight, border: `1px solid #FECACA`,
          borderRadius: 10, padding: "16px", marginBottom: 14,
        }}>
          <div style={{
            fontWeight: 700, fontSize: 13, fontFamily: F.head, color: C.flag, marginBottom: 10,
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <Flag size={13} />Flag for Pastoral Team
          </div>
          <FieldInput label="Flag this person for Pastoral Team attention" id="sc-fp" type="toggle"
            value={flag} onChange={setFlag}
            hint="Use this if the person raised a concern, prayer request, or needs pastoral follow-up" />
          {flag && (
            <FieldInput label="Reason for flagging" id="sc-fr" type="textarea" required
              value={flagReason} onChange={e => setFlagReason(e.target.value)}
              placeholder="Describe the concern that needs pastoral attention…" />
          )}
        </div>

        <button style={{ ...btn("soul"), width: "100%" }} onClick={submit} disabled={saving}>
          {saving ? "Saving…" : "Save Call Log"}
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AssignSoulCalls — soulcareadmin only. Bulk/individual assignment of
// Stewards + Members to Soul Care team members for calling.
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// AvailableForVisitation — a clean handoff list for the church's Visitation
// Team: everyone whose most recent call within the selected period recorded
// a visitation-availability answer. Soul Care doesn't visit anyone here —
// this just filters and exports the names for a different team to act on.
// ─────────────────────────────────────────────────────────────────────────────

function AvailableForVisitation() {
  const [logs, setLogs]     = useState([]);
  const [stewards, setStewards] = useState([]);
  const [members, setMembers]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [err, setErr]           = useState("");
  const [category, setCategory] = useState("Steward");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const [decisionFilter, setDecisionFilter] = useState("Available");
  const [search, setSearch]     = useState("");
  const [selected, setSelected] = useState(new Set());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        const [lg, sw, cm] = await Promise.all([
          sb("soul_call_logs?visitation_availability=not.is.null&select=*&order=call_date.asc"),
          sb("stewards?select=id,full_name,phone"),
          sb("church_members?select=id,full_name,phone"),
        ]);
        if (!cancelled) { setLogs(lg || []); setStewards(sw || []); setMembers(cm || []); }
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const table = category === "Steward" ? "stewards" : "church_members";
  const personMap = {};
  (category === "Steward" ? stewards : members).forEach(p => { personMap[String(p.id)] = p; });

  const periodLogs = logs.filter(l => {
    if (l.person_table !== table) return false;
    if (dateFrom && l.call_date < dateFrom) return false;
    if (dateTo && l.call_date > dateTo) return false;
    return true;
  });

  // One row per person — their most recent recorded decision within the period.
  const latestByPerson = {};
  periodLogs.forEach(l => {
    const k = l.person_id;
    if (!latestByPerson[k] || l.call_date >= latestByPerson[k].call_date) latestByPerson[k] = l;
  });
  const rows = Object.values(latestByPerson)
    .map(l => ({ ...l, person: personMap[String(l.person_id)] || {} }))
    .filter(r => r.person.full_name)
    .filter(r => decisionFilter === "All" || r.visitation_availability === decisionFilter)
    .filter(r => !search || r.person.full_name?.toLowerCase().includes(search.toLowerCase()) || r.person.phone?.includes(search))
    .sort((a, b) => (a.person.full_name || "").localeCompare(b.person.full_name || ""));

  const availableCount   = Object.values(latestByPerson).filter(l => l.visitation_availability === "Available").length;
  const unavailableCount = Object.values(latestByPerson).filter(l => l.visitation_availability === "Unavailable").length;

  const allIds = rows.map(r => r.id);
  const allSelected = allIds.length > 0 && allIds.every(id => selected.has(id));
  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected(prev => {
    const n = new Set(prev);
    allIds.forEach(id => allSelected ? n.delete(id) : n.add(id));
    return n;
  });
  const selectedCount = rows.filter(r => selected.has(r.id)).length;

  const downloadCSV = () => {
    const toExport = rows.filter(r => selected.has(r.id));
    if (!toExport.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Full Name", "Phone", "Category", "Decision", "Proposed Visit Date", "Proposed Visit Time", "Date Recorded", "Notes"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => [
        escape(r.person.full_name), escape(r.person.phone), escape(category),
        escape(r.visitation_availability), escape(r.visitation_date), escape(r.visitation_time?.slice(0, 5)),
        escape(r.call_date), escape(r.notes),
      ].join(",")),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `visitation_availability_${category.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Available for Visitation" subtitle="Handoff list for the church's Visitation Team"
        action={
          <div style={{ position: "relative" }}>
            <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
            <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 180, paddingLeft: 30 }}  aria-label="Search records" />
          </div>
        } />

      <div style={{ marginBottom: 20 }}>
        <CategoryToggle value={category} onChange={setCategory} counts={{
          Steward: logs.filter(l => l.person_table === "stewards").length,
          Member:  logs.filter(l => l.person_table === "church_members").length,
        }} />
      </div>

      <SCDateFilterBar dateFrom={dateFrom} setDateFrom={setDateFrom} dateTo={dateTo} setDateTo={setDateTo}
        label="Filter by date recorded:" />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12, margin: "20px 0 16px" }}>
        <StatCard label="Available" value={availableCount} icon={CheckCircle} accent={C.green} />
        <StatCard label="Unavailable" value={unavailableCount} icon={X} accent={C.textMuted} />
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {["Available", "Unavailable", "All"].map(k => (
          <button key={k} onClick={() => setDecisionFilter(k)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: decisionFilter === k ? C.green : C.bg, color: decisionFilter === k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${decisionFilter === k ? C.green : C.border}`,
          }}>{k}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16, flexWrap: "wrap" }}>
        <button onClick={toggleAll} style={{
          padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
          background: C.bg, color: C.textSecondary, border: `1.5px solid ${C.border}`,
        }}>
          {allSelected ? "Deselect All" : "Select All"}
        </button>
        <button style={{ ...btn("gold", { padding: "6px 14px", fontSize: 12 }), opacity: selectedCount === 0 ? .5 : 1 }}
          onClick={downloadCSV} disabled={selectedCount === 0}>
          <Download size={13} />Download {selectedCount > 0 ? `(${selectedCount})` : ""}
        </button>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />
      {loading ? <SkeletonList rows={6} /> : rows.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <Users size={28} style={{ marginBottom: 8, opacity: .4 }} />
          <div style={{ fontWeight: 600, fontFamily: F.head }}>No records for this filter yet.</div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {rows.map(r => (
            <div key={r.id} style={{
              ...card, padding: "12px 16px", display: "flex", justifyContent: "space-between",
              alignItems: "center", flexWrap: "wrap", gap: 10,
              borderLeft: `3px solid ${r.visitation_availability === "Available" ? C.green : C.textMuted}`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleRow(r.id)}
                  style={{ width: 16, height: 16, cursor: "pointer", flexShrink: 0 }} />
                <Avatar name={r.person.full_name} size={36} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{r.person.full_name}</div>
                  <div style={{ fontSize: 12, color: C.textMuted }}><PhoneLink phone={r.person.phone} withWhatsApp /></div>
                  {r.visitation_availability === "Available" && (r.visitation_date || r.visitation_time) && (
                    <div style={{ fontSize: 12, color: C.green, marginTop: 2 }}>
                      <Calendar size={11} style={{ verticalAlign: "middle", marginRight: 3 }} />
                      Proposed: {r.visitation_date || "date TBC"}{r.visitation_time ? ` at ${r.visitation_time.slice(0, 5)}` : ""}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={badge(r.visitation_availability === "Available" ? C.green : C.textMuted, r.visitation_availability === "Available" ? C.greenLight : C.bg, { fontSize: 11 })}>
                  {r.visitation_availability}
                </span>
                <span style={{ fontSize: 12, color: C.textMuted }}>{r.call_date}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


function AssignSoulCalls({ currentUser, onViewProfile }) {
  const { data, loading, err, reload } = useSoulCallData();
  const { options: teamOptions, loading: teamLoading } = useRoleUsers("soulcare");

  const [category, setCategory]           = useState("Steward");
  const [selectedMember, setSelectedMember] = useState("");
  const [search, setSearch]               = useState("");
  const [filter, setFilter]               = useState("unassigned");
  const [saving, setSaving]               = useState(false);
  const [msg, setMsg]                     = useState("");
  const [msgType, setMsgType]             = useState("success");
  const [pendingAssign, setPendingAssign] = useState({});
  const [selected, setSelected] = useState(new Set());

  const byCategory = data.filter(r => r.category === category);
  const filtered = sortByCallPriority(byCategory.filter(r => {
    const matchSearch = !search ||
      r.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.phone?.includes(search);
    if (filter === "unassigned") return matchSearch && !r.assignment;
    if (filter === "assigned")   return matchSearch && !!r.assignment;
    return matchSearch;
  }));
  const { visibleCount, onScroll } = usePagedScroll(`${category}|${search}|${filter}`, filtered.length, 10);

  const assignedCount   = byCategory.filter(r => !!r.assignment).length;
  const unassignedCount = byCategory.filter(r => !r.assignment).length;

    const selectedCount   = filtered.filter(r => selected.has(r.id)).length;

  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const visibleIds = filtered.slice(0, visibleCount).map(r => r.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every(id => selected.has(id));
  const toggleSelectAll = () => setSelected(prev => {
    const n = new Set(prev);
    visibleIds.forEach(id => allVisibleSelected ? n.delete(id) : n.add(id));
    return n;
  });

  const bulkAssign = async () => {
  if (!selectedMember) { setMsg("Select a team member first."); setMsgType("warn"); return; }
  const targets = selectedCount > 0
    ? byCategory.filter(r => selected.has(r.id))
    : byCategory.filter(r => !r.assignment);
  if (!targets.length) { setMsg("No contacts to assign."); setMsgType("warn"); return; }
  setSaving(true); setMsg("");
  try {
    const payload = targets.map(r => ({
      person_table: r._table, person_id: String(r.id),
      assigned_to: selectedMember, assigned_by: currentUser,
    }));
    for (let i = 0; i < payload.length; i += 50) {
      await sb("soul_call_assignments", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=representation",
        body: JSON.stringify(payload.slice(i, i + 50)),
      });
    }
    setMsg(`${targets.length} ${category.toLowerCase()}${targets.length !== 1 ? "s" : ""} assigned to ${selectedMember}.`);
    setMsgType("success");
    setSelected(new Set());
    reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const saveAssignment = async (person) => {
    const member = pendingAssign[person.id];
    if (!member) return;
    setSaving(true);
    try {
      if (person.assignment) {
        await sb(`soul_call_assignments?id=eq.${person.assignment.id}`, {
          method: "PATCH",
          body: JSON.stringify({ assigned_to: member, assigned_by: currentUser }),
        });
      } else {
        await sb("soul_call_assignments", {
          method: "POST",
          body: JSON.stringify({ person_table: person._table, person_id: String(person.id), assigned_to: member, assigned_by: currentUser }),
        });
      }
      setPendingAssign(p => { const n = { ...p }; delete n[person.id]; return n; });
      setMsg(`Assigned to ${member}.`); setMsgType("success"); reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const removeAssignment = async (asgId) => {
    setSaving(true);
    try {
      await sb(`soul_call_assignments?id=eq.${asgId}`, { method: "DELETE", prefer: "return=minimal" });
      setMsg("Assignment removed."); setMsgType("success"); reload();
    } catch (e) { setMsg(e.message); setMsgType("error"); }
    setSaving(false);
  };

  const tabs = [
    { k: "unassigned", label: "Unassigned", count: unassignedCount, col: C.gold  },
    { k: "assigned",   label: "Assigned",   count: assignedCount,   col: C.green },
    { k: "all",        label: "All",        count: byCategory.length, col: C.textMuted },
  ];

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Assign Calls" subtitle="Allocate Stewards and Members to Soul Care team members for calling" />

      <div style={{ marginBottom: 20 }}>
                <CategoryToggle value={category} onChange={c => { setCategory(c); setSelected(new Set()); }} counts={{
          Steward: data.filter(r => r.category === "Steward").length,
          Member:  data.filter(r => r.category === "Member").length,
        }} />
      </div>

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label={`Total ${category === "Steward" ? "Stewards" : "Members"}`} value={byCategory.length} icon={Users}     accent={C.green}    />
        <StatCard label="Assigned"    value={assignedCount}   icon={UserCheck}   accent={C.greenMid} />
        <StatCard label="Unassigned"  value={unassignedCount} icon={AlertCircle} accent={C.gold}
          sub={unassignedCount > 0 ? "Need assignment" : "All assigned"} />
      </div>

      <div style={{ ...card, marginBottom: 20, padding: "1rem 1.25rem", background: C.blueLight, border: `1px solid ${alpha(C.blue, 13.3)}` }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.blue, marginBottom: 10, fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em", display: "flex", alignItems: "center", gap: 5 }}>
          <Zap size={11} />Bulk Assignment
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 5 }}>
              {selectedCount > 0
                ? <>Assign <strong>{selectedCount}</strong> selected {category === "Steward" ? "steward" : "member"}{selectedCount !== 1 ? "s" : ""} to:</>
                : <>Assign all <strong>{unassignedCount}</strong> unassigned {category === "Steward" ? "stewards" : "members"} to:</>}
            </div>
            {teamLoading ? (
              <div style={{ ...inputBase, color: C.textMuted }}>Loading…</div>
            ) : (
              <select value={selectedMember} onChange={e => setSelectedMember(e.target.value)} style={{ ...inputBase, cursor: "pointer" }}>
                <option value="">Select Caller</option>
                {teamOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            )}
          </div>
          <button style={{ ...btn("primary", { background: C.blue }), opacity: (!selectedMember || (selectedCount === 0 && unassignedCount === 0)) ? .5 : 1 }}
            onClick={bulkAssign} disabled={saving || !selectedMember || (selectedCount === 0 && unassignedCount === 0)}>
            <Zap size={14} />{selectedCount > 0 ? `Assign (${selectedCount})` : "Assign All"}
          </button>
        </div>
      </div>

      <Alert type={msgType === "error" ? "error" : msgType === "warn" ? "warn" : "success"} msg={msg} onClose={() => setMsg("")} />
      <Alert type="error" msg={err} onClose={() => {}} />

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
        {tabs.map(t => (
          <button key={t.k} onClick={() => setFilter(t.k)}
            style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
              background: filter === t.k ? t.col : C.bg, color: filter === t.k ? "#fff" : C.textSecondary,
              border: `1.5px solid ${filter === t.k ? t.col : C.border}`,
            }}>
            {t.label} <span style={{ opacity: .8 }}>({t.count})</span>
          </button>
        ))}
        <button onClick={toggleSelectAll} style={{
          padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
          background: C.bg, color: C.textSecondary, border: `1.5px solid ${C.border}`,
        }}>
          {allVisibleSelected ? "Deselect All" : "Select All"}
        </button>
        <div style={{ position: "relative", marginLeft: "auto" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 200, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
      </div>

      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
          <div style={{ display: "grid", gap: 8 }}>
            {filtered.slice(0, visibleCount).map(r => {
              const ds = daysSince(r.lastCalled);
              return (
                <div key={r.id} style={{ ...card, padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                    <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleRow(r.id)}
                      style={{ width: 16, height: 16, cursor: "pointer", flexShrink: 0 }} />
                    <Avatar name={r.full_name} size={36} />
                    <div style={{ minWidth: 0 }}>
                      <div onClick={() => onViewProfile && onViewProfile(r)} style={{
                        fontWeight: 700, fontSize: 14, fontFamily: F.head, cursor: onViewProfile ? "pointer" : "default",
                        color: onViewProfile ? C.soul : C.textPrimary, textDecoration: onViewProfile ? "underline" : "none", textDecorationColor: `${alpha(C.soul, 25.1)}`,
                      }}>{r.full_name}</div>
                      <div style={{ fontSize: 12, color: C.textMuted }}><PhoneLink phone={r.phone} withWhatsApp /></div>
                      {scPersonDetailLine(r) && (
                        <div style={{ fontSize: 11, color: C.textMuted, marginTop: 1 }}>{scPersonDetailLine(r)}</div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={badge(ds === null ? C.flag : ds > 30 ? C.danger : C.textMuted, ds === null ? C.flagLight : ds > 30 ? C.dangerLight : C.bg, { fontSize: 11 })}>
                      {ds === null ? "Never called" : `${ds}d since last call`}
                    </span>
                    {r.assignment ? (
                      <>
                        <span style={badge(C.green, C.greenLight, { fontSize: 11 })}><UserCheck size={10} />{r.assignment.assigned_to}</span>
                        <button style={btn("ghost", { padding: "5px 10px", fontSize: 11 })} onClick={() => removeAssignment(r.assignment.id)}>Remove</button>
                      </>
                    ) : (
                      <>
                        <select value={pendingAssign[r.id] || ""} onChange={e => setPendingAssign(p => ({ ...p, [r.id]: e.target.value }))}
                          style={{ ...inputBase, padding: "5px 9px", fontSize: 12, width: 160 }}>
                          <option value="">Select Caller</option>
                          {teamOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                        <button style={btn("soul", { padding: "5px 12px", fontSize: 11 })}
                          onClick={() => saveAssignment(r)} disabled={!pendingAssign[r.id] || saving}>
                          Save
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div style={{ ...card, textAlign: "center", padding: "2.5rem", color: C.textMuted }}>
                Nothing here.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// SoulCallQueue — shared by "Call Queue" (soulcareadmin, sees everyone) and
// "My Assigned Calls" (soulcare, sees only their own assignments). Ranked by
// call priority (longest-since-called first) within whichever category the
// toggle is set to.
// ─────────────────────────────────────────────────────────────────────────────

function SoulCallQueue({ currentUser, currentUserRole = "soulcare", onLogCall, onViewProfile }) {
  const { data, loading, err, reload } = useSoulCallData();
  const [category, setCategory] = useState("Steward");
  const [search, setSearch]     = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const isAdmin = currentUserRole === "soulcareadmin" || currentUserRole === "admin";

  const byCategory = data.filter(r => r.category === category);
  const visible = isAdmin ? byCategory : byCategory.filter(r => r.assignment?.assigned_to === currentUser);
  const searched = visible.filter(r =>
    !search || r.full_name?.toLowerCase().includes(search.toLowerCase()) || r.phone?.includes(search)
  );
  const byStatus = searched.filter(r => {
    if (statusFilter === "all") return true;
    if (statusFilter === "never") return !r.lastStatus;
    return r.lastStatus === statusFilter;
  });
  const ranked = sortByCallPriority(byStatus);
  const { visibleCount, onScroll } = usePagedScroll(`${category}|${search}|${statusFilter}|${isAdmin}`, ranked.length, 10);

  const neverCalled = searched.filter(r => !r.lastCalled).length;
  const overdue30   = searched.filter(r => { const d = daysSince(r.lastCalled); return d !== null && d > 30; }).length;

  const statusTabs = [
    { k: "all",   label: "All",   count: searched.length },
    { k: "never", label: "Never Called", count: searched.filter(r => !r.lastStatus).length },
    ...Object.keys(SC_CALL_STATUS_META).map(s => ({
      k: s, label: s, count: searched.filter(r => r.lastStatus === s).length,
    })),
  ];

  return (
    <div className="page-enter sc-call-queue">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title={isAdmin ? "Call Queue" : "My Assigned Calls"}
        action={
          <div className="sc-call-search-wrap" style={{ position: "relative" }}>
            <Search className="sc-call-search-icon" size={16} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
            <input className="sc-call-search" value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 180, paddingLeft: 30 }}  aria-label="Search records" />
          </div>
        } />

      <div className="sc-category-wrap" style={{ marginBottom: 20 }}>
        <CategoryToggle value={category} onChange={setCategory} counts={{
          Steward: (isAdmin ? data : data.filter(r => r.assignment?.assigned_to === currentUser)).filter(r => r.category === "Steward").length,
          Member:  (isAdmin ? data : data.filter(r => r.assignment?.assigned_to === currentUser)).filter(r => r.category === "Member").length,
        }} />
      </div>

      <div className="g4 sc-call-stats" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total" value={searched.length} icon={Users}  accent={C.green} />
        <StatCard label="Never called"  value={neverCalled} icon={AlertCircle} accent={C.flag} />
        <StatCard label="30+ days" value={overdue30} icon={Clock} accent={C.danger} />
      </div>

      <div className="sc-call-status-tabs" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {statusTabs.map(t => (
          <button key={t.k} onClick={() => setStatusFilter(t.k)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: statusFilter === t.k ? C.soul : C.bg, color: statusFilter === t.k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${statusFilter === t.k ? C.soul : C.border}`,
          }}>{t.label} ({t.count})</button>
        ))}
        <select className="sc-call-status-select" aria-label="Filter calls by outcome" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          {statusTabs.map(t => <option key={t.k} value={t.k}>{t.label} ({t.count})</option>)}
        </select>
      </div>

      <Alert type="error" msg={err} onClose={() => {}} />

      {loading ? <SkeletonList rows={6} /> : ranked.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <CheckCircle size={28} color={C.green} style={{ marginBottom: 8, opacity: .5 }} />
          <div style={{ fontWeight: 600, fontFamily: F.head }}>Nothing in this queue.</div>
        </div>
      ) : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
          <div style={{ display: "grid", gap: 8 }}>
            {ranked.slice(0, visibleCount).map(r => {
              const ds = daysSince(r.lastCalled);
              const urgent = ds === null || ds > 30;
              return (
                <div key={r.id} className="sc-call-card" style={{
                  ...card, padding: "12px 16px", display: "flex", justifyContent: "space-between",
                  alignItems: "center", flexWrap: "wrap", gap: 10,
                  borderLeft: `3px solid ${urgent ? C.danger : ds > 14 ? C.amber : C.green}`,
                }}>
                  <div className="sc-call-person" style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                    <Avatar name={r.full_name} size={38} />
                    <div style={{ minWidth: 0 }}>
                      <div className="sc-call-name-row" style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                        <span onClick={() => onViewProfile && onViewProfile(r)} style={{
                          fontWeight: 700, fontSize: 14, fontFamily: F.head, cursor: onViewProfile ? "pointer" : "default",
                          color: onViewProfile ? C.soul : C.textPrimary, textDecoration: onViewProfile ? "underline" : "none", textDecorationColor: `${alpha(C.soul, 25.1)}`,
                        }}>{r.full_name}</span>
                        {r.membership_status && r.membership_status !== "Active" && (
                          <span style={badge(C.amber, C.amberLight, { fontSize: 10 })}>{r.membership_status}</span>
                        )}
                      </div>
                      {scPersonDetailLine(r) && (
                        <div className="sc-call-demographics" style={{ fontSize: 11, color: C.textMuted, marginTop: 1 }}>{scPersonDetailLine(r)}</div>
                      )}
                      <div className="sc-call-contact-row" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textMuted }}>
                        <PhoneLink phone={r.phone} withWhatsApp />
                        <button className="sc-log-call" aria-label={`Log call for ${r.full_name}`} title={`Log call for ${r.full_name}`} style={btn("soul", { padding: "6px 14px", fontSize: 12 })} onClick={() => onLogCall(r)}>
                          <Phone size={16} /><span className="sc-log-call-label">Log Call</span>
                        </button>
                      </div>
                      {isAdmin && r.assignment && (
                        <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>Assigned to <strong>{r.assignment.assigned_to}</strong></div>
                      )}
                      {isAdmin && !r.assignment && (
                        <div style={{ fontSize: 11, color: C.gold, marginTop: 2 }}>Unassigned</div>
                      )}
                    </div>
                  </div>
                  <div className="sc-call-actions" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={badge(ds === null ? C.flag : ds > 30 ? C.danger : C.textMuted, ds === null ? C.flagLight : ds > 30 ? C.dangerLight : C.bg, { fontSize: 11 })}>
                      <Clock size={10} />{ds === null ? "Never called" : `${ds}d ago`}
                    </span>
                    <span className="sc-call-count" style={{ fontSize: 11, color: C.textMuted }}>{r.callCount} call{r.callCount !== 1 ? "s" : ""}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// SoulCallsAnalyticsDashboard — assignment overview, call-outcome breakdown,
// caller leaderboard, and narrative insights for the Soul Care calling
// system. Toggle between Stewards and Members; downloadable as CSV.
// ─────────────────────────────────────────────────────────────────────────────

function useSoulCallAnalytics() {
  const [stewards, setStewards]     = useState([]);
  const [members, setMembers]       = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [logs, setLogs]             = useState([]);
  const [loading, setLoading]       = useState(true);
  const [err, setErr]               = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setErr("");
      try {
        const [sw, cm, asg, lg] = await Promise.all([
          sb("stewards?select=id,full_name,phone&limit=3000"),
          sb("church_members?select=id,full_name,phone&limit=3000"),
          sb("soul_call_assignments?select=*").catch(() => []),
          sb("soul_call_logs?select=*&order=call_date.asc").catch(() => []),
        ]);
        if (cancelled) return;
        setStewards(sw || []);
        setMembers(cm || []);
        setAssignments(asg || []);
        setLogs(lg || []);
      } catch (e) { if (!cancelled) setErr(e.message); }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  return { stewards, members, assignments, logs, loading, err };
}

function generateSoulCallInsights(s) {
  if (!s || s.total === 0) return "No Stewards or Members in this category yet.";
  const sentences = [];

  if (s.neverCalled === s.total) {
    sentences.push(`None of the ${s.total} ${s.categoryLabel} have been called yet — this is a clean slate for the calling rotation.`);
  } else {
    sentences.push(
      `${s.coveragePct}% of ${s.categoryLabel} (${s.total - s.neverCalled} of ${s.total}) have been called at least once, leaving ${s.neverCalled} who have never received a call.`
    );
  }

  if (s.unassigned > 0) {
    sentences.push(`${s.unassigned} ${s.categoryLabel} are still unassigned and won't show up in anyone's "My Assigned Calls" list until assigned.`);
  } else if (s.total > 0) {
    sentences.push(`Every ${s.categorySingular} currently has a caller assigned.`);
  }

  if (s.totalCalls > 0) {
    sentences.push(`${s.totalCalls} call${s.totalCalls !== 1 ? "s have" : " has"} been logged in total, with a ${s.reachedPct}% reached rate.`);
    if (s.reachedPct < 40 && s.totalCalls >= 5) {
      sentences.push(`A reached rate under 40% may be worth a closer look — try varying call times, or confirming phone numbers are current.`);
    } else if (s.reachedPct >= 70) {
      sentences.push(`A ${s.reachedPct}% reached rate is a strong sign the calling rotation is working well.`);
    }
  }

  if (s.topCaller) {
    sentences.push(`${s.topCaller.name} leads the caller leaderboard with ${s.topCaller.total} call${s.topCaller.total !== 1 ? "s" : ""} logged.`);
  }

  if (s.flaggedCount > 0) {
    sentences.push(`${s.flaggedCount} call${s.flaggedCount !== 1 ? "s have" : " has"} been flagged for pastoral attention and ${s.flaggedCount !== 1 ? "are" : "is"} waiting in Flagged Records.`);
  }

  if (s.overdue30 > 0) {
    sentences.push(`${s.overdue30} ${s.categoryLabel} ${s.overdue30 !== 1 ? "haven't" : "hasn't"} been called in 30+ days — they're at the top of the Call Queue.`);
  }

  return sentences.join(" ");
}

function SoulCallsAnalyticsDashboard() {
  const { stewards, members, assignments, logs, loading, err } = useSoulCallAnalytics();
  const [category, setCategory] = useState("Steward");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const table = category === "Steward" ? "stewards" : "church_members";
  const roster = category === "Steward" ? stewards : members;
  const personMap = {};
  roster.forEach(r => { personMap[String(r.id)] = r; });
  const categoryAssignments = assignments.filter(a => a.person_table === table);
  const categoryLogs = logs.filter(l => l.person_table === table);
  // periodLogs — respects the date filter, used for every call-activity metric
  // (outcomes, leaderboard, trend, flagged, CSV export). Roster-state metrics
  // below (coverage, never-called, overdue) intentionally use the full,
  // unfiltered categoryLogs so they always reflect real-world current status
  // regardless of which reporting period is selected.
  const periodLogs = categoryLogs.filter(l => {
    if (dateFrom && l.call_date < dateFrom) return false;
    if (dateTo && l.call_date > dateTo) return false;
    return true;
  });

  const lastCalledMap = {};
  categoryLogs.forEach(l => {
    if (!lastCalledMap[l.person_id] || l.call_date > lastCalledMap[l.person_id]) lastCalledMap[l.person_id] = l.call_date;
  });

  const total       = roster.length;
  const assignedIds = new Set(categoryAssignments.map(a => a.person_id));
  const assigned     = roster.filter(r => assignedIds.has(String(r.id))).length;
  const unassigned    = total - assigned;
  const neverCalled  = roster.filter(r => !lastCalledMap[String(r.id)]).length;
  const overdue30    = roster.filter(r => {
    const d = daysSince(lastCalledMap[String(r.id)]);
    return d !== null && d > 30;
  }).length;
  const coveragePct  = total > 0 ? Math.round(((total - neverCalled) / total) * 100) : 0;

  const now = new Date();
  const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - now.getDay()); startOfWeek.setHours(0,0,0,0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const callsThisWeek  = categoryLogs.filter(l => new Date(l.call_date) >= startOfWeek).length;
  const callsThisMonth = categoryLogs.filter(l => new Date(l.call_date) >= startOfMonth).length;

  const statusTally = {};
  Object.keys(SC_CALL_STATUS_META).forEach(k => { statusTally[k] = 0; });
  periodLogs.forEach(l => { statusTally[l.call_status] = (statusTally[l.call_status] || 0) + 1; });
  const outcomeBars = Object.entries(statusTally).map(([k, v]) => ({ name: k, value: v, color: SC_CALL_STATUS_META[k]?.color || C.textMuted }));

  const reachedCount = statusTally["Reached"] || 0;
  const totalCalls   = periodLogs.length;
  const reachedPct   = totalCalls > 0 ? Math.round((reachedCount / totalCalls) * 100) : 0;
  const flaggedCount = periodLogs.filter(l => l.flagged_for_pastoral).length;

  const callerTally = {};
  periodLogs.forEach(l => {
    const name = l.called_by || "Unknown";
    if (!callerTally[name]) callerTally[name] = { total: 0, reached: 0 };
    callerTally[name].total += 1;
    if (l.call_status === "Reached") callerTally[name].reached += 1;
  });
  const leaderboard = Object.entries(callerTally).sort((a, b) => b[1].total - a[1].total);
  const maxCallerTotal = Math.max(...leaderboard.map(([, s]) => s.total), 1);
  const topCaller = leaderboard.length > 0 ? { name: leaderboard[0][0], total: leaderboard[0][1].total } : null;

  // Weekly trend — last 8 weeks within the filtered period
  const weekBuckets = {};
  periodLogs.forEach(l => {
    const d = new Date(l.call_date);
    const monday = new Date(d); monday.setDate(d.getDate() - ((d.getDay() + 6) % 7)); monday.setHours(0,0,0,0);
    const key = monday.toISOString().slice(0, 10);
    weekBuckets[key] = (weekBuckets[key] || 0) + 1;
  });
  const trendRows = Object.entries(weekBuckets)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-8)
    .map(([week, count]) => ({ week: week.slice(5), Calls: count }));

  const insightStats = {
    total, unassigned, neverCalled, coveragePct, totalCalls, reachedPct, flaggedCount, overdue30,
    topCaller, categoryLabel: category === "Steward" ? "Stewards" : "Members",
    categorySingular: category === "Steward" ? "steward" : "member",
  };
  const insightText = loading ? "" : generateSoulCallInsights(insightStats);

  const downloadCSV = () => {
    if (!periodLogs.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Full Name", "Phone", "Call Date", "Called By", "Call Status", "Flagged for Pastoral", "Notes"];
    const csvRows = [
      header.join(","),
      ...periodLogs.map(l => {
        const p = personMap[String(l.person_id)];
        return [
          escape(p?.full_name || "Unknown"), escape(p?.phone),
          escape(l.call_date), escape(l.called_by), escape(l.call_status),
          escape(l.flagged_for_pastoral ? "Yes" : "No"), escape(l.notes),
        ].join(",");
      }),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `soul_care_calls_${category.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Calls Analytics" subtitle="Soul Care calling activity, outcomes, and caller performance"
        action={
          <button style={{ ...btn("gold"), opacity: periodLogs.length === 0 ? .5 : 1 }} onClick={downloadCSV} disabled={periodLogs.length === 0}>
            <Download size={14} />Download CSV
          </button>
        } />

      <SCDateFilterBar dateFrom={dateFrom} setDateFrom={setDateFrom} dateTo={dateTo} setDateTo={setDateTo}
        label="Filter call activity by date:" />

      <div style={{ marginBottom: 20 }}>
        <CategoryToggle value={category} onChange={setCategory} counts={{ Steward: stewards.length, Member: members.length }} />
      </div>

      <Alert type="error" msg={err} onClose={() => {}} />

      {loading ? <SkeletonReport /> : (
        <>
          <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
            <StatCard label={`Total ${insightStats.categoryLabel}`} value={total} icon={Users} accent={C.soul} />
            <StatCard label="Unassigned" value={unassigned} icon={AlertCircle} accent={C.gold}
              sub={unassigned > 0 ? "Need assignment" : "All assigned"} />
            <StatCard label="Calls This Week" value={callsThisWeek} icon={Phone} accent={C.greenMid}
              sub={`${callsThisMonth} this month`} />
            <StatCard label="Flagged for Pastoral" value={flaggedCount} icon={Flag} accent={C.flag}
              sub={flaggedCount > 0 ? "Needs attention" : ""} />
          </div>

          <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
            <StatCard label="Coverage" value={`${coveragePct}%`} icon={CheckCircle} accent={C.green}
              sub={`${neverCalled} never called`} />
            <StatCard label="Reached Rate" value={`${reachedPct}%`} icon={UserCheck} accent={C.blue}
              sub={`${totalCalls} total calls logged`} />
            <StatCard label="30+ Days Overdue" value={overdue30} icon={Clock} accent={C.danger} />
          </div>

          <div style={{ marginBottom: 24 }}>
            <SoulCareSummaryPanel summaryText={insightText} />
          </div>

          <div className="greport" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={card}>
              <SH title="Call Outcomes" icon={Phone} />
              {totalCalls === 0 ? <PasEmpty label="No calls logged yet" /> : <PasOutcomeBars data={outcomeBars} />}
            </div>

            <div style={card}>
              <SH title="Coverage" icon={Users} />
              {total === 0 ? <PasEmpty label="No records in this category" /> : (
                <PasDonut
                  data={[
                    { name: "Called at least once", value: total - neverCalled, color: C.green },
                    { name: "Never called", value: neverCalled, color: C.flag },
                  ].filter(d => d.value > 0)}
                  centerValue={`${coveragePct}%`} centerLabel="coverage" />
              )}
            </div>

            <div style={{ ...card, gridColumn: "1 / -1" }}>
              <SH title="Weekly Call Activity" icon={Activity} />
              {trendRows.length === 0 ? <PasEmpty label="No calls logged yet" /> : (
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={trendRows} margin={{ top: 6, right: 10, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scCallsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={C.soul} stopOpacity={0.5} />
                        <stop offset="95%" stopColor={C.soul} stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 5" stroke={C.border} vertical={false} />
                    <XAxis dataKey="week" tick={{ fontSize: 11, fill: C.textMuted, fontFamily: F.body }}
                      axisLine={{ stroke: C.border }} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: C.textMuted, fontFamily: F.body }}
                      axisLine={false} tickLine={false} width={28} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12, fontFamily: F.body, boxShadow: SHADOW.sm }} />
                    <Area type="monotone" dataKey="Calls" stroke={C.soul} fill="url(#scCallsGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div style={{ ...card, gridColumn: "1 / -1" }}>
              <SH title="Caller Leaderboard" icon={UserCheck} />
              {leaderboard.length === 0 ? <PasEmpty label="No calls logged yet" /> : leaderboard.slice(0, 8).map(([name, s]) => (
                <PasBarRow key={name} label={name}
                  value={s.total} max={maxCallerTotal} color={C.soul}
                  sub={`${s.reached}/${s.total} reached (${Math.round((s.reached / s.total) * 100)}%)`} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// TestimonyBank — v5.5. All testimonies submitted via the public Testimony
// QR form (public_testimonies table). Category filter sits in front of the
// date filter. Row-select + CSV export, matching the Testimonies page UX.
// ─────────────────────────────────────────────────────────────────────────────

const TESTIMONY_CATEGORIES = [
  "General Testimony",
  "Coronation Service Testimony",
  "Upgrade Service Testimony",
];

// ─────────────────────────────────────────────────────────────────────────────
// v6.7 — TestimonyProjector: full-screen pulpit reader.
// Branding header always shown. When `slug` is provided, every navigation
// is persisted to the DB via onIndexChange, so a refresh (or opening the
// same link on a different device) resumes exactly where it left off.
// ─────────────────────────────────────────────────────────────────────────────

function fontSizeForTestimony(text) {
  const len = (text || "").length;
  if (len < 120) return 56;
  if (len < 260) return 46;
  if (len < 420) return 37;
  if (len < 650) return 29;
  if (len < 900) return 23;
  return 18;
}

function TestimonyProjector({ items, initialIndex = 0, slug, shareUrl, onIndexChange, onExit }) {
  const [index, setIndex] = useState(initialIndex);
  const [copied, setCopied] = useState(false);
  const touchStartX = useRef(null);

  const atEnd = index >= items.length;
  const current = !atEnd ? items[index] : null;

  useEffect(() => { onIndexChange?.(index); /* eslint-disable-next-line */ }, [index]);

  const next = () => setIndex(i => Math.min(i + 1, items.length));
  const prev = () => setIndex(i => Math.max(i - 1, 0));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") { onExit(); return; }
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); next(); }
      if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); prev(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length]);

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (dx < -50) next();
    else if (dx > 50) prev();
    touchStartX.current = null;
  };

  const catBadge = (cat) => {
    if (cat === "Coronation Service Testimony") return [C.soul, C.soulLight];
    if (cat === "Upgrade Service Testimony")    return [C.research, C.researchLight];
    return [C.goldDark, C.goldLight];
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    try { await navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { /* clipboard blocked — link is still visible to select manually */ }
  };

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{
        position: "fixed", inset: 0, zIndex: 500,
        background: "#fff", fontFamily: F.body,
        display: "flex", flexDirection: "column",
        userSelect: "none",
      }}>

      {/* Top bar — branding + controls */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 24px", borderBottom: `1px solid ${C.border}`, flexShrink: 0, flexWrap: "wrap", gap: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Logo size={30} />
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.25 }}>
            <span style={{ fontSize: 12, fontWeight: 800, fontFamily: F.head, color: C.textPrimary, letterSpacing: ".02em" }}>
              THE ENVOYS
            </span>
            <span style={{ fontSize: 10.5, color: C.textMuted, fontStyle: "italic" }}>
              ...the home of supernatural upgrades
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.textMuted, fontFamily: F.head }}>
            {atEnd ? "—" : `${index + 1} / ${items.length}`}
          </div>
          {shareUrl && (
            <button onClick={copyLink} style={{
              background: copied ? C.greenLight : "none", border: `1px solid ${copied ? C.green : C.border}`,
              borderRadius: 8, padding: "7px 12px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
              fontSize: 12, color: copied ? C.green : C.textSecondary, fontFamily: F.body,
            }}>
              {copied ? <CheckCircle size={13} /> : <Download size={13} style={{ transform: "rotate(0deg)" }} />}
              {copied ? "Link Copied" : "Copy Presentation Link"}
            </button>
          )}
          <button onClick={onExit} style={{
            background: "none", border: `1px solid ${C.border}`, borderRadius: 8,
            padding: "7px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
            fontSize: 13, color: C.textSecondary, fontFamily: F.body,
          }}>
            <X size={14} />Exit
          </button>
        </div>
      </div>

      {atEnd ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, padding: 24 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.goldLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Star size={30} color={C.goldDark} />
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: C.textPrimary, fontFamily: F.head }}>
            That's all {items.length} testimon{items.length !== 1 ? "ies" : "y"}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setIndex(0)} style={btn("outline")}><RefreshCw size={14} />Start Over</button>
            <button onClick={onExit} style={btn("primary")}><X size={14} />Exit</button>
          </div>
        </div>
      ) : (
        <>
          <div style={{ flex: 1, display: "flex", position: "relative", overflow: "hidden" }}>
            <div onClick={prev} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "30%", cursor: index > 0 ? "pointer" : "default", zIndex: 2 }} />
            <div onClick={next} style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "30%", cursor: "pointer", zIndex: 2 }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px clamp(20px, 6vw, 60px)", overflowY: "auto" }}>
              <div style={{ maxWidth: "min(90vw, 1100px)", textAlign: "center" }}>
                <div style={{ fontSize: 60, color: C.goldLight, lineHeight: 1, marginBottom: 8, fontFamily: F.head }}>"</div>
                <div style={{
                  fontSize: fontSizeForTestimony(current.testimony),
                  lineHeight: 1.55, color: C.textPrimary, fontWeight: 500,
                  whiteSpace: "pre-wrap", wordBreak: "break-word",
                }}>
                  {current.testimony}
                </div>
              </div>
            </div>
          </div>

          <div style={{
            flexShrink: 0, borderTop: `1px solid ${C.border}`, padding: "18px 24px",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 14, flexWrap: "wrap",
          }}>
            <Avatar name={current.display_name} size={40} />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontWeight: 800, fontSize: 17, fontFamily: F.head, color: C.textPrimary }}>{current.display_name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
                {(() => { const [cc, cb] = catBadge(current.category); return <span style={badge(cc, cb, { fontSize: 10 })}>{current.category}</span>; })()}
                {current.date && <span style={{ fontSize: 12, color: C.textMuted }}>{current.date}</span>}
              </div>
            </div>
          </div>

          <div style={{ flexShrink: 0, textAlign: "center", fontSize: 11, color: C.textMuted, padding: "0 0 12px" }}>
            Swipe, click either side, or use arrow keys / spacebar to advance · Esc to exit
          </div>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// v6.7 — PresentationViewer: what opens when someone visits ?present=SLUG.
// No login required. Fetches the presentation record + full testimony
// content fresh from the DB every time it mounts — this is what makes a
// browser refresh (or opening the link on a second device) safe: there is
// no in-memory state to lose, everything is reloaded from source.
// ─────────────────────────────────────────────────────────────────────────────

function PresentationViewer({ slug }) {
  const [state, setState] = useState("loading"); // loading | ready | notfound | ended
  const [items, setItems] = useState([]);
  const [initialIndex, setInitialIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rows = await sb(`testimony_presentations?slug=eq.${slug}&select=*&limit=1`);
        if (!rows || rows.length === 0) { if (!cancelled) setState("notfound"); return; }
        const pres = rows[0];

        const all = await sb("public_testimonies?select=*&limit=2000");
        const byId = {};
        (all || []).forEach(r => { byId[String(r.id)] = r; });

        const ordered = (pres.testimony_ids || [])
          .map(id => byId[String(id)])
          .filter(Boolean)
          .map(r => ({
            id: r.id,
            display_name: r.name || "Anonymous",
            category: r.category || "General Testimony",
            testimony: r.testimony,
            date: r.submitted_at ? r.submitted_at.slice(0, 10) : "",
          }));

        if (cancelled) return;
        if (ordered.length === 0) { setState("notfound"); return; }
        setItems(ordered);
        setInitialIndex(Math.min(pres.current_index || 0, ordered.length));
        setState("ready");
      } catch {
        if (!cancelled) setState("notfound");
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  const persistIndex = useCallback((idx) => {
    sb(`testimony_presentations?slug=eq.${slug}`, {
      method: "PATCH",
      prefer: "return=minimal",
      body: JSON.stringify({ current_index: idx, updated_at: new Date().toISOString() }),
    }).catch(() => {});
  }, [slug]);

  if (state === "loading") {
    return (
      <div style={{
        position: "fixed", inset: 0, background: "#fff", display: "flex",
        alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 14,
      }}>
        <Logo size={44} />
        <div style={{ fontSize: 13, color: C.textMuted, fontFamily: F.body }}>Loading presentation…</div>
      </div>
    );
  }

  if (state === "notfound") {
    return (
      <div style={{
        position: "fixed", inset: 0, background: "#fff", display: "flex",
        alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12, padding: 24, textAlign: "center",
      }}>
        <Logo size={44} />
        <div style={{ fontSize: 18, fontWeight: 800, fontFamily: F.head, color: C.textPrimary }}>
          This presentation link isn't available
        </div>
        <div style={{ fontSize: 13, color: C.textMuted, maxWidth: 360 }}>
          It may have been ended, or the link was mistyped. Please check with whoever shared it with you.
        </div>
      </div>
    );
  }

  if (state === "ended") {
    return (
      <div style={{
        position: "fixed", inset: 0, background: "#fff", display: "flex",
        alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12,
      }}>
        <Logo size={44} />
        <div style={{ fontSize: 16, fontWeight: 700, fontFamily: F.head, color: C.textPrimary }}>
          Presentation ended
        </div>
        <div style={{ fontSize: 13, color: C.textMuted }}>You can close this tab now.</div>
      </div>
    );
  }

  return (
    <TestimonyProjector
      items={items}
      initialIndex={initialIndex}
      slug={slug}
      onIndexChange={persistIndex}
      onExit={() => setState("ended")}
    />
  );
}

function TestimonyBank({ currentUser }) {
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [err, setErr]           = useState("");
  const [search, setSearch]     = useState("");
  const [category, setCategory] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const [selected, setSelected] = useState(new Set());
  const [projectorOpen, setProjectorOpen] = useState(false);
  const [presentationSlug, setPresentationSlug] = useState(null);
  const [presentErr, setPresentErr] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      const data = await sb("public_testimonies?select=*&order=submitted_at.desc&limit=1000");
      setRows((data || [])
        .filter(r => r.testimony && r.testimony.trim() !== "")
        .map(r => ({
          id:           r.id,
          display_name: r.name || "Anonymous",
          category:     r.category || "General Testimony",
          testimony:    r.testimony,
          date:         r.submitted_at ? r.submitted_at.slice(0, 10) : "",
        })));
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtered = rows.filter(r => {
    if (category && r.category !== category) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!r.display_name.toLowerCase().includes(q) && !r.testimony.toLowerCase().includes(q)) return false;
    }
    if (dateFrom && r.date < dateFrom) return false;
    if (dateTo   && r.date > dateTo)   return false;
    return true;
  });

  const { visibleCount, onScroll } = usePagedScroll(`${search}|${category}|${dateFrom}|${dateTo}`, filtered.length, 10);
  const pageRows = filtered.slice(0, visibleCount);

  const allFilteredIds = filtered.map(r => r.id);
  const allSelected    = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const someSelected   = allFilteredIds.some(id => selected.has(id));
  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => {
    setSelected(prev => {
      const n = new Set(prev);
      allFilteredIds.forEach(id => allSelected ? n.delete(id) : n.add(id));
      return n;
    });
  };
  const clearFilters = () => { setDateFrom(""); setDateTo(""); setCategory(""); };

  const downloadCSV = () => {
    const toExport = filtered.filter(r => selected.has(r.id));
    if (!toExport.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Name", "Category", "Date Submitted", "Testimony"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => [escape(r.display_name), escape(r.category), escape(r.date), escape(r.testimony)].join(",")),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    const dateLabel = dateFrom || dateTo ? `_${dateFrom || "start"}_to_${dateTo || "end"}` : `_${new Date().toISOString().slice(0, 10)}`;
    a.href = url; a.download = `envoys_testimony_bank${dateLabel}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const selectedCount = filtered.filter(r => selected.has(r.id)).length;

  const catBadge = (cat) => {
    if (cat === "Coronation Service Testimony") return [C.soul,     C.soulLight];
    if (cat === "Upgrade Service Testimony")    return [C.research, C.researchLight];
    return [C.goldDark, C.goldLight];
  };

  const updatePresentationIndex = useCallback((idx) => {
    if (!presentationSlug) return;
    sb(`testimony_presentations?slug=eq.${presentationSlug}`, {
      method: "PATCH",
      prefer: "return=minimal",
      body: JSON.stringify({ current_index: idx, updated_at: new Date().toISOString() }),
    }).catch(() => {});
  }, [presentationSlug]);

  const startPresentation = async () => {
    const chosen = filtered.filter(r => selected.has(r.id));
    if (chosen.length === 0) return;
    setPresentErr("");
    let slug = generatePresentationSlug();
    try {
      let ok = false;
      for (let attempt = 0; attempt < 2 && !ok; attempt++) {
        try {
          await sb("testimony_presentations", {
            method: "POST",
            body: JSON.stringify({
              slug,
              testimony_ids: chosen.map(r => String(r.id)),
              current_index: 0,
              created_by: currentUser || null,
            }),
          });
          ok = true;
        } catch (e) {
          if (attempt === 0) slug = generatePresentationSlug();
          else throw e;
        }
      }
      setPresentationSlug(slug);
      setProjectorOpen(true);
    } catch (e) { setPresentErr(`Could not start presentation: ${e.message}`); }
  };

  if (projectorOpen) {
    const chosen = filtered.filter(r => selected.has(r.id));
    const shareUrl = presentationSlug
      ? `${window.location.origin}${window.location.pathname}?present=${presentationSlug}`
      : null;
    return (
      <TestimonyProjector
        items={chosen}
        slug={presentationSlug}
        shareUrl={shareUrl}
        onIndexChange={updatePresentationIndex}
        onExit={() => { setProjectorOpen(false); setPresentationSlug(null); }}
      />
    );
  }

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Testimony Bank"
        subtitle={`${rows.length} testimon${rows.length !== 1 ? "ies" : "y"} submitted via the Testimony QR form`}
        action={
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <button style={btn("ghost", { padding: "8px 10px" })} onClick={load}><RefreshCw size={14} /></button>
            <button
              style={{
                ...btn("primary"),
                background: selectedCount > 0 ? C.soul : C.border,
                color:      selectedCount > 0 ? "#fff" : C.textMuted,
                cursor:     selectedCount > 0 ? "pointer" : "not-allowed",
                border: "none",
              }}
              onClick={startPresentation}
              disabled={selectedCount === 0}>
              <Maximize2 size={14} />Project{selectedCount > 0 ? ` (${selectedCount})` : ""}
            </button>
            <button
              style={{
                ...btn("gold"),
                background: selectedCount > 0 ? C.gold : C.border,
                color:      selectedCount > 0 ? "#fff" : C.textMuted,
                cursor:     selectedCount > 0 ? "pointer" : "not-allowed",
              }}
              onClick={downloadCSV} disabled={selectedCount === 0}>
              <Download size={14} />Download{selectedCount > 0 ? ` (${selectedCount})` : ""}
            </button>
          </div>
        } />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total Testimonies" value={rows.length}     icon={Star}     accent={C.goldDark} />
        <StatCard label="Matching Filter"   value={filtered.length} icon={Filter}   accent={C.green}    />
        <StatCard label="Selected"          value={selectedCount}   icon={Download} accent={selectedCount > 0 ? C.goldDark : C.textMuted}
          />
      </div>

      {/* Filter bar — Testimony Type sits IN FRONT of the date filter */}
      <div className="mobile-compact-filter testimony-filter" style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.goldLight, borderRadius: 10, border: `1px solid ${alpha(C.gold, 18.8)}`,
      }}>
        <Star size={14} color={C.goldDark} style={{ flexShrink: 0 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, whiteSpace: "nowrap" }}>
            Testimony Type:
          </span>
          <select value={category} onChange={e => setCategory(e.target.value)}
            style={{ ...inputBase, width: 210, cursor: "pointer" }}>
            <option value="">All types</option>
            {TESTIMONY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <Calendar size={14} color={C.goldDark} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, whiteSpace: "nowrap" }}>
          Filter by date:
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>From</span>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ ...inputBase, width: 148 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>To</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ ...inputBase, width: 148 }} />
          </div>
          {(dateFrom || dateTo || category) && (
            <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={clearFilters}>
              <X size={12} />Clear filters
            </button>
          )}
        </div>
        <div style={{ position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 200, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />
      <Alert type="error" msg={presentErr} onClose={() => setPresentErr("")} />

      {selectedCount > 0 && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", marginBottom: 12,
          background: `${alpha(C.gold, 8.2)}`, borderRadius: 8, border: `1px solid ${alpha(C.gold, 25.1)}`,
          fontSize: 13, color: C.goldDark, fontWeight: 600, flexWrap: "wrap", gap: 10,
        }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <CheckCircle size={14} />{selectedCount} testimon{selectedCount !== 1 ? "ies" : "y"} selected
          </span>
          <button style={btn("gold", { padding: "6px 14px", fontSize: 12 })} onClick={downloadCSV}>
            <Download size={13} />Download CSV
          </button>
        </div>
      )}

      {loading ? (
        <SkeletonList rows={6} />
      ) : filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <Star size={32} style={{ marginBottom: 10, opacity: .4 }} />
          <div style={{ fontWeight: 700, fontFamily: F.head }}>
            {rows.length === 0 ? "No testimonies submitted via the QR form yet." : "No testimonies match your filters."}
          </div>
          {rows.length === 0 && (
            <p style={{ fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
              Share the Testimony QR Code so members can submit their testimonies.
            </p>
          )}
        </div>
      ) : (
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          <div className="mc-scroll mobile-data-table testimony-bank-table" onScroll={onScroll} style={{ overflowX: "auto", overflowY: "auto", maxHeight: 640 }}>
          <div style={{
            display: "grid", gridTemplateColumns: "40px 1fr 170px 110px 1.4fr", minWidth: 760,
            padding: "10px 16px", background: C.bg, borderBottom: `1px solid ${C.border}`, gap: 10, alignItems: "center",
            position: "sticky", top: 0, zIndex: 2,
          }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div onClick={toggleAll} title={allSelected ? "Deselect all" : "Select all visible"}
                style={{
                  width: 18, height: 18, borderRadius: 4, cursor: "pointer",
                  border: `2px solid ${someSelected ? C.gold : C.border}`,
                  background: allSelected ? C.gold : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s",
                }}>
                {allSelected && <CheckCircle size={11} color="#fff" strokeWidth={3} />}
                {!allSelected && someSelected && <div style={{ width: 8, height: 2, background: C.gold, borderRadius: 1 }} />}
              </div>
            </div>
            {["Name", "Testimony Type", "Date", "Testimony"].map(h => (
              <div key={h} style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".07em", fontFamily: F.head }}>{h}</div>
            ))}
          </div>

          {pageRows.map((r, i) => {
            const isChecked = selected.has(r.id);
            const [cc, cb] = catBadge(r.category);
            return (
              <div key={r.id} onClick={() => toggleRow(r.id)}
                style={{
                  display: "grid", gridTemplateColumns: "40px 1fr 170px 110px 1.4fr", minWidth: 760,
                  padding: "12px 16px", gap: 10, alignItems: "flex-start",
                  borderBottom: i < pageRows.length - 1 ? `1px solid ${C.border}` : "none",
                  background: isChecked ? `${alpha(C.gold, 5.1)}` : C.surface,
                  cursor: "pointer", transition: "background .12s",
                }}
                onMouseOver={e => { if (!isChecked) e.currentTarget.style.background = C.goldLight; }}
                onMouseOut={e => { e.currentTarget.style.background = isChecked ? `${alpha(C.gold, 5.1)}` : C.surface; }}>
                <div style={{ display: "flex", justifyContent: "center", paddingTop: 2 }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 4, flexShrink: 0,
                    border: `2px solid ${isChecked ? C.gold : C.border}`,
                    background: isChecked ? C.gold : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s",
                  }}>{isChecked && <CheckCircle size={11} color="#fff" strokeWidth={3} />}</div>
                </div>
                <div>
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%", background: C.goldLight,
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 800, color: C.goldDark, fontSize: 12, fontFamily: F.head,
                    marginBottom: 3, border: `1.5px solid ${alpha(C.gold, 25.1)}`,
                  }}>{(r.display_name.charAt(0) || "?").toUpperCase()}</div>
                  <div style={{ fontWeight: 600, fontSize: 13, fontFamily: F.head, color: C.textPrimary }}>{r.display_name}</div>
                </div>
                <div style={{ paddingTop: 5 }}>
                  <span style={badge(cc, cb, { fontSize: 10, whiteSpace: "normal", lineHeight: 1.4 })}>{r.category}</span>
                </div>
                <div style={{ fontSize: 12, color: C.textSecondary, paddingTop: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}><Calendar size={11} color={C.textMuted} />{r.date || "—"}</div>
                </div>
                <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6, paddingTop: 4, wordBreak: "break-word" }}>{r.testimony}</div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span>
            Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> testimon{filtered.length !== 1 ? "ies" : "y"} matching your filters (of {rows.length} total)
          </span>
        </div>
      )}
    </div>
  );
}


// ║  MODULE: RESEARCH TEAM — SERVICE FEEDBACK VIEWER                          ║
// ║  Includes: ResearchFeedback                                                ║


function FeedbackQRPage() {
  const feedbackUrl = window.location.origin + "/feedback";
  const [custom, setCustom] = useState(feedbackUrl);
  const [display, setDisplay] = useState(feedbackUrl);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=16&color=0E7490&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
  const download = () => {
    const a = document.createElement("a");
    a.href = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=20&color=0E7490&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
    a.download = "envoys-feedback-qr.png"; a.target = "_blank"; a.click();
  };
  return (
    <div className="page-enter">
      <PageHeader title="Feedback QR Code" subtitle="Members scan this to submit anonymous service feedback." />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ ...card, textAlign: "center", flex: "0 0 auto" }}>
          <img src={qrSrc} alt="QR Code" width={240} height={240} style={{ display: "block", borderRadius: 8, border: `1px solid ${C.border}` }} />
          <div style={{ marginTop: 12, fontSize: 11, color: C.textMuted, wordBreak: "break-all", maxWidth: 240 }}>{display}</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
            <button style={{ ...btn("primary", { background: C.research, border: "none" }) }} onClick={download}><Download size={14} />Download PNG</button>
            <button style={btn("outline")} onClick={() => window.open(display, "_blank")}>Open Link</button>
          </div>
        </div>
        <div style={{ ...card, flex: 1, minWidth: 260 }}>
          <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head, marginBottom: 4 }}>Feedback Form URL</div>
          <p style={{ fontSize: 13, color: C.textMuted, margin: "0 0 14px", lineHeight: 1.6 }}>
            Auto-set to your live site. Share this link or QR code so members can submit feedback anonymously.
          </p>
          <FieldInput label="Feedback URL" id="furl" value={custom} onChange={e => setCustom(e.target.value)} placeholder="https://your-site.vercel.app/feedback" />
          <button style={{ ...btn("primary", { background: C.research, border: "none" }), width: "100%" }} onClick={() => setDisplay(custom)}>Update QR Code</button>
          <div style={{ marginTop: 20, padding: 14, background: C.researchLight, borderRadius: 8, fontSize: 12, color: C.textSecondary, lineHeight: 1.7 }}>
            <strong style={{ color: C.research }}>💡 Tip</strong><br />
            Members can submit without logging in. Name, gender, and phone are optional — only feedback is required.
          </div>
        </div>
      </div>
    </div>
  );
}

function TestimonyQRPage() {
  const testimonyUrl = window.location.origin + "/testimony";
  const [custom, setCustom] = useState(testimonyUrl);
  const [display, setDisplay] = useState(testimonyUrl);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=16&color=A66D15&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
  const download = () => {
    const a = document.createElement("a");
    a.href = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=20&color=A66D15&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
    a.download = "envoys-testimony-qr.png"; a.target = "_blank"; a.click();
  };
  return (
    <div className="page-enter">
      <PageHeader title="Testimony QR Code" subtitle="Members scan this to submit their testimony." />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ ...card, textAlign: "center", flex: "0 0 auto" }}>
          <img src={qrSrc} alt="QR Code" width={240} height={240} style={{ display: "block", borderRadius: 8, border: `1px solid ${C.border}` }} />
          <div style={{ marginTop: 12, fontSize: 11, color: C.textMuted, wordBreak: "break-all", maxWidth: 240 }}>{display}</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
            <button style={btn("gold")} onClick={download}><Download size={14} />Download PNG</button>
            <button style={btn("outline")} onClick={() => window.open(display, "_blank")}>Open Link</button>
          </div>
        </div>
        <div style={{ ...card, flex: 1, minWidth: 260 }}>
          <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head, marginBottom: 4 }}>Testimony Form URL</div>
          <p style={{ fontSize: 13, color: C.textMuted, margin: "0 0 14px", lineHeight: 1.6 }}>
            Share this QR code at services or on the church's social channels so members can share testimonies.
          </p>
          <FieldInput label="Testimony URL" id="turl" value={custom} onChange={e => setCustom(e.target.value)} placeholder="https://your-site.vercel.app/testimony" />
          <button style={{ ...btn("gold"), width: "100%" }} onClick={() => setDisplay(custom)}>Update QR Code</button>
          <div style={{ marginTop: 20, padding: 14, background: C.goldLight, borderRadius: 8, fontSize: 12, color: C.textSecondary, lineHeight: 1.7 }}>
            <strong style={{ color: C.goldDark }}>💡 Tip</strong><br />
            Submissions can be anonymous. Category options: General, Coronation Service, and Upgrade Service.
          </div>
        </div>
      </div>
    </div>
  );
}

function PublicFeedbackForm() {
  const [form, setForm] = useState({ name: "", gender: "", phone: "", membership_status: "", focus_points: [], feedback: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone]       = useState(false);
  const [err, setErr]         = useState("");
  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target ? e.target.value : e }));

  const submit = async () => {
    if (!form.membership_status) { setErr("Select your membership status."); return; }
    if (!form.focus_points.length) { setErr("Select at least one feedback focus point."); return; }
    if (!form.feedback.trim()) { setErr("Feedback is required."); return; }
    setLoading(true); setErr("");
    try {
      await sb("feedback_submissions", {
        method: "POST",
        body: JSON.stringify({
          name:                   form.name.trim()  || null,
          gender:                 form.gender       || null,
          phone:                  form.phone.trim() || null,
          membership_status:      form.membership_status,
          feedback_focus_points:  form.focus_points,
          feedback:               form.feedback.trim(),
        }),
      });
      setDone(true);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (done) return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ ...card, maxWidth: 480, textAlign: "center", padding: "3rem 2rem" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.researchLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <CheckCircle size={32} color={C.research} />
        </div>
        <h2 style={{ color: C.research, margin: "0 0 10px", fontFamily: F.head, fontWeight: 800 }}>Thank you for your feedback!</h2>
        <p style={{ color: C.textSecondary, fontSize: 14, lineHeight: 1.7 }}>
          Your feedback has been received. We appreciate you taking the time to share your thoughts with us.
        </p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, padding: "2rem 1rem" }}>
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Logo size={72} /></div>
          <h1 style={{ margin: 0, color: C.textPrimary, fontSize: 22, fontFamily: F.head, fontWeight: 800 }}>
            Share Your <span style={{ color: C.research }}>Feedback</span>
          </h1>
          <p style={{ color: C.textMuted, fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
            Your feedback helps us serve you better. You may submit anonymously.
          </p>
        </div>
        <div style={card}>
          {CREDS_MISSING && <CredsBanner />}
          <Alert type="error" msg={err} onClose={() => setErr("")} />
          <FieldInput label="Your Name" id="pfn" value={form.name} onChange={set("name")}
            placeholder="Optional — leave blank to submit anonymously" />
          <FieldInput label="Gender" id="pfg" type="select" value={form.gender} onChange={set("gender")}
            options={[{ value: "Male", label: "Male" }, { value: "Female", label: "Female" }]} />
          <FieldInput label="Phone Number" id="pfp" value={form.phone} onChange={set("phone")}
            placeholder="Optional" />
          <FieldInput label="Membership Status" id="pfms" type="select" required value={form.membership_status} onChange={set("membership_status")}
            options={[{ value: "Member", label: "Member" }, { value: "Steward", label: "Steward" }]} />
          <FieldInput label="Feedback Focus Points" id="pffp" type="multicheck" required value={form.focus_points} onChange={set("focus_points")}
            options={FEEDBACK_FOCUS_POINTS} />
          <FieldInput label="Your Feedback" id="pff" type="textarea" required value={form.feedback} onChange={set("feedback")}
            placeholder="Share your experience, suggestions, or thoughts about our services…" />
          <button
            style={{ ...btn("primary", { background: C.research, border: "none" }), width: "100%", padding: 13, fontSize: 15 }}
            onClick={submit} disabled={loading}>
            {loading ? "Submitting…" : "Submit Feedback"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PublicTestimonyForm() {
  const [form, setForm] = useState({ name: "", category: "General Testimony", testimony: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone]       = useState(false);
  const [err, setErr]         = useState("");
  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target ? e.target.value : e }));

  const submit = async () => {
    if (!form.testimony.trim()) { setErr("Please share your testimony."); return; }
    setLoading(true); setErr("");
    try {
      await sb("public_testimonies", {
        method: "POST",
        body: JSON.stringify({
          name:      form.name.trim()     || null,
          category:  form.category        || "General Testimony",
          testimony: form.testimony.trim(),
        }),
      });
      setDone(true);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (done) return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ ...card, maxWidth: 480, textAlign: "center", padding: "3rem 2rem" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.goldLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <Star size={32} color={C.goldDark} />
        </div>
        <h2 style={{ color: C.goldDark, margin: "0 0 10px", fontFamily: F.head, fontWeight: 800 }}>Testimony Received!</h2>
        <p style={{ color: C.textSecondary, fontSize: 14, lineHeight: 1.7 }}>
          Thank you for sharing what God has done! Your testimony is an encouragement to the whole body.
        </p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, padding: "2rem 1rem" }}>
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Logo size={72} /></div>
          <h1 style={{ margin: 0, color: C.textPrimary, fontSize: 22, fontFamily: F.head, fontWeight: 800 }}>
            Share Your <span style={{ color: C.goldDark }}>Testimony</span>
          </h1>
          <p style={{ color: C.textMuted, fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
            Tell us what God has done! You may submit anonymously.
          </p>
        </div>
        <div style={card}>
          {CREDS_MISSING && <CredsBanner />}
          <Alert type="error" msg={err} onClose={() => setErr("")} />
          <FieldInput label="Your Name" id="ptn" value={form.name} onChange={set("name")}
            placeholder="Optional — leave blank to submit anonymously" />
          <FieldInput label="Testimony Category" id="ptc" type="select" required value={form.category} onChange={set("category")}
            options={[
              { value: "General Testimony",             label: "General Testimony"             },
              { value: "Coronation Service Testimony",  label: "Coronation Service Testimony"  },
              { value: "Upgrade Service Testimony",     label: "Upgrade Service Testimony"     },
            ]} />
          <FieldInput label="Your Testimony" id="ptt" type="textarea" required value={form.testimony} onChange={set("testimony")}
            placeholder="Share what God has done in your life…" />
          <button style={{ ...btn("gold"), width: "100%", padding: 13, fontSize: 15 }}
            onClick={submit} disabled={loading}>
            {loading ? "Submitting…" : "Share My Testimony"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ResearchFeedback() {
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [err, setErr]           = useState("");
  const [search, setSearch]     = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const [selected, setSelected] = useState(new Set());

  const load = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      const [ftRows, subRows] = await Promise.all([
        sb("first_timers?select=id,full_name,service_feedback,service_date,gender,phone&order=service_date.desc&limit=1000").catch(() => []),
        sb("feedback_submissions?select=*&order=submitted_at.desc&limit=1000").catch(() => []),
      ]);

      const merged = [];
      (ftRows || []).forEach(r => {
        if (r.service_feedback && r.service_feedback.trim()) {
          merged.push({
            id: `ft-${r.id}`,
            display_name: r.full_name || "Anonymous",
            gender: r.gender || null,
            phone:  r.phone  || null,
            feedback: r.service_feedback,
            date: r.service_date || "",
            source: "First-Timer Form",
          });
        }
      });
      (subRows || []).forEach(r => {
        if (r.feedback && r.feedback.trim()) {
          merged.push({
            id: `sub-${r.id}`,
            display_name: r.name || "Anonymous",
            gender: r.gender || null,
            phone:  r.phone  || null,
            feedback: r.feedback,
            date: r.submitted_at ? r.submitted_at.slice(0, 10) : "",
            source: "Feedback Form",
          });
        }
      });
      merged.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      setRows(merged);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = rows.filter(r => {
    if (search) {
      const q = search.toLowerCase();
      if (!r.display_name.toLowerCase().includes(q) && !r.feedback.toLowerCase().includes(q)) return false;
    }
    if (dateFrom && r.date < dateFrom) return false;
    if (dateTo   && r.date > dateTo)   return false;
    return true;
  });

  const { visibleCount, onScroll } = usePagedScroll(`${search}|${dateFrom}|${dateTo}`, filtered.length, 10);
  const pageRows = filtered.slice(0, visibleCount);

  const allFilteredIds = filtered.map(r => r.id);
  const allSelected    = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const someSelected   = allFilteredIds.some(id => selected.has(id));
  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => {
    setSelected(prev => {
      const n = new Set(prev);
      allFilteredIds.forEach(id => allSelected ? n.delete(id) : n.add(id));
      return n;
    });
  };
  const clearDates = () => { setDateFrom(""); setDateTo(""); };

  const downloadCSV = () => {
    const toExport = filtered.filter(r => selected.has(r.id));
    if (!toExport.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Name", "Gender", "Phone", "Date", "Source", "Feedback"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => [
        escape(r.display_name), escape(r.gender), escape(r.phone),
        escape(r.date), escape(r.source), escape(r.feedback),
      ].join(",")),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    const dateLabel = dateFrom || dateTo ? `_${dateFrom || "start"}_to_${dateTo || "end"}` : `_${new Date().toISOString().slice(0, 10)}`;
    a.href = url; a.download = `envoys_service_feedback${dateLabel}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const selectedCount = filtered.filter(r => selected.has(r.id)).length;

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}

      <PageHeader
        title="Service Feedback"
        subtitle={`${rows.length} response${rows.length !== 1 ? "s" : ""} from all sources`}
        action={
          <button
            style={{
              ...btn("primary"),
              background: selectedCount > 0 ? C.research : C.border,
              color:       selectedCount > 0 ? "#fff"      : C.textMuted,
              cursor:      selectedCount > 0 ? "pointer"   : "not-allowed",
              border: "none",
            }}
            onClick={downloadCSV} disabled={selectedCount === 0}>
            <Download size={14} />Download{selectedCount > 0 ? ` (${selectedCount})` : ""}
          </button>
        }
      />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total Responses" value={rows.length}     icon={FileText} accent={C.research} />
        <StatCard label="Matching Filter" value={filtered.length} icon={Filter}   accent={C.green}    />
        <StatCard label="Selected"        value={selectedCount}   icon={Download} accent={selectedCount > 0 ? C.research : C.textMuted}
          />
      </div>

      <div className="mobile-compact-filter research-filter" style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.researchLight, borderRadius: 10, border: `1px solid ${C.researchBorder}`,
      }}>
        <Calendar size={14} color={C.research} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginRight: 4, whiteSpace: "nowrap" }}>
          Filter by date:
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>From</span>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ ...inputBase, width: 148 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>To</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ ...inputBase, width: 148 }} />
          </div>
          {(dateFrom || dateTo) && (
            <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={clearDates}><X size={12} />Clear</button>
          )}
        </div>
        <div style={{ position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 200, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      {selectedCount > 0 && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", marginBottom: 12,
          background: `${alpha(C.research, 7.1)}`, borderRadius: 8, border: `1px solid ${alpha(C.research, 18.8)}`,
          fontSize: 13, color: C.research, fontWeight: 600, flexWrap: "wrap", gap: 10,
        }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <CheckCircle size={14} />{selectedCount} response{selectedCount !== 1 ? "s" : ""} selected
          </span>
          <button style={{ ...btn("primary", { padding: "6px 14px", fontSize: 12 }), background: C.research }} onClick={downloadCSV}>
            <Download size={13} />Download CSV
          </button>
        </div>
      )}

      {loading ? (
        <SkeletonList rows={6} />
      ) : filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <FileText size={32} style={{ marginBottom: 10, opacity: .4 }} />
          <div style={{ fontWeight: 700, fontFamily: F.head }}>
            {rows.length === 0 ? "No feedback responses yet." : "No responses match your filters."}
          </div>
          {rows.length === 0 && (
            <p style={{ fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
              Use the Feedback QR Code page to share the feedback form link with members.
            </p>
          )}
        </div>
      ) : (
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          <div className="mc-scroll mobile-data-table research-feedback-table" onScroll={onScroll} style={{ overflowX: "auto", overflowY: "auto", maxHeight: 640 }}>
          <div style={{
            display: "grid", gridTemplateColumns: "40px 1fr 100px 80px 130px 1fr", minWidth: 820,
            padding: "10px 16px", background: C.bg, borderBottom: `1px solid ${C.border}`, gap: 10, alignItems: "center",
            position: "sticky", top: 0, zIndex: 2,
          }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div onClick={toggleAll} style={{
                width: 18, height: 18, borderRadius: 4, cursor: "pointer",
                border: `2px solid ${someSelected ? C.research : C.border}`,
                background: allSelected ? C.research : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s",
              }}>
                {allSelected && <CheckCircle size={11} color="#fff" strokeWidth={3} />}
                {!allSelected && someSelected && <div style={{ width: 8, height: 2, background: C.research, borderRadius: 1 }} />}
              </div>
            </div>
            {["Respondent", "Date", "Gender", "Source", "Feedback"].map(h => (
              <div key={h} style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".07em", fontFamily: F.head }}>{h}</div>
            ))}
          </div>

          {pageRows.map((r, i) => {
            const isChecked = selected.has(r.id);
            return (
              <div key={r.id} onClick={() => toggleRow(r.id)}
                style={{
                  display: "grid", gridTemplateColumns: "40px 1fr 100px 80px 130px 1fr", minWidth: 820,
                  padding: "12px 16px", gap: 10, alignItems: "flex-start",
                  borderBottom: i < pageRows.length - 1 ? `1px solid ${C.border}` : "none",
                  background: isChecked ? `${alpha(C.research, 3.1)}` : C.surface,
                  cursor: "pointer", transition: "background .12s",
                }}
                onMouseOver={e => { if (!isChecked) e.currentTarget.style.background = C.greenXLight; }}
                onMouseOut={e => { e.currentTarget.style.background = isChecked ? `${alpha(C.research, 3.1)}` : C.surface; }}>
                <div style={{ display: "flex", justifyContent: "center", paddingTop: 2 }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 4,
                    border: `2px solid ${isChecked ? C.research : C.border}`,
                    background: isChecked ? C.research : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s",
                  }}>{isChecked && <CheckCircle size={11} color="#fff" strokeWidth={3} />}</div>
                </div>
                <div>
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%", background: C.researchLight,
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 800, color: C.research, fontSize: 12, fontFamily: F.head,
                    marginBottom: 3, border: `1.5px solid ${C.researchBorder}`,
                  }}>{(r.display_name.charAt(0) || "?").toUpperCase()}</div>
                  <div style={{ fontWeight: 600, fontSize: 13, fontFamily: F.head, color: C.textPrimary }}>{r.display_name}</div>
                  {r.phone && <div style={{ fontSize: 11, color: C.textMuted }}>{r.phone}</div>}
                </div>
                <div style={{ fontSize: 12, color: C.textSecondary, paddingTop: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}><Calendar size={11} color={C.textMuted} />{r.date || "—"}</div>
                </div>
                <div style={{ fontSize: 12, color: C.textSecondary, paddingTop: 6 }}>{r.gender || <span style={{ color: C.textMuted }}>—</span>}</div>
                <div style={{ paddingTop: 5 }}>
                  <span style={badge(
                    r.source === "Feedback Form" ? C.research : C.green,
                    r.source === "Feedback Form" ? C.researchLight : C.greenLight,
                    { fontSize: 10 }
                  )}>{r.source}</span>
                </div>
                <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6, paddingTop: 4, wordBreak: "break-word" }}>{r.feedback}</div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span>
            Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> response{filtered.length !== 1 ? "s" : ""} matching your filters (of {rows.length} total)
          </span>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GeneralFeedback — mirrors ResearchFeedback's UI, but scoped ONLY to
// responses submitted through the public Feedback QR form
// (feedback_submissions table). Does NOT merge in first_timers.service_feedback.
// ─────────────────────────────────────────────────────────────────────────────

function GeneralFeedback() {
  const [rows, setRows]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [err, setErr]           = useState("");
  const [search, setSearch]     = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo]     = useState("");
  const [selected, setSelected] = useState(new Set());

  const load = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      const subRows = await sb("feedback_submissions?select=*&order=submitted_at.desc&limit=1000").catch(() => []);
      const mapped = (subRows || [])
        .filter(r => r.feedback && r.feedback.trim())
        .map(r => ({
          id: r.id,
          display_name: r.name || "Anonymous",
          gender: r.gender || null,
          phone: r.phone || null,
          feedback: r.feedback,
          date: r.submitted_at ? r.submitted_at.slice(0, 10) : "",
        }));
      setRows(mapped);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = rows.filter(r => {
    if (search) {
      const q = search.toLowerCase();
      if (!r.display_name.toLowerCase().includes(q) && !r.feedback.toLowerCase().includes(q)) return false;
    }
    if (dateFrom && r.date < dateFrom) return false;
    if (dateTo   && r.date > dateTo)   return false;
    return true;
  });

  const { visibleCount, onScroll } = usePagedScroll(`${search}|${dateFrom}|${dateTo}`, filtered.length, 10);
  const pageRows = filtered.slice(0, visibleCount);

  const allFilteredIds = filtered.map(r => r.id);
  const allSelected    = allFilteredIds.length > 0 && allFilteredIds.every(id => selected.has(id));
  const someSelected   = allFilteredIds.some(id => selected.has(id));
  const toggleRow = (id) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => {
    setSelected(prev => {
      const n = new Set(prev);
      allFilteredIds.forEach(id => allSelected ? n.delete(id) : n.add(id));
      return n;
    });
  };
  const clearDates = () => { setDateFrom(""); setDateTo(""); };

  const downloadCSV = () => {
    const toExport = filtered.filter(r => selected.has(r.id));
    if (!toExport.length) return;
    const escape = (v) => {
      if (v === null || v === undefined) return "";
      const str = String(v).replace(/"/g, '""');
      return str.includes(",") || str.includes('"') || str.includes("\n") ? `"${str}"` : str;
    };
    const header = ["Name", "Gender", "Phone", "Date", "Feedback"];
    const csvRows = [
      header.join(","),
      ...toExport.map(r => [
        escape(r.display_name), escape(r.gender), escape(r.phone),
        escape(r.date), escape(r.feedback),
      ].join(",")),
    ];
    const blob = new Blob([csvRows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    const dateLabel = dateFrom || dateTo ? `_${dateFrom || "start"}_to_${dateTo || "end"}` : `_${new Date().toISOString().slice(0, 10)}`;
    a.href = url; a.download = `envoys_general_feedback${dateLabel}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const selectedCount = filtered.filter(r => selected.has(r.id)).length;

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}

      <PageHeader
        title="General Feedback"
        subtitle={`${rows.length} response${rows.length !== 1 ? "s" : ""} submitted via the Feedback QR form`}
        action={
          <button
            style={{
              ...btn("primary"),
              background: selectedCount > 0 ? C.research : C.border,
              color:       selectedCount > 0 ? "#fff"      : C.textMuted,
              cursor:      selectedCount > 0 ? "pointer"   : "not-allowed",
              border: "none",
            }}
            onClick={downloadCSV} disabled={selectedCount === 0}>
            <Download size={14} />Download{selectedCount > 0 ? ` (${selectedCount})` : ""}
          </button>
        }
      />

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total Responses" value={rows.length}     icon={FileText} accent={C.research} />
        <StatCard label="Matching Filter" value={filtered.length} icon={Filter}   accent={C.green}    />
        <StatCard label="Selected"        value={selectedCount}   icon={Download} accent={selectedCount > 0 ? C.research : C.textMuted}
          />
      </div>

      <div className="mobile-compact-filter general-feedback-filter" style={{
        display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center",
        marginBottom: 16, padding: "12px 16px",
        background: C.researchLight, borderRadius: 10, border: `1px solid ${C.researchBorder}`,
      }}>
        <Calendar size={14} color={C.research} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, marginRight: 4, whiteSpace: "nowrap" }}>
          Filter by date:
        </span>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>From</span>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ ...inputBase, width: 148 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textMuted, whiteSpace: "nowrap" }}>To</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ ...inputBase, width: 148 }} />
          </div>
          {(dateFrom || dateTo) && (
            <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={clearDates}><X size={12} />Clear</button>
          )}
        </div>
        <div style={{ position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: 200, paddingLeft: 30 }}  aria-label="Search records" />
        </div>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      {selectedCount > 0 && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", marginBottom: 12,
          background: `${alpha(C.research, 7.1)}`, borderRadius: 8, border: `1px solid ${alpha(C.research, 18.8)}`,
          fontSize: 13, color: C.research, fontWeight: 600, flexWrap: "wrap", gap: 10,
        }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <CheckCircle size={14} />{selectedCount} response{selectedCount !== 1 ? "s" : ""} selected
          </span>
          <button style={{ ...btn("primary", { padding: "6px 14px", fontSize: 12 }), background: C.research }} onClick={downloadCSV}>
            <Download size={13} />Download CSV
          </button>
        </div>
      )}

      {loading ? (
        <SkeletonList rows={6} />
      ) : filtered.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <FileText size={32} style={{ marginBottom: 10, opacity: .4 }} />
          <div style={{ fontWeight: 700, fontFamily: F.head }}>
            {rows.length === 0 ? "No feedback responses via the QR form yet." : "No responses match your filters."}
          </div>
          {rows.length === 0 && (
            <p style={{ fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
              Use the Feedback QR Code page to share the feedback form link with members.
            </p>
          )}
        </div>
      ) : (
        <div style={{ ...card, padding: 0, overflow: "hidden" }}>
          <div className="mc-scroll mobile-data-table general-feedback-table" onScroll={onScroll} style={{ overflowX: "auto", overflowY: "auto", maxHeight: 640 }}>
          <div style={{
            display: "grid", gridTemplateColumns: "40px 1fr 100px 80px 1fr", minWidth: 680,
            padding: "10px 16px", background: C.bg, borderBottom: `1px solid ${C.border}`, gap: 10, alignItems: "center",
            position: "sticky", top: 0, zIndex: 2,
          }}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div onClick={toggleAll} style={{
                width: 18, height: 18, borderRadius: 4, cursor: "pointer",
                border: `2px solid ${someSelected ? C.research : C.border}`,
                background: allSelected ? C.research : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s",
              }}>
                {allSelected && <CheckCircle size={11} color="#fff" strokeWidth={3} />}
                {!allSelected && someSelected && <div style={{ width: 8, height: 2, background: C.research, borderRadius: 1 }} />}
              </div>
            </div>
            {["Respondent", "Date", "Gender", "Feedback"].map(h => (
              <div key={h} style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, textTransform: "uppercase", letterSpacing: ".07em", fontFamily: F.head }}>{h}</div>
            ))}
          </div>

          {pageRows.map((r, i) => {
            const isChecked = selected.has(r.id);
            return (
              <div key={r.id} onClick={() => toggleRow(r.id)}
                style={{
                  display: "grid", gridTemplateColumns: "40px 1fr 100px 80px 1fr", minWidth: 680,
                  padding: "12px 16px", gap: 10, alignItems: "flex-start",
                  borderBottom: i < pageRows.length - 1 ? `1px solid ${C.border}` : "none",
                  background: isChecked ? `${alpha(C.research, 3.1)}` : C.surface,
                  cursor: "pointer", transition: "background .12s",
                }}
                onMouseOver={e => { if (!isChecked) e.currentTarget.style.background = C.greenXLight; }}
                onMouseOut={e => { e.currentTarget.style.background = isChecked ? `${alpha(C.research, 3.1)}` : C.surface; }}>
                <div style={{ display: "flex", justifyContent: "center", paddingTop: 2 }}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 4,
                    border: `2px solid ${isChecked ? C.research : C.border}`,
                    background: isChecked ? C.research : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center", transition: "all .15s",
                  }}>{isChecked && <CheckCircle size={11} color="#fff" strokeWidth={3} />}</div>
                </div>
                <div>
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%", background: C.researchLight,
                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 800, color: C.research, fontSize: 12, fontFamily: F.head,
                    marginBottom: 3, border: `1.5px solid ${C.researchBorder}`,
                  }}>{(r.display_name.charAt(0) || "?").toUpperCase()}</div>
                  <div style={{ fontWeight: 600, fontSize: 13, fontFamily: F.head, color: C.textPrimary }}>{r.display_name}</div>
                  {r.phone && <div style={{ fontSize: 11, color: C.textMuted }}>{r.phone}</div>}
                </div>
                <div style={{ fontSize: 12, color: C.textSecondary, paddingTop: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}><Calendar size={11} color={C.textMuted} />{r.date || "—"}</div>
                </div>
                <div style={{ fontSize: 12, color: C.textSecondary, paddingTop: 6 }}>{r.gender || <span style={{ color: C.textMuted }}>—</span>}</div>
                <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6, paddingTop: 4, wordBreak: "break-word" }}>{r.feedback}</div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span>
            Showing <strong>{Math.min(visibleCount, filtered.length)}</strong> of <strong>{filtered.length}</strong> response{filtered.length !== 1 ? "s" : ""} matching your filters (of {rows.length} total)
          </span>
        </div>
      )}
    </div>
  );
}

// ║  END MODULE: RESEARCH TEAM — SERVICE FEEDBACK VIEWER                      ║




// ║  MODULE: ADMIN — USER MANAGEMENT & OVERVIEW                               ║
// ║  Includes: AdminOverview, AdminUsers, AdminAddUser                        ║

// ─────────────────────────────────────────────────────────────────────────────
// v6.3 — MyProfilePage: self-service display name + password changes.
// ─────────────────────────────────────────────────────────────────────────────

function MyProfilePage({ currentUser, username, role, onRenamed }) {
  const ri = ROLE_META[role] || ROLE_META.expteam;
  const [account, setAccount] = useState(null);
  const [loadErr, setLoadErr] = useState("");

  const [newName, setNewName]   = useState(currentUser || "");
  const [namePwd, setNamePwd]   = useState("");
  const [nameMsg, setNameMsg]   = useState("");
  const [nameErr, setNameErr]   = useState("");
  const [savingName, setSavingName] = useState(false);

  const [curPwd, setCurPwd]   = useState("");
  const [newPwd, setNewPwd]   = useState("");
  const [confPwd, setConfPwd] = useState("");
  const [pwdMsg, setPwdMsg]   = useState("");
  const [pwdErr, setPwdErr]   = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        let rows = [];
        if (username) {
          rows = await sb(`app_users?username=eq.${encodeURIComponent(username)}&select=*&limit=1`);
        }
        if ((!rows || rows.length === 0) && currentUser) {
          rows = await sb(`app_users?display_name=eq.${encodeURIComponent(currentUser)}&select=*&limit=2`);
        }
        if (rows && rows.length === 1) setAccount(rows[0]);
        else setLoadErr("Could not uniquely identify your account — please sign out and back in, then retry.");
      } catch (e) { setLoadErr(e.message); }
    })();
  }, [username, currentUser]);

  const verifyCurrent = async (pwd) => {
    const hashed = await hashPassword(account.username, pwd);
    return account.password_hash === hashed || account.password_hash === pwd; // second check: legacy plaintext row
  };

  const saveName = async () => {
    const trimmed = newName.trim();
    if (!trimmed) { setNameErr("Display name cannot be empty."); return; }
    if (trimmed === account.display_name) { setNameErr("That's already your display name."); return; }
    if (!namePwd.trim()) { setNameErr("Enter your current password to confirm."); return; }
    setSavingName(true); setNameErr(""); setNameMsg("");
    try {
      if (!(await verifyCurrent(namePwd.trim()))) {
        setNameErr("Current password is incorrect."); setSavingName(false); return;
      }
      const oldName = account.display_name;
      await cascadeRename(oldName, trimmed);
      await sb(`app_users?id=eq.${account.id}`, {
        method: "PATCH", body: JSON.stringify({ display_name: trimmed }),
      });
      setAccount(a => ({ ...a, display_name: trimmed }));
      setNamePwd("");
      setNameMsg("Display name updated — your assignments and call history have been carried over.");
      toast.success("Display name updated.");
      onRenamed?.(trimmed);
    } catch (e) { setNameErr(e.message); }
    setSavingName(false);
  };

  const savePwd = async () => {
    if (!curPwd.trim() || !newPwd.trim()) { setPwdErr("Fill in all password fields."); return; }
    if (newPwd.trim().length < 6) { setPwdErr("New password must be at least 6 characters."); return; }
    if (newPwd.trim() !== confPwd.trim()) { setPwdErr("New passwords don't match."); return; }
    setSavingPwd(true); setPwdErr(""); setPwdMsg("");
    try {
      if (!(await verifyCurrent(curPwd.trim()))) {
        setPwdErr("Current password is incorrect."); setSavingPwd(false); return;
      }
      await sb(`app_users?id=eq.${account.id}`, {
        method: "PATCH",
        body: JSON.stringify({ password_hash: await hashPassword(account.username, newPwd.trim()) }),
      });
      setCurPwd(""); setNewPwd(""); setConfPwd("");
      setPwdMsg("Password updated. Use it from your next sign-in.");
      toast.success("Password updated.");
    } catch (e) { setPwdErr(e.message); }
    setSavingPwd(false);
  };

  if (loadErr) return <div className="page-enter"><Alert type="error" msg={loadErr} /></div>;
  if (!account) return <SkeletonList rows={2} />;

  return (
    <div className="page-enter" style={{ maxWidth: 640 }}>
      <PageHeader title="My Profile" subtitle="Manage your own account details" />

      {/* Identity card */}
      <div style={{ ...card, marginBottom: 20, display: "flex", alignItems: "center", gap: 14 }}>
        <Avatar name={account.display_name || account.username} size={48} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 16, fontFamily: F.head }}>{account.display_name}</div>
          <div style={{ fontSize: 12, color: C.textMuted }}>@{account.username}</div>
        </div>
        <span style={badge(ri.color, ri.bg)}>{ri.label}</span>
      </div>

      {/* Display name */}
      <div style={{ ...card, marginBottom: 20 }}>
        <SH title="Change Display Name" icon={Edit3} />
        <Alert type="error"   msg={nameErr} onClose={() => setNameErr("")} />
        <Alert type="success" msg={nameMsg} onClose={() => setNameMsg("")} />
        <FieldInput label="Display Name" id="pf-name" value={newName} onChange={e => setNewName(e.target.value)}
          hint="Shown across the dashboard. Your assignments and history move with it automatically." />
        <FieldInput label="Current Password" id="pf-name-pwd" type="password" value={namePwd}
          onChange={e => setNamePwd(e.target.value)} placeholder="Confirm it's you" />
        <button style={btn("primary")} onClick={saveName} disabled={savingName}>
          {savingName ? "Saving…" : "Update Display Name"}
        </button>
      </div>

      {/* Password */}
      <div style={card}>
        <SH title="Change Password" icon={Shield} />
        <Alert type="error"   msg={pwdErr} onClose={() => setPwdErr("")} />
        <Alert type="success" msg={pwdMsg} onClose={() => setPwdMsg("")} />
        <FieldInput label="Current Password" id="pf-cur" type="password" value={curPwd} onChange={e => setCurPwd(e.target.value)} />
        <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <FieldInput label="New Password" id="pf-new" type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)} hint="At least 6 characters" />
          <FieldInput label="Confirm New Password" id="pf-conf" type="password" value={confPwd} onChange={e => setConfPwd(e.target.value)} />
        </div>
        <button style={btn("primary")} onClick={savePwd} disabled={savingPwd}>
          {savingPwd ? "Saving…" : "Update Password"}
        </button>
      </div>
    </div>
  );
}

function AdminOverview({ setActive }) {
  const [counts, setCounts] = useState({ ft: 0, fb: 0, flagged: 0, users: 0, pending: 0 });
  useEffect(() => {
    (async () => {
      try {
        const [ft, fb, fl, us, pend] = await Promise.all([
          sb("first_timers?select=id"),
          sb("call_feedback?select=id"),
          sb("call_feedback?flagged_for_pastoral=eq.true&select=id"),
          sb("app_users?select=id"),
          sb("app_users?is_pending=eq.true&select=id").catch(() => []),
        ]);
        setCounts({
          ft: (ft||[]).length, fb: (fb||[]).length, flagged: (fl||[]).length,
          users: (us||[]).length, pending: (pend||[]).length,
        });
      } catch {}
    })();
  }, []);

  return (
    <div className="page-enter">
      <PageHeader title="Admin Overview" subtitle="System-wide summary" />
      {counts.pending > 0 && (
        <div style={{
          ...card, marginBottom: 20, padding: "12px 16px",
          background: C.goldLight, border: `1px solid ${alpha(C.gold, 18.8)}`, borderLeft: `3px solid ${C.gold}`,
          display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
        }}>
          <UserPlus size={16} color={C.goldDark} />
          <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: C.goldDark }}>
            {counts.pending} account request{counts.pending !== 1 ? "s" : ""} awaiting your approval
          </span>
          <button style={btn("gold", { padding: "6px 14px", fontSize: 12 })} onClick={() => setActive("admin_users")}>
            Review Requests
          </button>
        </div>
      )}
      <div className="g4 admin-overview-stats" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 28 }}>
        <StatCard label="First-Timers"  value={counts.ft}      icon={Users}   accent={C.green}   />
        <StatCard label="Calls Logged"  value={counts.fb}      icon={Phone}   accent={C.greenMid}/>
        <StatCard label="Flagged"       value={counts.flagged}  icon={Flag}    accent={C.flag}    />
        <StatCard label="System Users"  value={counts.users}   icon={Shield}  accent={C.goldDark}/>
      </div>
      <div style={{ marginBottom: 24 }}><BirthdaysWidget /></div>

      <div style={{
        marginBottom: 12, fontWeight: 700, fontSize: 13, color: C.textMuted,
        fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em",
      }}>Quick Actions</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 12 }}>
        {[
          { id: "admin_users",    label: "Manage Users",   icon: Users,    desc: "View, edit and deactivate staff accounts"        },
          { id: "admin_adduser",  label: "Add New User",   icon: UserPlus, desc: "Create a new staff account and assign a role"    },
          { id: "firsttimers",   label: "First-Timers",   icon: Users,    desc: "Browse and edit all visitor records"             },
          { id: "report",        label: "Full Report",    icon: BarChart2,desc: "View the Pastoral retention dashboard"           },
          { id: "appraisal_qr",  label: "Appraisal QR",   icon: QrCode,   desc: "Get the Stewards Appraisal link and QR code"     },
          { id: "flagged",       label: "Flagged Records",icon: Flag,     desc: "Review escalated cases"                         },
        ].map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} onClick={() => setActive(item.id)}
              style={{
                ...card, textAlign: "left", cursor: "pointer", padding: "1rem",
                transition: "all .15s", display: "flex", gap: 12, alignItems: "flex-start",
                border: `1px solid ${C.border}`,
              }}
              onMouseOver={e => { e.currentTarget.style.borderColor = C.green; e.currentTarget.style.boxShadow = SHADOW.md; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = SHADOW.xs; }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8, background: C.greenLight,
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <Icon size={16} color={C.green} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, fontFamily: F.head, marginBottom: 3 }}>{item.label}</div>
                <div style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.5 }}>{item.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 28 }}>
        <div style={{
          marginBottom: 12, fontWeight: 700, fontSize: 13, color: C.textMuted,
          fontFamily: F.head, textTransform: "uppercase", letterSpacing: ".07em",
        }}>Bulk Data Import</div>
        <CSVImport />
      </div>
    </div>
  );
}

// Roles that should share one filter tab instead of two separate ones —
// e.g. "Soul Care Admin" accounts show up under the same "Soul Care" tab as
// regular "Soul Care" accounts, just sorted to the top of that list.
const ROLE_GROUPS = {
  soulcare: "soulcare", soulcareadmin: "soulcare",
  expteam: "expteam", experienceadmin: "expteam",
};
const GROUP_LABELS = {
  soulcare: "Soul Care",
  expteam: "Experience Team",
};
const ADMIN_VARIANT_ROLES = new Set(["soulcareadmin", "experienceadmin"]);
const groupOf = (u) => ROLE_GROUPS[u.role] || u.role;
const groupLabel = (g) => GROUP_LABELS[g] || ROLE_META[g]?.label || g;

function AdminUsers({ onEdit }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    setErr("");
    try { setUsers((await sb("app_users?order=created_at.desc")) || []); }
    catch (e) { setErr(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const toggleActive = async (u) => {
    try {
      await sb(`app_users?id=eq.${u.id}`, { method: "PATCH", body: JSON.stringify({ is_active: !u.is_active }) });
      setMsg(`${u.username} ${u.is_active ? "deactivated" : "reactivated"}.`);
      toast.success(`${u.username} ${u.is_active ? "deactivated" : "reactivated"}.`);
      load();
    } catch (e) { setErr(e.message); }
  };

  const approve = async (u) => {
    try {
      await sb(`app_users?id=eq.${u.id}`, {
        method: "PATCH", body: JSON.stringify({ is_active: true, is_pending: false }),
      });
      setMsg(`${u.display_name || u.username} approved — they can now sign in.`);
      toast.success(`${u.display_name || u.username} approved.`);
      load();
    } catch (e) { setErr(e.message); }
  };

  const reject = async (u) => {
    if (!window.confirm(`Reject and delete the account request from "${u.display_name || u.username}"?`)) return;
    try {
      await sb(`app_users?id=eq.${u.id}`, { method: "DELETE", prefer: "return=minimal" });
      setMsg("Request rejected.");
      toast.info("Account request rejected.");
      load();
    } catch (e) { setErr(e.message); }
  };

  const pendingCount = users.filter(u => u.is_pending).length;

  const roleCounts = {};
  users.forEach(u => { const g = groupOf(u); roleCounts[g] = (roleCounts[g] || 0) + 1; });
  const roleFilters = [
    { k: "all", label: "All", count: users.length },
    ...Object.keys(roleCounts)
      .sort((a, b) => groupLabel(a).localeCompare(groupLabel(b)))
      .map(g => ({ k: g, label: groupLabel(g), count: roleCounts[g] })),
  ];

  const roleScoped = roleFilter === "all" ? users : users.filter(u => groupOf(u) === roleFilter);
  const tierOf = (u) => u.is_pending ? 0 : u.is_active ? 1 : 2; // pending first, active next, deactivated last
  const roleRank = (u) => ADMIN_VARIANT_ROLES.has(u.role) ? 0 : 1; // admin variant first within a merged group
  const sorted = [...roleScoped].sort((a, b) => {
    const t = tierOf(a) - tierOf(b);
    if (t !== 0) return t;
    const r = roleRank(a) - roleRank(b);
    if (r !== 0) return r;
    return (a.display_name || a.username || "").localeCompare(b.display_name || b.username || "");
  });
  const { visibleCount, onScroll } = usePagedScroll(`users|${roleFilter}`, sorted.length, 10);

  return (

    <div className="page-enter">
      <PageHeader title="System Users"
        subtitle={`${sorted.length} of ${users.length} account${users.length !== 1 ? "s" : ""}${pendingCount ? ` · ${pendingCount} pending approval` : ""}`}
        action={<button style={btn("ghost")} onClick={load}><RefreshCw size={14} /></button>} />

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
        {roleFilters.map(f => (
          <button key={f.k} onClick={() => setRoleFilter(f.k)} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: roleFilter === f.k ? C.soul : C.bg, color: roleFilter === f.k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${roleFilter === f.k ? C.soul : C.border}`,
          }}>
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      <Alert type="error"   msg={err} onClose={() => setErr("")} />
      <Alert type="success" msg={msg} onClose={() => setMsg("")} />
      {loading ? <SkeletonList rows={5} /> : (
        <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
        <div style={{ display: "grid", gap: 8 }}>
          {sorted.slice(0, visibleCount).map(u => {
            const rm = ROLE_META[u.role] || ROLE_META.dofficer;
            return (
              <div key={u.id} style={{
                ...card, display: "flex", justifyContent: "space-between",
                alignItems: "center", flexWrap: "wrap", gap: 12, padding: "12px 16px",
                opacity: u.is_active || u.is_pending ? 1 : .55,
                borderLeft: u.is_pending ? `3px solid ${C.gold}` : `1px solid ${C.border}`,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Avatar name={u.display_name || u.username} size={40} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{u.display_name || u.username}</div>
                    <div style={{ fontSize: 12, color: C.textMuted }}>
                      @{u.username}{u.created_at ? ` · Joined ${u.created_at.slice(0, 10)}` : ""}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={badge(rm.color, rm.bg)}>{rm.label}</span>
                  {u.is_pending ? (
                    <>
                      <span style={badge(C.goldDark, C.goldLight)}><Clock size={11} />Pending Approval</span>
                      <button style={btn("primary", { padding: "6px 12px", fontSize: 12 })} onClick={() => approve(u)}>
                        <CheckCircle size={12} />Approve
                      </button>
                      <button style={btn("danger", { padding: "6px 12px", fontSize: 12 })} onClick={() => reject(u)}>
                        <X size={12} />Reject
                      </button>
                      <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={() => onEdit(u)}>
                        <Edit3 size={12} />Edit Role
                      </button>
                    </>
                  ) : (
                    <>
                      {!u.is_active && <span style={badge(C.danger, C.dangerLight)}>Inactive</span>}
                      <button style={btn("ghost", { padding: "6px 12px", fontSize: 12 })} onClick={() => onEdit(u)}>
                        <Edit3 size={12} />Edit
                      </button>
                      <button
                        style={btn(u.is_active ? "danger" : "ghost", { padding: "6px 12px", fontSize: 12 })}
                        onClick={() => toggleActive(u)}>
                        {u.is_active ? "Deactivate" : "Reactivate"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {sorted.length === 0 && <p style={{ color: C.textMuted, textAlign: "center", marginTop: 40 }}>No users in this department.</p>}
        </div>
        </div>
      )}
    </div>
  );
}

function AdminAddUser({ editUser, onSuccess, onCancel }) {
  const [form, setForm] = useState({
    username:     editUser?.username     || "",
    password:     "",
    display_name: editUser?.display_name || "",
    role:         editUser?.role         || "expteam",
    is_active:    editUser?.is_active    ?? true,
  });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const settersRef = useRef({});
  const set = useCallback((key) => {
    if (!settersRef.current[key]) {
      settersRef.current[key] = (valOrEvt) => {
        const val = valOrEvt && valOrEvt.target !== undefined ? valOrEvt.target.value : valOrEvt;
        setForm(f => ({ ...f, [key]: val }));
      };
    }
    return settersRef.current[key];
  }, []);

  const submit = async () => {
    if (!form.username.trim()) { setErr("Username is required."); return; }
    if (!editUser && !form.password.trim()) { setErr("Password is required for new users."); return; }

    const uname = form.username.trim().toLowerCase();
    if (editUser && uname !== editUser.username && !form.password.trim()) {
      setErr("Changing a username requires setting the password again (enter it in the password field).");
      return;
    }

    setLoading(true); setErr("");
    try {
      const payload = {
        username:     uname,
        display_name: form.display_name.trim() || form.username.trim(),
        role:         form.role,
        is_active:    form.is_active,
        ...(form.password.trim()
          ? { password_hash: await hashPassword(uname, form.password.trim()) }
          : {}),
      };
      if (editUser?.id) {
        await sb(`app_users?id=eq.${editUser.id}`, { method: "PATCH", body: JSON.stringify(payload) });
      } else {
        await sb("app_users", { method: "POST", body: JSON.stringify(payload) });
      }
      onSuccess();
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  return (
    <div style={card} className="page-enter">
      <PageHeader title={editUser ? "Edit User" : "Add New User"}
        action={onCancel && (
          <button style={btn("ghost")} onClick={onCancel}><ArrowLeft size={14} />Back</button>
        )} />
      <Alert type="error" msg={err} onClose={() => setErr("")} />
      <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
        <FieldInput label="Username" id="un" required value={form.username} onChange={set("username")}
          placeholder="e.g. soulcare1" hint="Lowercase, no spaces. Used to log in." />
        <FieldInput label="Display Name" id="dn" value={form.display_name} onChange={set("display_name")}
          placeholder="e.g. Tunde Adeyemi" hint="Full name shown on dashboard" />
      </div>
      <FieldInput label={editUser ? "New Password (leave blank to keep current)" : "Password"} id="pw"
        type="password" required={!editUser} value={form.password} onChange={set("password")} placeholder="••••••••" />
     <FieldInput label="Role" id="rl" type="select" required value={form.role} onChange={set("role")}
        options={[
          { value: "dofficer",      label: "Data Officer"    },
          { value: "expteam",       label: "Experience Team" },
          { value: "pasteam",       label: "Pastoral Team"   },
          { value: "soulcare",      label: "Soul Care"       },
          { value: "research",      label: "Research Team"   },
          { value: "testimonyteam", label: "Testimony Team"  },
          { value: "trainingteam",  label: "Training Team"   },
          { value: "admin",         label: "Admin"           },
          { value: "experienceadmin", label: "Experience Admin" },
          { value: "soulcareadmin",   label: "Soul Care Admin"  },
          { value: "connectcentre", label: "Connect Centre" },
        ]} />
      <div style={{
        background: C.greenXLight, borderRadius: 8, padding: "12px 14px", marginBottom: 16,
        fontSize: 13, color: C.textSecondary, lineHeight: 1.8,
      }}>
        <strong style={{ color: C.green }}>Role permissions:</strong><br />
        <strong>Data Officer</strong> — Add/edit first-timer records, generate QR code<br />
        <strong>Experience Team</strong> — My Calls, call queue, log feedback, flag for pastoral<br />
        <strong>Pastoral Team</strong> — Report, all feedback (with date filter), flagged records<br />
        <strong>Soul Care</strong> — Members/Stewards Care, care priority list, My New Converts<br />
        <strong>Soul Care Admin</strong> — Members/Stewards Care, care priority list, New Converts assignment, Potential Envoys<br />
        <strong>Research Team</strong> — View and download service feedback responses (CSV export)<br />
        <strong>Testimony Team</strong> — View and download Testimony Bank submissions (CSV export)<br />
        <strong>Training Team</strong> — View and download the Training Module (VIPs / Potential Envoys and New Converts due for Envoys Training)<br />
        <strong>Admin</strong> — All of the above + user management + bulk import<br />
        <strong>Experience Admin</strong> — Assign contacts to team members, view call queue and all feedback<br />
        <strong>Connect Centre</strong> — View and download Connect Centre feedback responses (CSV export) + user management<br />
      </div>

      <button style={{ ...btn("primary"), width: "100%", padding: 13, fontSize: 15 }}
        onClick={submit} disabled={loading}>
        {loading ? "Saving…" : editUser ? "Update User" : "Create User"}
      </button>
    </div>
  );
}


// ║  END MODULE: ADMIN — USER MANAGEMENT & OVERVIEW                           ║




// ║  MODULE: AUTHENTICATION — LOGIN                                                          ║


const SIGNUP_ROLES = [
  { value: "expteam",       label: "Experience Team" },
  { value: "soulcare",      label: "Soul Care"       },
  { value: "dofficer",      label: "Data Officer"    },
  { value: "pasteam",       label: "Pastoral Team"   },
  { value: "research",      label: "Research Team"   },
  { value: "testimonyteam", label: "Testimony Team"  },
  { value: "trainingteam",  label: "Training Team"   },
  { value: "connectcentre", label: "Connect Centre" },
];

function Login({ onLogin }) {
  const [mode, setMode] = useState("signin"); // "signin" | "request"

  // sign-in state
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  // request-access state
  const [rUser, setRUser]   = useState("");
  const [rName, setRName]   = useState("");
  const [rRole, setRRole]   = useState("");
  const [rPwd, setRPwd]     = useState("");
  const [rConf, setRConf]   = useState("");
  const [rErr, setRErr]     = useState("");
  const [rBusy, setRBusy]   = useState(false);
  const [rDone, setRDone]   = useState(false);

  const submit = async () => {
    if (!u.trim() || !p.trim()) { setErr("Enter your username and password."); return; }
    setLoading(true); setErr("");
    try {
      const uname = u.trim().toLowerCase();
      const rows = await sb(`app_users?username=eq.${uname}&is_active=eq.true&select=*`);
      if (!rows || rows.length === 0) {
        setErr("Invalid username or password.");
        setLoading(false); return;
      }
      const account = rows[0];
      const hashed = await hashPassword(uname, p.trim());
      if (account.password_hash === hashed) {
        onLogin(account.role, account.display_name || account.username, account.username);
      } else if (account.password_hash === p.trim()) {
        await sb(`app_users?id=eq.${account.id}`, {
          method: "PATCH", body: JSON.stringify({ password_hash: hashed }),
        }).catch(() => {});
        onLogin(account.role, account.display_name || account.username, account.username);
      } else {
        setErr("Incorrect password.");
      }
    } catch (e) { setErr(`Login failed: ${e.message}`); }
    setLoading(false);
  };

  const requestAccess = async () => {
    const uname = rUser.trim().toLowerCase();
    if (!/^[a-z0-9_.-]{3,24}$/.test(uname)) { setRErr("Username: 3–24 characters, lowercase letters, numbers, . _ - only."); return; }
    if (!rRole) { setRErr("Select the team you serve on."); return; }
    if (rPwd.trim().length < 6) { setRErr("Password must be at least 6 characters."); return; }
    if (rPwd.trim() !== rConf.trim()) { setRErr("Passwords don't match."); return; }
    setRBusy(true); setRErr("");
    try {
      const existing = await sb(`app_users?username=eq.${encodeURIComponent(uname)}&select=id&limit=1`);
      if (existing && existing.length > 0) {
        setRErr("That username is already taken — choose another.");
        setRBusy(false); return;
      }
      await sb("app_users", {
        method: "POST",
        body: JSON.stringify({
          username:      uname,
          display_name:  rName.trim() || uname,
          role:          rRole,
          password_hash: await hashPassword(uname, rPwd.trim()),
          is_active:     false,
          is_pending:    true,
        }),
      });
      setRDone(true);
    } catch (e) { setRErr(e.message); }
    setRBusy(false);
  };

  const switchMode = (m) => { setMode(m); setErr(""); setRErr(""); };

  return (
    <div className="login-wrap" style={{ background: C.bg, fontFamily: F.body }}>

      {/* ── Brand panel (unchanged from v6.2) ── */}
      <div className="login-brand" style={{
        background: "linear-gradient(160deg, #1B3A2D 0%, #143526 55%, #0F5228 100%)",
        position: "relative", overflow: "hidden",
        flexDirection: "column", justifyContent: "center", padding: "3.5rem 3rem",
      }}>
        <div style={{
          position: "absolute", top: -120, right: -120, width: 320, height: 320, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(212,146,42,.18), transparent 70%)",
        }} />
        <div style={{
          position: "absolute", bottom: -140, left: -100, width: 380, height: 380, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,.05), transparent 70%)",
        }} />
        <div style={{ position: "relative" }}>
          <Logo size={72} />
          <h1 style={{
            color: "#fff", fontFamily: F.head, fontWeight: 900, fontSize: 34,
            margin: "20px 0 6px", letterSpacing: "-.02em", lineHeight: 1.1,
          }}>
            THE <span style={{ color: C.goldMid }}>ENVOYS</span>
          </h1>
          <p className="login-kicker">MEMBERSHIP RETENTION PLATFORM</p>
          <h2 className="login-hero-title">Every connection<br /><span>deserves care.</span></h2>
          <p className="login-hero-copy">A shared workspace for welcoming people, following up with intention, and helping every person find their place.</p>
          <div className="login-verse" style={{ marginTop: 44, paddingLeft: 14, borderLeft: `3px solid ${C.gold}` }}>
            <p style={{
              color: "rgba(255,255,255,.85)", fontSize: 15, fontStyle: "italic",
              lineHeight: 1.7, margin: 0, maxWidth: 380,
            }}>
              "...turning information into insight and insight into impact."
            </p>
            <p style={{ color: C.goldMid, fontSize: 12, marginTop: 8, letterSpacing: ".1em", fontWeight: 700 }}>
              RETENTION
            </p>
          </div>
          <div className="login-verse" style={{ marginTop: 48, color: "rgba(255,255,255,.35)", fontSize: 11, letterSpacing: ".1em" }}>
            ENVOYSBYTE
          </div>
        </div>
      </div>

      {/* ── Form panel ── */}
      <div className="login-panel">
        <Card className="login-card">

          {mode === "signin" ? (
            <>
              <CardHeader className="login-card-header">
                <CardTitle>Welcome back</CardTitle>
                <CardDescription>Sign in to continue to your workspace.</CardDescription>
              </CardHeader>
              <CardContent className="login-card-content">
              {CREDS_MISSING && <CredsBanner />}
              <Alert type="error" msg={err} onClose={() => setErr("")} />
              <div onKeyDown={e => e.key === "Enter" && !loading && submit()}>
                <div className="login-field">
                  <UIlabel htmlFor="lu">Username</UIlabel>
                  <UIinput id="lu" autoComplete="username" value={u}
                    onChange={e => setU(e.target.value)} placeholder="Your username" />
                </div>
                <div className="login-field">
                  <UIlabel htmlFor="lp">Password</UIlabel>
                  <UIinput id="lp" autoComplete="current-password" type="password" value={p}
                    onChange={e => setP(e.target.value)} placeholder="Enter your password" />
                </div>
                <UIbutton className="login-submit"
                  onClick={submit} disabled={loading}>
                  {loading ? "Signing in…" : "Sign In"}
                </UIbutton>
              </div>
              <p className="login-switch">
                New team member?{" "}
                <button onClick={() => switchMode("request")} style={{
                  background: "none", border: "none", color: C.green, fontWeight: 700,
                  cursor: "pointer", fontSize: 13, padding: 0, fontFamily: F.body,
                }}>Request access</button>
              </p>
              </CardContent>
            </>
          ) : rDone ? (
            <CardContent className="login-card-content"><div style={{ textAlign: "center" }} className="page-enter">
              <div style={{
                width: 64, height: 64, borderRadius: "50%", background: C.greenLight,
                display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
              }}>
                <CheckCircle size={32} color={C.green} />
              </div>
              <h2 style={{ margin: "0 0 8px", color: C.green, fontFamily: F.head, fontWeight: 800, fontSize: 22 }}>
                Request submitted!
              </h2>
              <p style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.7 }}>
                An admin will review and approve your account. Once approved, sign in with the
                username and password you chose.
              </p>
              <button style={{ ...btn("outline"), marginTop: 16 }} onClick={() => switchMode("signin")}>
                <ArrowLeft size={14} />Back to Sign In
              </button>
            </div></CardContent>
          ) : (
            <>
              <CardHeader className="login-card-header">
                <CardTitle>Request access</CardTitle>
                <CardDescription>Create your team account. An admin will approve it before you can sign in.</CardDescription>
              </CardHeader>
              <CardContent className="login-card-content">
              <Alert type="error" msg={rErr} onClose={() => setRErr("")} />
              <div onKeyDown={e => e.key === "Enter" && !rBusy && requestAccess()}>
                <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                  <FieldInput label="Username" id="ru" required value={rUser}
                    onChange={e => setRUser(e.target.value)} placeholder="e.g. tunde.a"
                    hint="Lowercase, no spaces" />
                  <FieldInput label="Full Name" id="rn" value={rName}
                    onChange={e => setRName(e.target.value)} placeholder="e.g. Tunde Adeyemi" />
                </div>
                <FieldInput label="Which team do you serve on?" id="rr" type="select" required
                  value={rRole} onChange={e => setRRole(e.target.value)} options={SIGNUP_ROLES} />
                <div className="g2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                  <FieldInput label="Password" id="rp" type="password" required value={rPwd}
                    onChange={e => setRPwd(e.target.value)} hint="At least 6 characters" />
                  <FieldInput label="Confirm Password" id="rc" type="password" required value={rConf}
                    onChange={e => setRConf(e.target.value)} />
                </div>
                <button style={{ ...btn("gold"), width: "100%", padding: 13, fontSize: 15, marginTop: 4 }}
                  onClick={requestAccess} disabled={rBusy}>
                  {rBusy ? "Submitting…" : "Submit Request"}
                </button>
              </div>
              <p style={{ fontSize: 13, color: C.textMuted, marginTop: 20, textAlign: "center" }}>
                Already have an account?{" "}
                <button onClick={() => switchMode("signin")} style={{
                  background: "none", border: "none", color: C.green, fontWeight: 700,
                  cursor: "pointer", fontSize: 13, padding: 0, fontFamily: F.body,
                }}>Sign in</button>
              </p>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

// ║  END MODULE: AUTHENTICATION — LOGIN                                        ║




// ║  MODULE: APP SHELL — ROOT COMPONENT & ROUTING                             ║
// ║  Includes: App (default export) — manages all state, routing, rendering   ║



// ║  MODULE: NIGHT OF MERCY (NOM) FIRST-TIMERS                                 ║
// ║  Fully separate from first_timers — own table, own public form, own QR,   ║
// ║  own registry. Follow-up is a single Contacted / Not Contacted toggle.    ║


const BLANK_NOM = {
  full_name: "", phone: "", gender: "", marital_status: "",
  life_stage: "", house_address: "", nearest_landmark: "",
  service_date: new Date().toISOString().slice(0, 10),
};

async function findNOMDupes(phone, excludeId) {
  const key = phoneKey(phone);
  if (!key) return [];
  const rows = await sb(
    "nom_first_timers?select=id,full_name,phone,service_date&limit=3000"
  ).catch(() => []);
  return (rows || []).filter(r => r.id !== excludeId && phoneKey(r.phone) === key);
}

function PublicNOMForm() {
  const [form, setForm] = useState({ ...BLANK_NOM });
  const [dupes, setDupes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e && e.target ? e.target.value : e }));

  useEffect(() => {
    if (!phoneKey(form.phone)) { setDupes([]); return; }
    let cancelled = false;
    const t = setTimeout(async () => {
      const found = await findNOMDupes(form.phone, null);
      if (!cancelled) setDupes(found);
    }, 600);
    return () => { cancelled = true; clearTimeout(t); };
  }, [form.phone]);

  const submit = async () => {
    if (!form.full_name.trim() || !form.phone.trim()) {
      setErr("Full name and phone are required."); return;
    }
    setLoading(true); setErr("");
    try {
      const nullIfEmpty = (v) => (v === "" || v === undefined) ? null : v;
      await sb("nom_first_timers", {
        method: "POST",
        body: JSON.stringify({
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          gender: nullIfEmpty(form.gender),
          marital_status: nullIfEmpty(form.marital_status),
          life_stage: nullIfEmpty(form.life_stage),
          house_address: nullIfEmpty(form.house_address),
          nearest_landmark: nullIfEmpty(form.nearest_landmark),
          service_date: form.service_date || new Date().toISOString().slice(0, 10),
          source: "QR",
        }),
      });
      setDone(true);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (done) return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ ...card, maxWidth: 480, textAlign: "center", padding: "3rem 2rem" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.goldLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <Moon size={32} color={C.goldDark} />
        </div>
        <h2 style={{ color: C.goldDark, margin: "0 0 10px", fontFamily: F.head, fontWeight: 800 }}>Thank You!</h2>
        <p style={{ color: C.textSecondary, fontSize: 14, lineHeight: 1.7 }}>
          We're glad you joined us for Night of Mercy. Someone from our team will be in touch soon.
        </p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, padding: "2rem 1rem" }}>
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Logo size={72} /></div>
          <h1 style={{ margin: 0, color: C.textPrimary, fontSize: 22, fontFamily: F.head, fontWeight: 800 }}>
            Welcome to <span style={{ color: C.goldDark }}>Night of Mercy</span>
          </h1>
          <p style={{ color: C.textMuted, fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
            So glad you came! Tell us a little about yourself.
          </p>
        </div>
        <div style={card}>
          {CREDS_MISSING && <CredsBanner />}
          <Alert type="error" msg={err} onClose={() => setErr("")} />
          <FieldInput label="Full Name" id="nomfn" required value={form.full_name} onChange={set("full_name")} placeholder="e.g. Adaeze Okafor" />
          <FieldInput label="Phone Number" id="nomph" required value={form.phone} onChange={set("phone")} placeholder="+234 xxx xxx xxxx" />
          {dupes.length > 0 && (
            <div style={{ background: C.goldLight, border: `1px solid ${alpha(C.gold, 18.8)}`, borderRadius: 8, padding: "10px 14px", fontSize: 13, color: C.goldDark, marginBottom: 14, display: "flex", gap: 8 }}>
              <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>Looks like we may already have your details — no problem, go ahead and submit.</span>
            </div>
          )}
          <FieldInput label="Gender" id="nomgd" type="select" value={form.gender} onChange={set("gender")}
            options={[{ value: "Male", label: "Male" }, { value: "Female", label: "Female" }]} />
          <FieldInput label="Marital Status" id="nomms" type="select" value={form.marital_status} onChange={set("marital_status")}
            options={[
              { value: "Single", label: "Single" }, { value: "Married", label: "Married" },
              { value: "Divorced", label: "Divorced" }, { value: "Widowed", label: "Widowed" },
            ]} />
          <FieldInput label="Life Stage" id="nomls" type="select" value={form.life_stage} onChange={set("life_stage")}
            options={[
              { value: "Student", label: "Student" }, { value: "Employee", label: "Employee" },
              { value: "Business Owner", label: "Business Owner" },
            ]} />
          <FieldInput label="House Address" id="nomha" value={form.house_address} onChange={set("house_address")} placeholder="Full House Address" />
          <FieldInput label="Nearest Landmark" id="nomnl" value={form.nearest_landmark} onChange={set("nearest_landmark")} placeholder="e.g. Near Chevron Roundabout" />
          <button style={{ ...btn("gold"), width: "100%", padding: 13, fontSize: 15 }} onClick={submit} disabled={loading}>
            {loading ? "Submitting…" : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
}

function NOMQRCodePage() {
  const nomUrl = window.location.origin + "/nom-register";
  const [custom, setCustom] = useState(nomUrl);
  const [display, setDisplay] = useState(nomUrl);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=16&color=A3792B&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
  const download = () => {
    const a = document.createElement("a");
    a.href = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=20&color=A3792B&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
    a.download = "envoys-nom-qr.png"; a.target = "_blank"; a.click();
  };
  return (
    <div className="page-enter">
      <PageHeader title="Night of Mercy QR Code" subtitle="Display at NOM services — first-timers scan this to register." />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ ...card, textAlign: "center", flex: "0 0 auto" }}>
          <img src={qrSrc} alt="QR Code" width={240} height={240} style={{ display: "block", borderRadius: 8, border: `1px solid ${C.border}` }} />
          <div style={{ marginTop: 12, fontSize: 11, color: C.textMuted, wordBreak: "break-all", maxWidth: 240 }}>{display}</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
            <button style={btn("gold")} onClick={download}><Download size={14} />Download PNG</button>
            <button style={btn("outline")} onClick={() => window.open(display, "_blank")}>Open Link</button>
          </div>
        </div>
        <div style={{ ...card, flex: 1, minWidth: 260 }}>
          <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head, marginBottom: 4 }}>Form URL</div>
          <FieldInput label="NOM Registration URL" id="nomurl" value={custom} onChange={e => setCustom(e.target.value)} />
          <button style={{ ...btn("gold"), width: "100%" }} onClick={() => setDisplay(custom)}>Update QR Code</button>
        </div>
      </div>
    </div>
  );
}

function RegistryIconFilter({ icon: Icon, label, value, onChange, options }) {
  const active = value !== "all";
  return <label className={`registry-icon-filter${active ? " is-active" : ""}`} title={label}>
    <Icon size={17} aria-hidden="true" />
    <select aria-label={label} value={value} onChange={e => onChange(e.target.value)}>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>;
}

function EventRegistryCard({ row, busy = false, onToggle, lift }) {
  const demographics = [row.gender, row.marital_status, row.life_stage].filter(Boolean).join(" · ");
  return <article className="nom-registry-card compact-event-registry-card" style={{ borderLeftColor: row.contacted ? C.green : C.gold }} {...lift}>
    <div className="compact-event-registry-heading">
      <div className="compact-event-registry-person">
        <strong title={row.full_name}>{row.full_name}</strong>
        {demographics && <span className="compact-event-registry-demographics">{demographics}</span>}
      </div>
      <span className={`compact-event-registry-status${row.contacted ? " is-contacted" : ""}`}><i />{row.contacted ? "Contacted" : "Not contacted"}</span>
      <button className="compact-event-registry-action" type="button" aria-label={row.contacted ? `Mark ${row.full_name} not contacted` : `Mark ${row.full_name} contacted`} title={row.contacted ? "Mark not contacted" : "Mark contacted"} onClick={() => onToggle(row)} disabled={busy}>
        <CheckCircle size={15} />
      </button>
    </div>
    <div className="compact-event-registry-summary">
      <PhoneLink phone={row.phone} withWhatsApp size={12} bold />
      <span className="compact-event-registry-meta">{row.service_date}</span>
    </div>
  </article>;
}

function NOMFirstTimersList({ currentUser }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filter, setFilter] = useState("all"); // all | contacted | uncontacted
  const [genderFilter, setGenderFilter] = useState("all");
  const [maritalFilter, setMaritalFilter] = useState("all");
  const [lifeStageFilter, setLifeStageFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [savingId, setSavingId] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      let q = "nom_first_timers?select=*&order=created_at.desc&limit=3000";
      if (dateFrom) q += `&service_date=gte.${dateFrom}`;
      if (dateTo)   q += `&service_date=lte.${dateTo}`;
      const rows = await sb(q);
      setData(rows || []);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, [dateFrom, dateTo]);

  useEffect(() => { reload(); }, [reload]);

  const filtered = data.filter(r => {
    const matchSearch = !search || r.full_name?.toLowerCase().includes(search.toLowerCase()) || r.phone?.includes(search);
    if (!matchSearch) return false;
    if (filter === "contacted" && !r.contacted) return false;
    if (filter === "uncontacted" && r.contacted) return false;
    if (genderFilter !== "all" && r.gender !== genderFilter) return false;
    if (maritalFilter !== "all" && r.marital_status !== maritalFilter) return false;
    if (lifeStageFilter !== "all" && r.life_stage !== lifeStageFilter) return false;
    if (sourceFilter !== "all" && (r.source || "Manual") !== sourceFilter) return false;
    return true;
  });
  const { visibleCount, onScroll } = usePagedScroll(`${search}|${filter}|${genderFilter}|${maritalFilter}|${lifeStageFilter}|${sourceFilter}|${dateFrom}|${dateTo}`, filtered.length, 10);

  const contactedCount   = data.filter(r => r.contacted).length;
  const uncontactedCount = data.length - contactedCount;

  const toggleContacted = async (row) => {
    setSavingId(row.id);
    try {
      const next = !row.contacted;
      await sb(`nom_first_timers?id=eq.${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          contacted: next,
          contacted_by: next ? (currentUser || null) : null,
          contacted_at: next ? new Date().toISOString() : null,
        }),
      });
      toast.success(next ? `${row.full_name} marked as contacted.` : `${row.full_name} marked as not contacted.`);
      reload();
    } catch (e) { toast.error(e.message); }
    setSavingId(null);
  };

  const tabs = [
    { k: "all",         label: "All",           count: data.length,     col: C.textMuted },
    { k: "uncontacted", label: "Not Contacted", count: uncontactedCount, col: C.gold      },
    { k: "contacted",   label: "Contacted",     count: contactedCount,   col: C.green     },
  ];

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader title="Night of Mercy" subtitle="First-timers registered at Night of Mercy" />

      <SCDateFilterBar dateFrom={dateFrom} setDateFrom={setDateFrom} dateTo={dateTo} setDateTo={setDateTo} label="Filter by NOM service date:" />

      <div className="g4 nom-registry-stats" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total"          value={data.length}       icon={Moon}       accent={C.goldDark} />
        <StatCard label="Contacted"      value={contactedCount}    icon={CheckCircle} accent={C.green}   />
        <StatCard label="Not Contacted"  value={uncontactedCount}  icon={AlertCircle} accent={C.gold}     />
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      <div className="event-registry-toolbar">
        <div className="event-registry-tabs">{tabs.map(t => (
          <button key={t.k} onClick={() => setFilter(t.k)} aria-pressed={filter === t.k} style={{
            padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: filter === t.k ? t.col : C.bg, color: filter === t.k ? "#fff" : C.textSecondary,
            border: `1.5px solid ${filter === t.k ? t.col : C.border}`,
          }}>{t.label} ({t.count})</button>
        ))}</div>
        <div className="event-registry-controls">
        <div className="event-registry-search">
          <Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} />
          <input value={search} onChange={e => setSearch(e.target.value)} style={{ ...inputBase, width: "100%", paddingLeft: 30 }} placeholder="Name or phone" aria-label="Search Night of Mercy registrants" />
        </div>
        <button className="event-registry-refresh" style={btn("ghost", { padding: "6px 10px" })} onClick={reload} aria-label="Refresh registrations"><RefreshCw size={13} /></button>
      <div className="event-registry-filter-grid">
        <RegistryIconFilter icon={Users} label="Gender" value={genderFilter} onChange={setGenderFilter} options={[{ value: "all", label: "Any gender" }, { value: "Female", label: "Female" }, { value: "Male", label: "Male" }]} />
        <RegistryIconFilter icon={Heart} label="Marital status" value={maritalFilter} onChange={setMaritalFilter} options={[{ value: "all", label: "Any marital status" }, ...["Single", "Married", "Divorced", "Widowed"].map(value => ({ value, label: value }))]} />
        <RegistryIconFilter icon={Activity} label="Life stage" value={lifeStageFilter} onChange={setLifeStageFilter} options={[{ value: "all", label: "Any life stage" }, ...["Student", "Employee", "Business Owner"].map(value => ({ value, label: value }))]} />
        <RegistryIconFilter icon={QrCode} label="Registration source" value={sourceFilter} onChange={setSourceFilter} options={[{ value: "all", label: "Any source" }, { value: "QR", label: "QR registration" }, { value: "Manual", label: "Manual entry" }]} />
      </div>
        </div>
      </div>

      {loading ? <SkeletonList rows={6} /> : (
        <div className="mc-scroll nom-registry-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
          <div className="nom-registry-list">
            {filtered.slice(0, visibleCount).map(r => (
              <EventRegistryCard key={r.id} row={r} busy={savingId === r.id} onToggle={toggleContacted} lift={lift} />
            ))}
            {filtered.length === 0 && (
              <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
                <Moon size={28} style={{ marginBottom: 8, opacity: .4 }} />
                <div style={{ fontWeight: 600, fontFamily: F.head }}>No records in this category</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


const CONVENTION_TABLE = "mercy_convention_2026_registrations";
const COUNTRY_NAMES_EN = new Intl.DisplayNames(["en"], { type: "region" });
const englishCountryName = country => {
  const iso2 = country.iso2.toUpperCase();
  const localized = COUNTRY_NAMES_EN.of(iso2);
  return localized && localized !== iso2 ? localized : country.name.replace(/\s*\([^)]*\)/g, "").trim();
};
const CONVENTION_COUNTRIES = countryTelephoneData.allCountries.map(country => ({
  name: englishCountryName(country),
  iso2: country.iso2,
  dialCode: country.dialCode,
})).sort((a, b) => Number(a.dialCode) - Number(b.dialCode) || a.name.localeCompare(b.name));
const COUNTRY_FLAG = iso2 => String.fromCodePoint(...[...iso2.toUpperCase()].map(char => 127397 + char.charCodeAt(0)));
const BLANK_CONVENTION = { first_name: "", surname: "", phone: "", phone_country_iso2: "ng", gender: "", marital_status: "", life_stage: "", church_denomination: "", other_denomination: "", country_of_residence: "", house_address: "", service_date: new Date().toISOString().slice(0, 10) };

function CountryResidenceCombobox({ value, onChange, required }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listId = "mc26-country-options";
  const filtered = CONVENTION_COUNTRIES.filter(country => country.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const choose = country => { onChange(country.name); setQuery(""); setOpen(false); setActiveIndex(0); };
  const onKeyDown = event => {
    if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); setActiveIndex(index => Math.min(index + 1, Math.max(0, filtered.length - 1))); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setOpen(true); setActiveIndex(index => Math.max(0, index - 1)); }
    else if (event.key === "Escape") { setOpen(false); setQuery(""); }
    else if (event.key === "Enter" && open && filtered.length) { event.preventDefault(); choose(filtered[Math.min(activeIndex, filtered.length - 1)]); }
  };
  return <div className="input-field event-country-field">
    <UIlabel htmlFor="mc26country" className="input-field-label">Country of Residence<span style={{ color: C.danger }}> *</span></UIlabel>
    <div className="event-country-combobox">
      <input ref={inputRef} id="mc26country" role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={listId} aria-activedescendant={open && filtered[activeIndex] ? `${listId}-${filtered[activeIndex].iso2}` : undefined} autoComplete="off" required value={open ? query : value} onFocus={() => { setQuery(""); setActiveIndex(0); setOpen(true); }} onChange={event => { setQuery(event.target.value); onChange(""); setActiveIndex(0); setOpen(true); }} onKeyDown={onKeyDown} onBlur={() => { setOpen(false); setQuery(""); }} placeholder="Search for a country" />
      <button className="event-country-toggle" type="button" aria-label={open ? "Close country list" : "Open country list"} aria-expanded={open} onMouseDown={event => event.preventDefault()} onClick={() => { if (open) { setOpen(false); setQuery(""); } else { inputRef.current?.focus(); setOpen(true); } }}><ChevronDown size={16} aria-hidden="true" /></button>
      {open && <div className="event-country-options" id={listId} role="listbox">{filtered.length ? filtered.map((country, index) => <button id={`${listId}-${country.iso2}`} key={country.iso2} type="button" role="option" aria-selected={index === activeIndex} className={index === activeIndex ? "is-active" : ""} onMouseDown={event => event.preventDefault()} onClick={() => choose(country)}>{COUNTRY_FLAG(country.iso2)}<span>{country.name}</span></button>) : <div className="event-country-empty">No matching country</div>}</div>}
    </div>
  </div>;
}

function CountryCodeCombobox({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const listId = "mc26-phone-country-options";
  const selected = CONVENTION_COUNTRIES.find(country => country.iso2 === value) || CONVENTION_COUNTRIES.find(country => country.iso2 === "ng");
  const filtered = CONVENTION_COUNTRIES.filter(country => `${country.name} +${country.dialCode}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const choose = country => { onChange(country.iso2); setQuery(""); setOpen(false); setActiveIndex(0); };
  const onKeyDown = event => {
    if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); setActiveIndex(index => Math.min(index + 1, Math.max(0, filtered.length - 1))); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setOpen(true); setActiveIndex(index => Math.max(0, index - 1)); }
    else if (event.key === "Escape") { setOpen(false); setQuery(""); }
    else if (event.key === "Enter" && open && filtered.length) { event.preventDefault(); choose(filtered[Math.min(activeIndex, filtered.length - 1)]); }
  };
  return <div className="event-code-combobox">
    <input ref={inputRef} role="combobox" aria-label={`Phone country code: ${selected.name} +${selected.dialCode}`} aria-autocomplete="list" aria-expanded={open} aria-controls={listId} aria-activedescendant={open && filtered[activeIndex] ? `${listId}-${filtered[activeIndex].iso2}` : undefined} autoComplete="off" required value={open ? query : `${COUNTRY_FLAG(selected.iso2)} +${selected.dialCode}`} onFocus={() => { setQuery(""); setActiveIndex(0); setOpen(true); }} onChange={event => { setQuery(event.target.value); setActiveIndex(0); setOpen(true); }} onKeyDown={onKeyDown} onBlur={() => { setOpen(false); setQuery(""); }} placeholder="Code or country" />
    <button className="event-country-toggle" type="button" aria-label={open ? "Close calling code list" : "Open calling code list"} aria-expanded={open} onMouseDown={event => event.preventDefault()} onClick={() => { if (open) { setOpen(false); setQuery(""); } else { inputRef.current?.focus(); setOpen(true); } }}><ChevronDown size={16} aria-hidden="true" /></button>
    {open && <div className="event-country-options" id={listId} role="listbox">{filtered.length ? filtered.map((country, index) => <button id={`${listId}-${country.iso2}`} key={country.iso2} type="button" role="option" aria-label={`${country.name} +${country.dialCode}`} aria-selected={index === activeIndex} className={index === activeIndex ? "is-active" : ""} onMouseDown={event => event.preventDefault()} onClick={() => choose(country)}><span>{COUNTRY_FLAG(country.iso2)}</span><span className="event-code-option-code">+{country.dialCode}</span></button>) : <div className="event-country-empty">No matching country code</div>}</div>}
  </div>;
}

function MercyConvention2026Form() {
  const [form, setForm] = useState({ ...BLANK_CONVENTION });
  const [done, setDone] = useState(false); const [loading, setLoading] = useState(false); const [err, setErr] = useState("");
  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));
  const submit = async () => {
    if (!form.first_name.trim() || !form.surname.trim() || !form.phone.trim() || !form.gender || !form.marital_status || !form.life_stage || !form.church_denomination || !form.country_of_residence || !form.house_address.trim()) { setErr("Please complete all required fields."); return; }
    if (!CONVENTION_COUNTRIES.some(country => country.name === form.country_of_residence)) { setErr("Select your country of residence from the country list."); return; }
    if (form.church_denomination === "Other Denomination" && !form.other_denomination.trim()) { setErr("Please enter your denomination."); return; }
    setLoading(true); setErr("");
    const fullName = `${form.first_name.trim()} ${form.surname.trim()}`;
    const phoneCountry = CONVENTION_COUNTRIES.find(country => country.iso2 === form.phone_country_iso2) || CONVENTION_COUNTRIES.find(country => country.iso2 === "ng");
    const phone = `+${phoneCountry.dialCode} ${form.phone.trim()}`;
    try { await sb(CONVENTION_TABLE, { method: "POST", body: JSON.stringify({ first_name: form.first_name.trim(), surname: form.surname.trim(), full_name: fullName, phone, gender: form.gender || null, marital_status: form.marital_status || null, life_stage: form.life_stage || null, church_denomination: form.church_denomination, other_denomination: form.church_denomination === "Other Denomination" ? form.other_denomination.trim() : null, country_of_residence: form.country_of_residence.trim(), house_address: form.house_address.trim() || null, service_date: form.service_date, membership_status: form.church_denomination === "RCCG The Envoys" ? "I am an Envoy" : "Non-Envoy", source: "QR" }) }); setDone(true); }
    catch (e) { setErr(e.message); }
    setLoading(false);
  };
  if (done) return <main className="event-public-page"><div className="event-public-wrap"><img className="event-public-banner" src="/mercy-convention-2026-banner.jpg" alt="Mercy Convention 2026 — Unending Open Doors" /><div className="event-public-card event-confirmation" role="status"><div className="event-success-mark"><CheckCircle size={28} /></div><h1>Thank you for registering!</h1><p>We are delighted to have you at Mercy Convention 2026. May you experience God's abundant mercy and blessings throughout this convention.</p></div></div></main>;
  return <main className="event-public-page"><div className="event-public-wrap">
    <img className="event-public-banner" src="/mercy-convention-2026-banner.jpg" alt="Mercy Convention 2026 — Unending Open Doors" />
    <header className="event-public-heading"><h1>Welcome to <span>Mercy Convention 2026</span></h1><p>Unending Open Doors</p></header>
    <section className="event-public-card"><Alert type="error" msg={err} onClose={() => setErr("")} />
      <div className="event-form-grid">
        <FieldInput label="First Name" id="mc26firstname" required value={form.first_name} onChange={set("first_name")} placeholder="Your first name" />
        <FieldInput label="Surname" id="mc26surname" required value={form.surname} onChange={set("surname")} placeholder="Your surname" />
        <div className="event-phone-gender-row">
          <div className="input-field event-phone-field"><UIlabel htmlFor="mc26phone" className="input-field-label">Phone Number<span style={{ color: C.danger }}> *</span></UIlabel><div className="event-phone-control"><CountryCodeCombobox value={form.phone_country_iso2} onChange={value => setForm(current => ({ ...current, phone_country_iso2: value }))} /><input id="mc26phone" type="tel" inputMode="tel" autoComplete="tel-national" required value={form.phone} onChange={set("phone")} placeholder="801 234 5678" /></div></div>
          <FieldInput label="Gender" id="mc26gender" type="select" required value={form.gender} onChange={set("gender")} options={[{ value: "Male", label: "Male" }, { value: "Female", label: "Female" }]} />
        </div>
        <FieldInput label="Life Stage" id="mc26life" type="select" required value={form.life_stage} onChange={set("life_stage")} options={[{ value: "Student", label: "Student" }, { value: "Employee", label: "Employee" }, { value: "Business Owner", label: "Business Owner" }]} />
        <FieldInput label="Marital Status" id="mc26marital" type="select" required value={form.marital_status} onChange={set("marital_status")} options={[{ value: "Single", label: "Single" }, { value: "Married", label: "Married" }, { value: "Divorced", label: "Divorced" }, { value: "Widowed", label: "Widowed" }]} />
        <FieldInput label="Church & Denomination" id="mc26church" type="select" required value={form.church_denomination} onChange={set("church_denomination")} options={[{ value: "RCCG The Envoys", label: "RCCG The Envoys" }, { value: "Other RCCG Parish", label: "Other RCCG Parish" }, { value: "Other Denomination", label: "Other Denomination" }]} />
        {form.church_denomination === "Other Denomination" && <FieldInput label="Please specify your denomination" id="mc26otherdenom" required value={form.other_denomination} onChange={set("other_denomination")} placeholder="Enter denomination" />}
        <CountryResidenceCombobox value={form.country_of_residence} onChange={value => setForm(current => ({ ...current, country_of_residence: value }))} required />
        <FieldInput label="House Address" id="mc26address" required value={form.house_address} onChange={set("house_address")} placeholder="Full House Address" />
      </div>
      <button className="event-submit" onClick={submit} disabled={loading}>{loading ? "Submitting…" : "Complete Registration"}</button>
    </section>
  </div></main>;
}

function MercyConvention2026QRCodePage() {
  const eventUrl = `${window.location.origin}/mercy-convention-2026-register`;
  const [custom, setCustom] = useState(eventUrl); const [display, setDisplay] = useState(eventUrl);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=16&color=1A7A3C&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
  const download = () => { const a = document.createElement("a"); a.href = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=20&color=1A7A3C&bgcolor=ffffff&data=${encodeURIComponent(display)}`; a.download = "mercy-convention-2026-qr.png"; a.target = "_blank"; a.click(); };
  return <div className="page-enter"><PageHeader title="Mercy Convention 2026 QR Code" subtitle="Share this QR code to collect convention registrations." /><div className="event-qr-layout"><div className="event-qr-preview"><img src={qrSrc} alt="Mercy Convention registration QR code" width={240} height={240} /><div>{display}</div><div className="event-qr-actions"><button style={btn("gold")} onClick={download}><Download size={14} />Download PNG</button><button style={btn("outline")} onClick={() => window.open(display, "_blank")}>Open Link</button></div></div><div className="event-qr-settings"><b>Registration URL</b><FieldInput label="Convention Registration URL" id="mc26url" value={custom} onChange={e => setCustom(e.target.value)} /><button style={{ ...btn("gold"), width: "100%" }} onClick={() => setDisplay(custom)}>Update QR Code</button></div></div></div>;
}

function MercyConvention2026Registry({ currentUser }) {
  const [rows, setRows] = useState([]); const [search, setSearch] = useState(""); const [busy, setBusy] = useState(true); const [err, setErr] = useState("");
  const [memberFilter, setMemberFilter] = useState("all"); const [contactFilter, setContactFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all"); const [maritalFilter, setMaritalFilter] = useState("all"); const [lifeFilter, setLifeFilter] = useState("all"); const [sourceFilter, setSourceFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState(""); const [dateTo, setDateTo] = useState(""); const [savingId, setSavingId] = useState(null);
  const reload = useCallback(async () => { setBusy(true); setErr(""); try { let q = `${CONVENTION_TABLE}?select=*&order=created_at.desc&limit=3000`; if (dateFrom) q += `&service_date=gte.${dateFrom}`; if (dateTo) q += `&service_date=lte.${dateTo}`; setRows(await sb(q) || []); } catch (e) { setErr(e.message); } setBusy(false); }, [dateFrom, dateTo]);
  useEffect(() => { reload(); }, [reload]);
  const filtered = rows.filter(r => {
    if (search && !`${r.full_name || ""} ${r.phone || ""}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (memberFilter !== "all" && (r.church_denomination || r.membership_status) !== memberFilter) return false;
    if (contactFilter === "contacted" && !r.contacted || contactFilter === "uncontacted" && r.contacted) return false;
    if (genderFilter !== "all" && r.gender !== genderFilter || maritalFilter !== "all" && r.marital_status !== maritalFilter || lifeFilter !== "all" && r.life_stage !== lifeFilter) return false;
    if (sourceFilter !== "all" && (r.source || "Manual") !== sourceFilter) return false;
    return true;
  });
  const downloadCSV = () => {
    if (!filtered.length) return;
    const headers = [
      "First Name", "Surname", "Full Name", "Phone Number", "Gender", "Marital Status",
      "Life Stage", "Church & Denomination", "Other Denomination", "Membership Status",
      "Country of Residence", "House Address", "Nearest Landmark", "Service Date", "Registration Source",
      "Contact Status", "Contacted By", "Contacted At", "Registration Submitted At",
    ];
    const cell = value => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csvRows = [
      headers,
      ...filtered.map(row => [
        row.first_name, row.surname, row.full_name, row.phone, row.gender, row.marital_status,
        row.life_stage, row.church_denomination || "", row.other_denomination, row.membership_status,
        row.country_of_residence, row.house_address, row.nearest_landmark, row.service_date, row.source,
        row.contacted ? "Contacted" : "Not Contacted", row.contacted_by, row.contacted_at, row.created_at,
      ]),
    ].map(line => line.map(cell).join(",")).join("\r\n");
    const blob = new Blob([`\uFEFF${csvRows}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `mercy_convention_2026_registrations_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const contactedCount = rows.filter(r => r.contacted).length; const uncontactedCount = rows.length - contactedCount;
  const tabs = [{ k: "all", label: "All", count: rows.length, col: C.textMuted }, { k: "uncontacted", label: "Not Contacted", count: uncontactedCount, col: C.gold }, { k: "contacted", label: "Contacted", count: contactedCount, col: C.green }];
  const toggleContacted = async row => { setSavingId(row.id); try { const contacted = !row.contacted; await sb(`${CONVENTION_TABLE}?id=eq.${row.id}`, { method: "PATCH", body: JSON.stringify({ contacted, contacted_by: contacted ? (currentUser || null) : null, contacted_at: contacted ? new Date().toISOString() : null }) }); toast.success(contacted ? `${row.full_name} marked as contacted.` : `${row.full_name} marked as not contacted.`); await reload(); } catch (e) { toast.error(e.message); } setSavingId(null); };
  return <div className="page-enter">
    <PageHeader title="Mercy Convention 2026" subtitle={`${rows.length} registration${rows.length === 1 ? "" : "s"}`}
      action={<button style={btn("gold")} onClick={downloadCSV} disabled={busy || filtered.length === 0}
        title={`Download ${filtered.length} filtered registration${filtered.length === 1 ? "" : "s"} as CSV`}>
        <Download size={14} />Download CSV{filtered.length ? ` (${filtered.length})` : ""}
      </button>} />
    <SCDateFilterBar dateFrom={dateFrom} setDateFrom={setDateFrom} dateTo={dateTo} setDateTo={setDateTo} label="Filter by convention service date:" />
    <div className="g4 convention-stats" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12, marginBottom: 16 }}>
      <StatCard label="Total" value={rows.length} icon={Award} accent={C.goldDark} />
      <StatCard label="Contacted" value={contactedCount} icon={CheckCircle} accent={C.green} />
      <StatCard label="Not Contacted" value={uncontactedCount} icon={AlertCircle} accent={C.gold} />
    </div>
    <div className="event-registry-toolbar">
      <div className="event-registry-tabs">{tabs.map(t => <button key={t.k} onClick={() => setContactFilter(t.k)} aria-pressed={contactFilter === t.k} style={{ padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", background: contactFilter === t.k ? t.col : C.bg, color: contactFilter === t.k ? "#fff" : C.textSecondary, border: `1.5px solid ${contactFilter === t.k ? t.col : C.border}` }}>{t.label} ({t.count})</button>)}</div>
      <div className="event-registry-controls">
      <div className="event-registry-search"><Search size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textMuted }} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Name or phone" aria-label="Search convention registrants" /></div>
      <button className="event-registry-refresh" style={btn("ghost", { padding: "6px 10px" })} onClick={reload} aria-label="Refresh registrations"><RefreshCw size={13} /></button>
      <div className="event-registry-filter-grid">
      <RegistryIconFilter icon={UserCheck} label="Church & denomination" value={memberFilter} onChange={setMemberFilter} options={[{ value: "all", label: "Any church or denomination" }, ...["RCCG The Envoys", "Other RCCG Parish", "Other Denomination", "I am an Envoy", "Non-Envoy"].map(value => ({ value, label: value }))]} />
      <RegistryIconFilter icon={Users} label="Gender" value={genderFilter} onChange={setGenderFilter} options={[{ value: "all", label: "Any gender" }, { value: "Female", label: "Female" }, { value: "Male", label: "Male" }]} />
      <RegistryIconFilter icon={Heart} label="Marital status" value={maritalFilter} onChange={setMaritalFilter} options={[{ value: "all", label: "Any marital status" }, ...["Single", "Married", "Divorced", "Widowed"].map(value => ({ value, label: value }))]} />
      <RegistryIconFilter icon={Activity} label="Life stage" value={lifeFilter} onChange={setLifeFilter} options={[{ value: "all", label: "Any life stage" }, ...["Student", "Employee", "Business Owner"].map(value => ({ value, label: value }))]} />
      <RegistryIconFilter icon={QrCode} label="Registration source" value={sourceFilter} onChange={setSourceFilter} options={[{ value: "all", label: "Any source" }, { value: "QR", label: "QR registration" }, { value: "Manual", label: "Manual entry" }]} />
      </div>
    </div>
    </div>
    <Alert type="error" msg={err} onClose={() => setErr("")} />
    {busy ? <SkeletonList rows={6} /> : <div className="nom-registry-list convention-registry-list">{filtered.map(r => <EventRegistryCard key={r.id} row={r} busy={savingId === r.id} onToggle={toggleContacted} lift={lift} />)}{!filtered.length && <div className="event-registry-empty">No registrations found.</div>}</div>}
  </div>;
}

// ║  MODULE: STEWARD APPRAISAL / VOTING SYSTEM                                 ║
// ║  Team Leads (public link, no login) score Stewards on 10 metrics/month.   ║
// ║  Admin manages the Team Lead roster; Admin + Pastoral see the leaderboard.║


const APPRAISAL_METRICS = [
  { key: "compliance_score",  label: "Compliance to Instructions" },
  { key: "attendance_score",  label: "Attendance at Meetings/Duty" },
  { key: "punctuality_score", label: "Service Punctuality" },
  { key: "dressing_score",    label: "Comportment & Dress Code" },
  { key: "teamwork_score",    label: "Team Spirit / Cooperation" },
  { key: "initiative_score",  label: "Initiative & Proactiveness" },
  { key: "courtesy_score",    label: "Courtesy & Communication" },
  { key: "diligence_score",   label: "Diligence in Assigned Duty" },
  { key: "spiritual_score",   label: "Spiritual Disposition" },
  { key: "conduct_score",     label: "Overall Conduct" },
];
const APPRAISAL_MAX = APPRAISAL_METRICS.length * 10;

function currentAppraisalMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}
function monthLabel(isoMonth) {
  if (!isoMonth) return "—";
  const [y, m] = isoMonth.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function MetricScoreInput({ label, value, onChange }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary, fontFamily: F.body }}>{label}</label>
        <span style={{
          fontSize: 13, fontWeight: 800, color: C.gold, fontFamily: F.head,
          background: C.goldLight, padding: "2px 10px", borderRadius: 12, minWidth: 34, textAlign: "center",
        }}>{value}/10</span>
      </div>
      <input
        type="range" min={0} max={10} step={1} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: C.gold, cursor: "pointer" }}
      />
    </div>
  );
}

const BLANK_APPRAISAL_SCORES = APPRAISAL_METRICS.reduce((acc, m) => ({ ...acc, [m.key]: 5 }), {});

function PublicAppraisalForm() {
  const [teamLeads, setTeamLeads] = useState([]);
  const [stewards, setStewards]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [department, setDepartment] = useState("");
  const [teamLeadName, setTeamLeadName] = useState("");
  const [stewardId, setStewardId] = useState("");
  const [scores, setScores]       = useState({ ...BLANK_APPRAISAL_SCORES });
  const [comments, setComments]   = useState("");
  const [saving, setSaving]       = useState(false);
  const [err, setErr]             = useState("");
  const [done, setDone]           = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const all = await sb("stewards?select=id,full_name,department,position&membership_status=eq.Active&order=full_name.asc");
        const rows = all || [];
        // Anyone whose position is NOT "Steward" (Team Lead, Assistant Team
        // Lead, HOD, etc.) is automatically eligible to submit an appraisal —
        // no separate roster to maintain, and an assistant can stand in for
        // their leader in an emergency simply by being in this list too.
        setTeamLeads(rows.filter(s => (s.position || "Steward") !== "Steward"));
        setStewards(rows.filter(s => (s.position || "Steward") === "Steward"));
      } catch (e) { setErr(e.message); }
      setLoading(false);
    })();
  }, []);

  const departments = [...new Set(teamLeads.map(t => t.department).filter(Boolean))].sort();
  const tlOptionsForDept = teamLeads.filter(t => t.department === department);
  const stewardOptionsForDept = stewards.filter(s => s.department === department);

  const resetForNext = () => {
    setStewardId(""); setScores({ ...BLANK_APPRAISAL_SCORES }); setComments(""); setDone(false);
  };

  const submit = async () => {
    if (!department || !teamLeadName || !stewardId) {
      setErr("Please select your department, your name, and the steward you're appraising."); return;
    }
    setSaving(true); setErr("");
    try {
      await sb("steward_appraisals", {
        method: "POST",
        prefer: "resolution=merge-duplicates,return=representation",
        body: JSON.stringify({
          steward_id: stewardId,
          department,
          team_lead_name: teamLeadName,
          appraisal_month: currentAppraisalMonth(),
          comments: comments.trim() || null,
          ...scores,
        }),
      });
      setDone(true);
    } catch (e) { setErr(e.message); }
    setSaving(false);
  };

  if (done) return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ ...card, maxWidth: 480, textAlign: "center", padding: "3rem 2rem" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.goldLight, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <Trophy size={32} color={C.goldDark} />
        </div>
        <h2 style={{ color: C.goldDark, margin: "0 0 10px", fontFamily: F.head, fontWeight: 800 }}>Appraisal Submitted!</h2>
        <p style={{ color: C.textSecondary, fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>
          Thank you for taking the time to score your steward for {monthLabel(currentAppraisalMonth())}.
        </p>
        <button style={btn("gold")} onClick={resetForNext}>Score Another Steward</button>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, padding: "2rem 1rem" }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}><Logo size={72} /></div>
          <h1 style={{ margin: 0, color: C.textPrimary, fontSize: 22, fontFamily: F.head, fontWeight: 800 }}>
            Steward <span style={{ color: C.goldDark }}>Appraisal</span>
          </h1>
          <p style={{ color: C.textMuted, fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
            {monthLabel(currentAppraisalMonth())} · Score your steward across 10 metrics (0–10 each, {APPRAISAL_MAX} points total).
          </p>
        </div>
        <div style={card}>
          {CREDS_MISSING && <CredsBanner />}
          <Alert type="error" msg={err} onClose={() => setErr("")} />
          {loading ? <SkeletonList rows={3} /> : (
            <>
              <FieldInput label="Your Department" id="apdept" type="select" required
                value={department}
                onChange={e => { setDepartment(e.target.value); setTeamLeadName(""); setStewardId(""); }}
                options={departments.map(d => ({ value: d, label: d }))} />

              {department && (
                <FieldInput label="Your Name (Team Lead / Assistant)" id="aptl" type="select" required
                  value={teamLeadName} onChange={e => setTeamLeadName(e.target.value)}
                  options={tlOptionsForDept.map(t => ({
                    value: t.full_name,
                    label: t.position && t.position !== "Team Lead" ? `${t.full_name} (${t.position})` : t.full_name,
                  }))} />
              )}

              {department && (
                <FieldInput label="Steward Being Appraised" id="apstw" type="select" required
                  value={stewardId} onChange={e => setStewardId(e.target.value)}
                  options={stewardOptionsForDept.map(s => ({ value: s.id, label: s.full_name }))}
                  hint={stewardOptionsForDept.length === 0 ? "No stewards found for this department yet." : undefined} />
              )}

              {department && teamLeadName && stewardId && (
                <div style={{ marginTop: 20 }}>
                  <SH title="Score Each Metric (0–10)" icon={Award} />
                  {APPRAISAL_METRICS.map(m => (
                    <MetricScoreInput key={m.key} label={m.label} value={scores[m.key]}
                      onChange={v => setScores(s => ({ ...s, [m.key]: v }))} />
                  ))}
                  <FieldInput label="Comments (optional)" id="apcomments" type="textarea" value={comments} onChange={e => setComments(e.target.value)} />
                  <div style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    background: C.goldLight, borderRadius: 8, padding: "10px 14px", marginBottom: 16,
                  }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: C.goldDark, fontFamily: F.head }}>Total Score</span>
                    <span style={{ fontSize: 18, fontWeight: 800, color: C.goldDark, fontFamily: F.head }}>
                      {Object.values(scores).reduce((a, b) => a + b, 0)} / {APPRAISAL_MAX}
                    </span>
                  </div>
                  <button style={{ ...btn("gold"), width: "100%", padding: 13, fontSize: 15 }} onClick={submit} disabled={saving}>
                    {saving ? "Submitting…" : "Submit Appraisal"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// StewardAppraisalQRPage — QR code + link for the public appraisal form,
// mirrors NOMQRCodePage / FeedbackQRPage.
// ─────────────────────────────────────────────────────────────────────────────

function StewardAppraisalQRPage() {
  const appraisalUrl = window.location.origin + "/appraisal";
  const [custom, setCustom] = useState(appraisalUrl);
  const [display, setDisplay] = useState(appraisalUrl);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=16&color=A3792B&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
  const download = () => {
    const a = document.createElement("a");
    a.href = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=20&color=A3792B&bgcolor=ffffff&data=${encodeURIComponent(display)}`;
    a.download = "envoys-appraisal-qr.png"; a.target = "_blank"; a.click();
  };
  return (
    <div className="page-enter">
      <PageHeader title="Stewards Appraisal QR Code" subtitle="Share this link or QR code so stewards can submit their appraisal." />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div style={{ ...card, textAlign: "center", flex: "0 0 auto" }}>
          <img src={qrSrc} alt="QR Code" width={240} height={240} style={{ display: "block", borderRadius: 8, border: `1px solid ${C.border}` }} />
          <div style={{ marginTop: 12, fontSize: 11, color: C.textMuted, wordBreak: "break-all", maxWidth: 240 }}>{display}</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
            <button style={btn("gold")} onClick={download}><Download size={14} />Download PNG</button>
            <button style={btn("outline")} onClick={() => window.open(display, "_blank")}>Open Link</button>
          </div>
        </div>
        <div style={{ ...card, flex: 1, minWidth: 260 }}>
          <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head, marginBottom: 4 }}>Form URL</div>
          <FieldInput label="Appraisal Form URL" id="appraisalurl" value={custom} onChange={e => setCustom(e.target.value)} />
          <button style={{ ...btn("gold"), width: "100%" }} onClick={() => setDisplay(custom)}>Update QR Code</button>
        </div>
      </div>
    </div>
  );
}

function StewardAppraisalDashboard() {
  const [month, setMonth] = useState(currentAppraisalMonth());
  const [rows, setRows] = useState([]);
  const [readiness, setReadiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [expanded, setExpanded] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      const [data, allStewards] = await Promise.all([
        sb(`steward_appraisals?select=*,stewards(full_name)&appraisal_month=eq.${month}&order=total_score.desc`),
        sb("stewards?select=position,department"),
      ]);
      setRows(data || []);
      const rs = allStewards || [];
      setReadiness({
        stewardCount: rs.filter(s => (s.position || "Steward") === "Steward" && s.department).length,
        leadCount:    rs.filter(s => (s.position || "Steward") !== "Steward" && s.department).length,
      });
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, [month]);
  useEffect(() => { reload(); }, [reload]);

  // Aggregate per steward: average total score across all Team Leads who voted.
  const departments = [...new Set(rows.map(r => r.department).filter(Boolean))].sort();
  const filteredRows = deptFilter ? rows.filter(r => r.department === deptFilter) : rows;

  const agg = {};
  filteredRows.forEach(r => {
    const id = r.steward_id;
    if (!agg[id]) {
      agg[id] = {
        steward_id: id,
        full_name: r.stewards?.full_name || "Unknown",
        department: r.department,
        votes: [],
      };
    }
    agg[id].votes.push(r);
  });
  const leaderboard = Object.values(agg).map(s => {
    const totalSum = s.votes.reduce((a, v) => a + v.total_score, 0);
    return { ...s, voteCount: s.votes.length, avgScore: Math.round((totalSum / s.votes.length) * 10) / 10 };
  }).sort((a, b) => b.avgScore - a.avgScore);

  const setupReady = readiness && readiness.stewardCount > 0 && readiness.leadCount > 0;

  const totalVotes = filteredRows.length;
  const stewardsAppraised = leaderboard.length;
  const avgScoreOverall = leaderboard.length
    ? Math.round((leaderboard.reduce((a, s) => a + s.avgScore, 0) / leaderboard.length) * 10) / 10
    : 0;
  const topScore = leaderboard.length ? leaderboard[0].avgScore : 0;

  const { visibleCount, onScroll } = usePagedScroll(`${month}|${deptFilter}`, leaderboard.length, 10);

  return (
    <div className="page-enter">
      {CREDS_MISSING && <CredsBanner />}
      <PageHeader
        title="Steward Appraisal"
        subtitle="Team Lead scores, ranked by average total score for the month."
        action={<button style={btn("ghost", { padding: "8px 10px" })} onClick={reload} title="Refresh"><RefreshCw size={14} /></button>}
      />

      {!loading && readiness && !setupReady && (
        <div style={{
          ...card, marginBottom: 20, background: C.amberLight, border: `1px solid ${alpha(C.amber, 20.8)}`,
          display: "flex", gap: 10, alignItems: "flex-start",
        }}>
          <AlertCircle size={16} color={C.amber} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6 }}>
            <strong>The public form ({window.location.origin}/appraisal) needs both of these, in the same department, in Stewards Care:</strong>
            <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
              <li>{readiness.stewardCount > 0 ? "✅" : "❌"} At least one person with Position = "Steward" and a Department set ({readiness.stewardCount} so far)</li>
              <li>{readiness.leadCount > 0 ? "✅" : "❌"} At least one person with a Position other than "Steward" (Team Lead, Assistant, HOD…) and a Department set ({readiness.leadCount} so far)</li>
            </ul>
          </div>
        </div>
      )}

      <div className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Votes This Month"    value={totalVotes}        icon={CheckCircle} accent={C.soul}     />
        <StatCard label="Stewards Appraised"  value={stewardsAppraised} icon={Shield}      accent={C.goldDark} />
        <StatCard label="Average Score"       value={`${avgScoreOverall}/${APPRAISAL_MAX}`} icon={TrendingUp} accent={C.green} />
        <StatCard label="Top Score"           value={`${topScore}/${APPRAISAL_MAX}`}        icon={Trophy}     accent={C.gold}  />
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end", marginBottom: 20 }}>
        <div style={{ minWidth: 200 }}>
          <FieldInput label="Month" id="apmonth" type="month"
            value={month.slice(0, 7)} onChange={e => setMonth(`${e.target.value}-01`)} />
        </div>
        <div style={{ minWidth: 200 }}>
          <FieldInput label="Department" id="apdeptfilter" type="select" value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
            options={departments.map(d => ({ value: d, label: d }))} />
        </div>
      </div>

      <Alert type="error" msg={err} onClose={() => setErr("")} />

      {loading ? <SkeletonList rows={5} /> : leaderboard.length === 0 ? (
        <div style={{ ...card, textAlign: "center", padding: "3rem", color: C.textMuted }}>
          <Trophy size={28} style={{ marginBottom: 8, opacity: .4 }} />
          <div style={{ fontWeight: 600, fontFamily: F.head }}>No appraisals submitted for {monthLabel(month)} yet</div>
          <div style={{ fontSize: 13, marginTop: 6 }}>
            Share {window.location.origin}/appraisal with your Team Leads. If the form has nothing to select, check
            the readiness checklist above and set Department + Position for the relevant people in <strong>Stewards Care</strong>.
          </div>
        </div>
      ) : (
        <>
          <div className="mc-scroll" onScroll={onScroll} style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
            <div style={{ display: "grid", gap: 8 }}>
              {leaderboard.slice(0, visibleCount).map((s, idx) => {
                const isTop3 = idx < 3;
                const medalColor = idx === 0 ? C.gold : idx === 1 ? C.textMuted : C.goldDark;
                return (
                  <div key={s.steward_id} style={{ ...card, padding: "14px 16px", borderLeft: `3px solid ${isTop3 ? C.gold : C.border}` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                          background: isTop3 ? C.goldLight : C.bg, color: isTop3 ? medalColor : C.textMuted, fontWeight: 800, fontFamily: F.head, flexShrink: 0,
                        }}>
                          {isTop3 ? <Trophy size={16} /> : `#${idx + 1}`}
                        </div>
                        <Avatar name={s.full_name} />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14, fontFamily: F.head }}>{s.full_name}</div>
                          <div style={{ fontSize: 12, color: C.textMuted }}>{s.department} · {s.voteCount} vote{s.voteCount !== 1 ? "s" : ""}</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <span style={badge(C.goldDark, C.goldLight, { fontSize: 13, fontWeight: 800 })}>{s.avgScore} / {APPRAISAL_MAX}</span>
                        <button style={btn("ghost", { padding: "6px 10px", fontSize: 12 })} onClick={() => setExpanded(expanded === s.steward_id ? null : s.steward_id)}>
                          {expanded === s.steward_id ? "Hide" : "Details"}
                        </button>
                      </div>
                    </div>
                    {expanded === s.steward_id && (
                      <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.border}`, display: "grid", gap: 8 }}>
                        {s.votes.map(v => (
                          <div key={v.id} style={{ fontSize: 12, color: C.textSecondary, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
                            <span><strong>{v.team_lead_name}</strong> scored <strong>{v.total_score}/{APPRAISAL_MAX}</strong></span>
                            {v.comments && <span style={{ color: C.textMuted, fontStyle: "italic" }}>"{v.comments}"</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ marginTop: 12, fontSize: 12, color: C.textMuted }}>
            Showing <strong>{Math.min(visibleCount, leaderboard.length)}</strong> of <strong>{leaderboard.length}</strong> Steward{leaderboard.length !== 1 ? "s" : ""}
          </div>
        </>
      )}
    </div>
  );
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(() => loadSession());
  const [active, setActive] = useState(() => {
    const s = loadSession();
    if (!s) return null;
    const validIds = (NAV[s.role] || []).map(n => n.id);
    const routeId = window.location.pathname.match(/^\/app\/([^/]+)\/?$/)?.[1];
    if (routeId && validIds.includes(routeId)) return routeId;
    const last = loadLastActive();
    if (last && validIds.includes(last)) return last;
    return NAV[s.role]?.[0]?.id ?? null;
  });
  const [editTarget,     setEditTarget]     = useState(null);
  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [editUser,       setEditUser]       = useState(null);
  const [showPublic,     setShowPublic]     = useState(false);
  const [mobileOpen,     setMobileOpen]     = useState(false);
  const openMobileMenu = useCallback(() => setMobileOpen(true), []);
  const closeMobileMenu = useCallback(() => setMobileOpen(false), []);
  const [flagCount,      setFlagCount]      = useState(0);
  const [editWeekTarget,   setEditWeekTarget]   = useState(null); // { person, week }
  const [editOverviewTarget, setEditOverviewTarget] = useState(null);
  const [memberProfileTarget, setMemberProfileTarget] = useState(null);
  const [soulCallLogTarget, setSoulCallLogTarget] = useState(null);
  const [showFeedback,    setShowFeedback]    = useState(false);
  const [showTestimony,   setShowTestimony]   = useState(false);
  const [showNewConvert,  setShowNewConvert]  = useState(false);
  const [showNOM,         setShowNOM]         = useState(false);
  const [showConvention2026, setShowConvention2026] = useState(false);
  const [showAppraisal,   setShowAppraisal]   = useState(false);
  const showCallsDashboard = location.pathname.replace(/\/$/, "") === "/calls-dashboard";
  const showCalls = location.pathname.replace(/\/$/, "") === "/calls";
  const showCallAllocation = location.pathname.replace(/\/$/, "") === "/calls/allocate";
  const showMembersFollowup = location.pathname.replace(/\/$/, "") === "/members-followup";

  // Keep the shared page scroller healthy for every role. If a page-level
  // style accidentally locks the app content, restore vertical scrolling and
  // report the regression during development with the role and current route.
  useEffect(() => {
    if (!session) return undefined;
    const scroller = document.getElementById("main-content");
    if (!scroller) return undefined;

    const auditScroll = () => {
      const overflowY = window.getComputedStyle(scroller).overflowY;
      if (overflowY === "hidden" || overflowY === "clip" || overflowY === "visible") {
        scroller.style.setProperty("overflow-y", "auto", "important");
        if (import.meta.env.DEV) {
          console.warn(`[scroll-contract] Restored page scrolling for role "${session.role}" at "${location.pathname}".`);
        }
      }

      if (import.meta.env.DEV && scroller.clientHeight === 0 && scroller.scrollHeight > 0) {
        console.error(`[scroll-contract] Page scroller has no height for role "${session.role}" at "${location.pathname}".`);
      }
    };

    const frame = requestAnimationFrame(auditScroll);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(auditScroll);
    observer?.observe(scroller);
    const page = scroller.querySelector(".content-inner");
    if (page) observer?.observe(page);
    window.addEventListener("resize", auditScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("resize", auditScroll);
    };
  }, [session?.role, active, location.pathname]);

  useEffect(() => {
    const p = location.pathname;
    const h = window.location.hash;
    if (p === "/register"  || p === "/register/"  || h === "#register")  setShowPublic(true);
    if (p === "/feedback"  || p === "/feedback/"  || h === "#feedback")  setShowFeedback(true);
    if (p === "/testimony" || p === "/testimony/" || h === "#testimony") setShowTestimony(true);
    if (p === "/new-convert" || p === "/new-convert/" || h === "#new-convert") setShowNewConvert(true);
    if (p === "/nom-register" || p === "/nom-register/" || h === "#nom-register") setShowNOM(true);
    if (p === "/mercy-convention-2026-register" || p === "/mercy-convention-2026-register/" || h === "#mercy-convention-2026-register") setShowConvention2026(true);
    if (p === "/appraisal" || p === "/appraisal/" || h === "#appraisal") setShowAppraisal(true);
  }, [location.pathname]);

  useEffect(() => {
    if (!session) return;
    const publicRoutes = ["/register", "/feedback", "/testimony", "/new-convert", "/nom-register", "/mercy-convention-2026-register", "/appraisal", "/calls-dashboard", "/calls", "/calls/allocate", "/members-followup"];
    if (publicRoutes.includes(location.pathname.replace(/\/$/, ""))) return;
    const validIds = (NAV[session.role] || []).map(item => item.id);
    const routeId = location.pathname.match(/^\/app\/([^/]+)\/?$/)?.[1];
    if (routeId && validIds.includes(routeId)) {
      if (active !== routeId) setActive(routeId);
      saveLastActive(routeId);
      return;
    }
    const fallback = active && validIds.includes(active) ? active : (validIds[0] || null);
    if (fallback && location.pathname !== `/app/${fallback}`) navigate(`/app/${fallback}`, { replace: true });
  }, [session, active, location.pathname, navigate]);

  useEffect(() => {
    if (!session) return;
    (async () => {
      try {
        const [cf, scl, resolutions] = await Promise.all([
          sb("call_feedback?flagged_for_pastoral=eq.true&select=id"),
          sb("soul_call_logs?flagged_for_pastoral=eq.true&select=id").catch(() => []),
          sb("pastoral_flag_resolutions?select=source_table,source_id").catch(() => []),
        ]);
        const resolvedSet = new Set((resolutions || []).map(r => `${r.source_table}:${r.source_id}`));
        const openCf  = (cf  || []).filter(r => !resolvedSet.has(`call_feedback:${r.id}`)).length;
        const openScl = (scl || []).filter(r => !resolvedSet.has(`soul_call_logs:${r.id}`)).length;
        setFlagCount(openCf + openScl);
      } catch {}
    })();
  }, [session]);

  const login = (role, user, username) => {
    const s = { role, user, username };
    const initialPage = NAV[role]?.[0]?.id ?? null;
    setSession(s);
    setActive(initialPage);
    if (initialPage) navigate(`/app/${initialPage}`, { replace: true });
    saveSession(role, user, username);
  };

  const logout = () => {
    clearSession();
    clearLastActive();
    setSession(null);
    setActive(null);
    navigate("/", { replace: true });
  };

  const navTo = (v) => {
  const wasMobileMenuOpen = mobileOpen;
  setActive(v);
  setEditTarget(null); setFeedbackTarget(null); setEditUser(null);
  setEditWeekTarget(null); setEditOverviewTarget(null);
  setMemberProfileTarget(null);
  setSoulCallLogTarget(null);
  setMobileOpen(false);
  if (wasMobileMenuOpen) {
    requestAnimationFrame(() => document.getElementById("main-content")?.focus());
  }
  if (v !== active || location.pathname !== `/app/${v}`) navigate(`/app/${v}`);
  saveLastActive(v);
};

  if (showCallsDashboard) return <PublicCallDashboardPage />;
  if (showCalls)     return <CallCampaignPage session={session} />;
  if (showCallAllocation) return <CallAllocationPage session={session} />;
  if (showMembersFollowup) return <MembersFollowupPage />;
  if (showPublic)    return <PublicForm />;
  if (showFeedback)  return <PublicFeedbackForm />;
  if (showTestimony)   return <PublicTestimonyForm />;
  if (showNewConvert)  return <PublicNewConvertForm />;
  if (showNOM)         return <PublicNOMForm />;
  if (showConvention2026) return <MercyConvention2026Form />;
  if (showAppraisal)   return <PublicAppraisalForm />;
  if (!session)        return <Login onLogin={login} />;

  const { role, user, username } = session;
  const pageTitle = NAV[role]?.find(n => n.id === active)?.label || "Dashboard";

  const renderContent = () => {
    if (active === "admin_overview") {
      return <AdminOverview setActive={navTo} />;
    }

    if (active === "admin_adduser") {
      if (editUser) {
        return (
          <AdminAddUser
            editUser={editUser}
            onCancel={() => { setEditUser(null); navTo("admin_users"); }}
            onSuccess={() => { setEditUser(null); navTo("admin_users"); }}
          />
        );
      }
      return <AdminAddUser onSuccess={() => navTo("admin_users")} onCancel={() => navTo("admin_overview")} />;
    }

    if (active === "admin_users") {
      if (editUser) {
        return (
          <AdminAddUser
            editUser={editUser}
            onCancel={() => setEditUser(null)}
            onSuccess={() => { setEditUser(null); navTo("admin_users"); }}
          />
        );
      }
      return <AdminUsers onEdit={u => setEditUser(u)} />;
    }

    if (active === "myprofile") {
      return (
        <MyProfilePage
          currentUser={user}
          username={username}
          role={role}
          onRenamed={(newName) => {
            const next = { ...session, user: newName };
            setSession(next);
            saveSession(next.role, next.user, next.username);
          }}
        />
      );
    }

    if (active === "addmember") return <FirstTimerForm onSuccess={() => navTo("firsttimers")} />;
    if (active === "nc_registry") return <NewConvertsRegistry />;
    if (active === "qrcode") return <QRCodePage />;
    if (active === "vip_contact") return <VipContactView currentUser={user} />;
    if (active === "allfeedback") return <AllFeedback />;
    if (active === "report") return <Report />;
    if (active === "flagged") return <FlaggedRecords currentUser={user} />;
    if (active === "research_feedback") return <ResearchFeedback />;
    if (active === "general_feedback")  return <GeneralFeedback />;
    if (active === "feedback_qr")       return <FeedbackQRPage />;
    if (active === "testimony_qr")      return <TestimonyQRPage />;
    if (active === "experience_dashboard") return <ExperienceAnalyticsDashboard />;
    if (active === "connect_centre_prospects") return <ConnectCentreProspects currentUser={user} />;
    if (active === "vip_journey_dashboard") return <VipJourneyDashboard />;
    if (active === "nom_registry") return <NOMFirstTimersList currentUser={user} />;
    if (active === "nom_qr") return <NOMQRCodePage />;
    if (active === "mercy_convention_2026_registry") return <MercyConvention2026Registry currentUser={user} />;
    if (active === "mercy_convention_2026_qr") return <MercyConvention2026QRCodePage />;
    if (active === "appraisal_qr") return <StewardAppraisalQRPage />;
    if (active === "steward_appraisal_results") return <StewardAppraisalDashboard />;

    if (active === "firsttimers") {
      if (editTarget) {
        return (
          <FirstTimerForm
            editData={editTarget}
            onCancel={() => setEditTarget(null)}
            onSuccess={() => { setEditTarget(null); navTo("firsttimers"); }}
          />
        );
      }
      return <FirstTimersList onEdit={r => setEditTarget(r)} />;
    }

    if (active === "mycalls") {
      if (editOverviewTarget) {
        return (
          <PipelineOverviewForm
            person={editOverviewTarget}
            callerName={user}
            onBack={() => setEditOverviewTarget(null)}
            onDone={() => { setEditOverviewTarget(null); navTo("mycalls"); }}
          />
        );
      }
      if (editWeekTarget) {
        return (
          <LogFeedback
            person={editWeekTarget.person}
            callerName={user}
            editWeek={editWeekTarget.week}
            onBack={() => setEditWeekTarget(null)}
          />
        );
      }
      if (feedbackTarget) {
        return (
          <LogFeedback
            person={feedbackTarget}
            callerName={user}
            onBack={() => setFeedbackTarget(null)}
          />
        );
      }
      return (
        <MyCallsView
          currentUser={user}
          onLogFeedback={r => setFeedbackTarget(r)}
          onEditWeekFeedback={(person, week) => setEditWeekTarget({ person, week })}
          onEditOverview={r => setEditOverviewTarget(r)}
        />
      );
    }

    if (active === "assign_calls") {
      return (
        <AssignCallsView
          currentUser={user}
          onViewCompleted={() => navTo("completed_pipelines")}
        />
      );
    }

    if (active === "envoys_visitors") return <EnvoysVisitors />;

    if (active === "completed_pipelines") {
      const cpBackTarget = role === "soulcareadmin" ? "envoys_visitors" : "assign_calls";
      return <CompletedPipelines onBack={() => navTo(cpBackTarget)} />;
    }

    if (active === "callqueue") {
      if (editWeekTarget) {
        return (
          <LogFeedback
            person={editWeekTarget.person}
            callerName={user}
            editWeek={editWeekTarget.week}
            onBack={() => setEditWeekTarget(null)}
          />
        );
      }
      if (feedbackTarget) {
        return (
          <LogFeedback
            person={feedbackTarget}
            callerName={user}
            onBack={() => setFeedbackTarget(null)}
          />
        );
      }
      return (
        <CallQueue
          currentUser={user}
          currentUserRole={role}
          onLogFeedback={r => setFeedbackTarget(r)}
          onEditWeek={(person, week) => setEditWeekTarget({ person, week })}
        />
      );
    }

    if (active === "callbacks") {
      if (feedbackTarget) {
        return (
          <LogFeedback
            person={feedbackTarget}
            callerName={user}
            onBack={() => setFeedbackTarget(null)}
          />
        );
      }
      return (
        <CallBackQueue
          currentUser={user}
          onLogFeedback={r => setFeedbackTarget(r)}
        />
      );
    }

    if (active === "soulcare_dashboard") return <SoulCareReportingDashboard />;
    if (active === "sc_calls_analytics") return <SoulCallsAnalyticsDashboard />;
    if (active === "available_for_visitation") return <AvailableForVisitation />;

    if (active === "nc_assign") return <NewConvertsAssignView currentUser={user} />;
    if (active === "nc_qr")     return <NewConvertQRPage />;
    if (active === "nc_report") return <NewConvertsRetentionReport />;

    if (active === "care_priority_list") {
      if (memberProfileTarget) {
        return <MemberProfile member={memberProfileTarget} currentUser={user} role={role} onBack={() => setMemberProfileTarget(null)} />;
      }
      return <CarePriorityList onViewProfile={m => setMemberProfileTarget(m)} />;
    }

    if (active === "sc_assign_calls") {
      if (memberProfileTarget) {
        return <MemberProfile member={memberProfileTarget} currentUser={user} role={role} onBack={() => setMemberProfileTarget(null)} />;
      }
      return <AssignSoulCalls currentUser={user} onViewProfile={m => setMemberProfileTarget(m)} />;
    }

    if (active === "sc_call_queue" || active === "sc_my_calls") {
      if (memberProfileTarget) {
        return <MemberProfile member={memberProfileTarget} currentUser={user} role={role} onBack={() => setMemberProfileTarget(null)} />;
      }
      if (soulCallLogTarget) {
        return (
          <LogSoulCallForm
            person={soulCallLogTarget}
            loggedBy={user}
            onCancel={() => setSoulCallLogTarget(null)}
            onDone={() => setSoulCallLogTarget(null)}
          />
        );
      }
      return (
        <SoulCallQueue
          currentUser={user}
          currentUserRole={role}
          onLogCall={p => setSoulCallLogTarget(p)}
          onViewProfile={m => setMemberProfileTarget(m)}
        />
      );
    }

    if (active === "nc_mine") {
      if (feedbackTarget) {
        return (
          <LogNewConvertCheckin
            person={feedbackTarget}
            callerName={user}
            onBack={() => setFeedbackTarget(null)}
          />
        );
      }
      return <MyNewConverts currentUser={user} role={role} onLogCheckin={r => setFeedbackTarget(r)} />;
    }

    if (active === "steward_care") {
      if (memberProfileTarget) {
        return <MemberProfile member={memberProfileTarget} currentUser={user} role={role} onBack={() => setMemberProfileTarget(null)} />;
      }
      return <StewardsCare currentUser={user} role={role} onViewProfile={m => setMemberProfileTarget(m)} />;
    }
    if (active === "members_care") {
      if (memberProfileTarget) {
        return <MemberProfile member={memberProfileTarget} currentUser={user} role={role} onBack={() => setMemberProfileTarget(null)} />;
      }
      return <MembersCare currentUser={user} role={role} onViewProfile={m => setMemberProfileTarget(m)} />;
    }
    if (active === "testimony_bank") return <TestimonyBank currentUser={user} />;
    if (active === "training_module") return <TrainingModule />;

    return null;
  };

  return (
    <div className="app-shell" style={{ minHeight: "100vh", background: C.bg, fontFamily: F.body, color: C.textPrimary }}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <MobileHeader onMenu={openMobileMenu} title={pageTitle} role={role} user={user} setActive={navTo} menuOpen={mobileOpen} />
      <Sidebar role={role} active={active} setActive={navTo} user={user}
        onLogout={logout} mobileOpen={mobileOpen} onClose={closeMobileMenu}
        flagCount={flagCount} />
      <MobileBottomNav role={role} active={active} setActive={navTo}
        onMenu={openMobileMenu} menuOpen={mobileOpen} />
      <main className="main-content" id="main-content" data-scroll-region="app-page" aria-label="Page content" tabIndex={-1} inert={mobileOpen}>
        <div className="app-topbar">
          <div className="app-topbar-copy">
            <span>THE ENVOYS · RETENTION</span>
            <strong>Welcome back, {(user || "Team").trim().split(/\s+/)[0]}</strong>
          </div>
          <div className="app-topbar-profile">
            <UIbadge variant="outline" className="app-role-chip">{ROLE_META[role]?.label || "Team member"}</UIbadge>
            <UIavatar className="app-avatar" aria-hidden="true">
            <UIavatarFallback>{(user || "?").charAt(0).toUpperCase()}</UIavatarFallback>
          </UIavatar>
          <NotificationBell role={role} user={user} setActive={navTo} inline />
        </div>
        </div>
        <div className="content-inner">
          {renderContent()}
        </div>
      </main>
      <InstallBanner />
      <ToastHost />
    </div>
  );
}

function AppRootContent() {
  const presentSlug = new URLSearchParams(window.location.search).get("present");
  if (presentSlug) return <PresentationViewer slug={presentSlug} />;
  return <App />;
}

function AppRoot() {
  return <IonApp><BrowserRouter><AppRootContent /></BrowserRouter></IonApp>;
}

export default AppRoot;

// ║  END MODULE: APP SHELL — ROOT COMPONENT & ROUTING
