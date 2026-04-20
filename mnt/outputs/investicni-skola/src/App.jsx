import { useState, useMemo, createContext, useContext, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import {
  TrendingUp, TrendingDown, Lock, Plus, Edit2, Trash2,
  LogOut, GraduationCap, X, ArrowLeft, Clock, ChevronRight, Crown, Check, Sun, Moon, Key, Link2, Copy
} from "lucide-react";

// ─── Theme colors ─────────────────────────────────────────────────────────────
const DARK = {
  bg: "#08080A", s1: "#0F0F12", s2: "#141418", s3: "#1A1A20",
  border: "#222228", bl: "#2A2A32",
  text: "#F2F2F4", ts: "#8A8A96", tm: "#4A4A56",
  accent: "#7C6EF8", accentDim: "#7C6EF820",
  pos: "#2DD98F", neg: "#F05252",
  discord: "#5865F2", premium1: "#7C6EF8", premium2: "#C084FC",
  shadow: "0 4px 24px #00000060",
  inputBg: "#1A1A20",
};

const LIGHT = {
  bg: "#F5F5F7", s1: "#FFFFFF", s2: "#F0F0F4", s3: "#E8E8EE",
  border: "#E0E0E8", bl: "#CECEDA",
  text: "#0D0D12", ts: "#52526A", tm: "#9090A8",
  accent: "#5B4EE8", accentDim: "#5B4EE812",
  pos: "#16A34A", neg: "#DC2626",
  discord: "#5865F2", premium1: "#5B4EE8", premium2: "#9333EA",
  shadow: "0 4px 24px #0000001A",
  inputBg: "#F8F8FC",
};

// ─── Přístupové kódy ──────────────────────────────────────────────────────────
// Systém měsíčně rotujících kódů:
// - Kód se generuje automaticky z aktuálního měsíce + roku + tajného prefixu
// - Každý měsíc je nový kód → kdo přestane platit, ztratí Discord roli → nevidí nový kód
// - Přijímáme aktuální měsíc + předchozí (grace period pro ty co platí pozdě)

const SECRET_PREFIX = "IS"; // toto změň na cokoliv tajného, co chceš

const CZ_MONTHS = ["LEDEN","UNOR","BREZEN","DUBEN","KVETEN","CERVEN","CERVENEC","SRPEN","ZARI","RIJEN","LISTOPAD","PROSINEC"];
const CZ_MONTHS_DISPLAY = ["Leden","Únor","Březen","Duben","Květen","Červen","Červenec","Srpen","Září","Říjen","Listopad","Prosinec"];

function generateMonthlyCode(date = new Date()) {
  const month = CZ_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${SECRET_PREFIX}-${month}-${year}`;
}

function getValidCodes() {
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return [generateMonthlyCode(now), generateMonthlyCode(prev)];
}

const ACCESS_CODES = getValidCodes();
const BASE_URL = "https://investicni-skola.cz"; // v produkci změnit na reálnou doménu

const CAT_COLOR = { "Lekce o Investování": "#34D399", "Makro": "#F472B6", "Analýzy": "#60A5FA", "Vojtovy články": "#F59E0B" };
const TYPE_COLOR = { stock: "#60A5FA", etf: "#34D399", crypto: "#F59E0B" };
const TYPE_LABEL = { stock: "Akcie", etf: "ETF", crypto: "Krypto" };
const PIE_COLORS = ["#7C6EF8", "#34D399", "#F59E0B", "#60A5FA", "#F472B6", "#C084FC"];

// ─── Theme context ────────────────────────────────────────────────────────────
const ThemeCtx = createContext(DARK);
const useC = () => useContext(ThemeCtx);

// ─── Mock articles ─────────────────────────────────────────────────────────────
const INIT_ARTICLES = [
  {
    id: 1,
    title: "Bitcoin Halving 2024: Co to opravdu znamená pro cenu?",
    excerpt: "Každé čtyři roky projde Bitcoin halvingem – odměna za těžbu se sníží na polovinu. Co to historicky znamenalo pro cenu a co čekat tentokrát?",
    content: `Každé čtyři roky se v Bitcoinu odehraje jedna z nejdůležitějších naprogramovaných událostí – halving. Odměna za vytěžení nového bloku se sníží přesně na polovinu. Co to historicky znamenalo a co čekat tentokrát?

**Historie halvingů v číslech**

Bitcoin Halving je naprogramovaná událost, která se opakuje přibližně každé čtyři roky. První halving proběhl v listopadu 2012, kdy odměna klesla z 50 na 25 BTC. V následujícím roce vzrostla cena z $12 na přes $1 000. V roce 2016 klesla odměna na 12,5 BTC – a v roce 2017 Bitcoin poprvé překonal hranici $20 000. Třetí halving v květnu 2020 předcházel historickému maximu $69 000 v listopadu 2021.

**Proč halving teoreticky tlačí cenu nahoru?**

Základní ekonomická logika: nová nabídka BTC se sníží, zatímco poptávka zůstává nebo roste. Minerové po halvingu vydělávají méně, prodávají méně. Toto snížení tzv. „sell pressure" historicky koreluje s bull markety.

**Co je jinak tentokrát?**

Klíčová novinka: Bitcoin spot ETF od BlackRock, Fidelity a dalších institucí přinesla do trhu zcela nový typ kupce. Institucionální poptávka nekopíruje retail chování – nakupuje systematicky bez ohledu na cenu.

**Závěr**

Halving sám o sobě není zárukou růstu, ale historické vzorce v kombinaci s rekordními přítoky do ETF vytvářejí zajímavé podmínky. Vždy investuj jen to, co si můžeš dovolit ztratit.`,
    category: "Lekce o Investování", date: "28. března 2026", premium: false, published: true, readTime: "5 min",
  },
  {
    id: 2,
    title: "NVIDIA: Vstoupit nyní nebo čekat na korekci?",
    excerpt: "Po neuvěřitelném růstu NVIDIA akcií za poslední dva roky se stále více investorů ptá – je to stále příležitost, nebo přišli pozdě?",
    content: `NVIDIA se stala symbolem AI revoluce. Od roku 2022 vzrostly akcie o více než 800 %. Otázka zní: je ještě čas nastoupit?

**Fundamenty za Q1 2026**

Revenue za Q1 2026 dosáhlo $44,1 miliardy – meziroční nárůst o 82 %. Data Center segment generoval $39,3 mld. Gross margin se drží nad 74 %. To jsou čísla, která firmy jako Intel nebo AMD mohou jen závidět.

**Valuace: drahé, ale oprávněné?**

P/E ratio nad 45 může na první pohled odradit. Ale pokud modelujeme forward earnings s přihlédnutím k backlogu objednávek Blackwell GPU a rostoucímu software segmentu, čísla dávají smysl.

**Konkurence a rizika**

AMD MI300X získává tržní podíl v inferenci. Google, Amazon a Meta vyvíjejí vlastní čipy. Čínské restrikce omezují TAM. Přesto: NVIDIA má technologický náskok minimálně 2 generace.

**Moje pozice a závěr**

Držím 8 akcií NVDA s průměrnou cenou $680. Přidávám na korekce. Cílová cena pro 12 měsíců: $1 050–1 200. Toto není finanční poradenství.`,
    category: "Analýzy", date: "2. dubna 2026", premium: true, published: true, readTime: "12 min",
  },
  {
    id: 3,
    title: "ETF portfolio pro začátečníky: Jak začít s 5 000 Kč",
    excerpt: "Investování nemusí být složité. Ukážu ti, jak postavit diverzifikované portfolio přes ETF fondy i s menším kapitálem.",
    content: `ETF (Exchange Traded Fund) je burzovně obchodovaný fond, který kopíruje výkonnost určitého indexu.

**Výhody ETF**

Nízké poplatky: průměrný TER (Total Expense Ratio) je 0,1–0,2 % ročně. Diverzifikace: jeden fond může držet tisíce akcií po celém světě. Transparentnost: vždy víš, co fond drží. Likvidita: obchoduješ stejně jako s akcií.

**One ETF portfolio**

Pro začátečníka s horizontem 10+ let je nejjednodušší varianta tzv. „one ETF portfolio": Vanguard FTSE All-World (VWCE) – ISIN: IE00B3RBWM25, TER: 0,22 %, aktuálně ~€105. Tento fond drží přes 3 700 akcií z celého světa.

**Dollar Cost Averaging**

Klíčová strategie: investuj fixní částku každý měsíc bez ohledu na cenu trhu. Tato metoda eliminuje riziko špatného načasování a automatizuje investování.

**Kde ETF koupit?**

XTB: česká zákaznická podpora, nulové poplatky do €100 000 měsíčního obratu. Trading 212: fractional shares, skvělá mobilní aplikace. Degiro: nízké poplatky pro pokročilé.`,
    category: "Lekce o Investování", date: "25. března 2026", premium: false, published: true, readTime: "7 min",
  },
  {
    id: 4,
    title: "Ethereum 2026: Proč stále věřím v ETH",
    excerpt: "Po přechodu na Proof of Stake a spuštění blob transakcí se Ethereum stalo deflačním aktivem. Jaká je cesta dál?",
    content: `Ethereum prošlo za poslední 3 roky transformací, která nemá v krypto průmyslu obdoby.

**Staking a deflace**

Po The Merge v září 2022 se Ethereum stalo de facto deflačním aktivem. Při dostatečné aktivitě na síti se spaluje více ETH než se vydává. Staking yield se pohybuje okolo 3,5–4,5 % p.a. – reálný příjem z držení ETH.

**L2 ekosystém jako motor adopce**

Arbitrum, Optimism, Base, Zksync – L2 sítě přinesly transakce za zlomek centu při plné bezpečnosti Ethereum mainnetu. EIP-4844 (blob transakce) snížily poplatky na L2 o dalších 90 %.

**Moje pozice**

Držím 2,5 ETH s průměrnou cenou $2 800. Aktivně stakuju přes Lido. Cíl 18 měsíců: $4 500–6 000.`,
    category: "Analýzy", date: "20. března 2026", premium: true, published: true, readTime: "9 min",
  },
  {
    id: 5,
    title: "Inflace, sazby a investice: praktický průvodce makro prostředím",
    excerpt: "Fed i ECB snižují sazby. Co to reálně znamená pro akcie, dluhopisy a krypto? Průvodce bez zbytečného žargonu.",
    content: `Centrální banky po sérii agresivních zvýšení sazeb v 2022–2023 vstoupily do cyklu uvolňování.

**Akcie a úrokové sazby**

Nižší sazby = nižší diskontní sazba v DCF modelech = vyšší současná hodnota budoucích cash flows = tlak na růst cen akcií. Platí zejména pro growth akcie (tech, biotech), kde velká část hodnoty leží v budoucnu.

**Dluhopisy: duration risk**

Když sazby klesají, ceny dluhopisů rostou – a naopak. Dlouhé dluhopisy (10Y+) jsou nejcitlivější na změny sazeb.

**Krypto a makro**

Bitcoin historicky koreloval s Nasdakem – choval se jako risk-on aktivum. V prostředí nízkých sazeb a likvidity se mu dařilo. Tato korelace se ale v posledních letech snižuje s příchodem institucionálního kapitálu přes ETF.

**Praktický závěr**

Žádný universal recept neexistuje. Klíčové: znát svůj investiční horizont, nedělat emocionální rozhodnutí na základě zpráv a mít diverzifikované portfolio odpovídající tvé toleranci rizika.`,
    category: "Makro", date: "15. března 2026", premium: false, published: true, readTime: "6 min",
  },
  {
    id: 6,
    title: "Apple Q1 2026: Výsledky, AI strategie a co dál",
    excerpt: "Apple reportoval Q1 2026 výsledky. Překvapil? A co nám říká AI integrace do produktů o dlouhodobém příběhu firmy?",
    content: `Apple vykázal za Q1 2026 revenue $124,3 miliardy – meziroční nárůst 6,1 %. EPS $2,44, o $0,09 nad konsensem.

**Segmenty**

iPhone revenue: $69,1 mld (+3,2 %). Services: $26,3 mld (+14,1 %) – stále nejrychleji rostoucí segment. Mac: $8,1 mld (+18,3 %). Čína: $16,8 mld (-2,3 %) – stále slabé místo portfolia.

**Apple Intelligence**

AI integrace do iOS 18 a macOS 15 přinesla první měřitelné výsledky: nárůst aktivace nových zařízení o 8 % QoQ v zemích, kde je Apple Intelligence dostupná.

**Buyback a dividenda**

Apple odkoupil vlastní akcie za $25 mld za čtvrtletí. Dividenda zvýšena o 4 %. Cash pile: $153 mld.`,
    category: "Vojtovy články", date: "10. dubna 2026", premium: true, published: true, readTime: "10 min",
  },
];

const INIT_POSITIONS = [
  { id: 1, ticker: "AAPL", name: "Apple Inc.", type: "stock", shares: 10, avgPrice: 165.5, currentPrice: 175.2 },
  { id: 2, ticker: "VWCE", name: "Vanguard FTSE All-World", type: "etf", shares: 25, avgPrice: 98.3, currentPrice: 105.4 },
  { id: 3, ticker: "BTC", name: "Bitcoin", type: "crypto", shares: 0.15, avgPrice: 55000, currentPrice: 67500 },
  { id: 4, ticker: "MSFT", name: "Microsoft Corp.", type: "stock", shares: 5, avgPrice: 380, currentPrice: 415.8 },
  { id: 5, ticker: "ETH", name: "Ethereum", type: "crypto", shares: 2.5, avgPrice: 2800, currentPrice: 3150 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n, d = 2) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtUSD = (n) => "$" + fmt(n);
const posValue = (p) => p.shares * p.currentPrice;
const posPnL = (p) => (p.currentPrice - p.avgPrice) * p.shares;
const posPnLPct = (p) => ((p.currentPrice - p.avgPrice) / p.avgPrice) * 100;

// ─── Shared UI ────────────────────────────────────────────────────────────────
const Badge = ({ children, color, small }) => (
  <span style={{
    background: color + "20", color, border: `1px solid ${color}40`,
    padding: small ? "2px 8px" : "3px 10px",
    borderRadius: 20, fontSize: small ? 10 : 11, fontWeight: 600, letterSpacing: "0.4px", whiteSpace: "nowrap",
  }}>
    {children}
  </span>
);

const PremiumBadge = ({ small }) => (
  <span style={{
    background: "linear-gradient(135deg, #7C6EF8, #C084FC)", color: "white",
    padding: small ? "2px 8px" : "3px 10px", borderRadius: 20,
    fontSize: small ? 10 : 11, fontWeight: 700, letterSpacing: "0.5px",
    display: "inline-flex", alignItems: "center", gap: 4,
  }}>
    <Crown size={small ? 9 : 10} /> PREMIUM
  </span>
);

const Btn = ({ children, onClick, variant = "primary", small, disabled, style: s }) => {
  const C = useC();
  const styles = {
    primary: { background: C.accent, color: "white", border: "none" },
    secondary: { background: C.s3, color: C.text, border: `1px solid ${C.border}` },
    ghost: { background: "transparent", color: C.ts, border: `1px solid ${C.border}` },
    danger: { background: "transparent", color: C.neg, border: `1px solid ${C.neg}40` },
    discord: { background: "#5865F2", color: "white", border: "none" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...styles[variant], padding: small ? "6px 14px" : "9px 18px",
      borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer",
      fontSize: small ? 12 : 14, fontWeight: 600,
      display: "inline-flex", alignItems: "center", gap: 6,
      opacity: disabled ? 0.5 : 1, transition: "opacity 0.15s", fontFamily: "inherit", ...s,
    }}>
      {children}
    </button>
  );
};

const DiscordIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.033.056a19.909 19.909 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
  </svg>
);

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar({ user, page, nav, onLogin, onLogout, isDark, onToggleTheme }) {
  const C = useC();
  const links = [
    { label: "Přehled", p: "home" },
    { label: "Lekce", p: "articles" },
    { label: "Portfolio", p: "portfolio" },
    ...(user?.admin ? [{ label: "Admin", p: "admin" }] : []),
  ];
  return (
    <nav style={{
      background: C.s1, borderBottom: `1px solid ${C.border}`,
      position: "sticky", top: 0, zIndex: 100,
      boxShadow: isDark ? "none" : "0 1px 0 " + C.border,
    }}>
      <div style={{
        maxWidth: 1140, margin: "0 auto", padding: "0 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between", height: 60,
      }}>
        <div onClick={() => nav("home")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 30, height: 30, background: "linear-gradient(135deg, #7C6EF8, #C084FC)",
            borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <GraduationCap size={17} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.5px", color: C.text }}>Investiční škola</span>
        </div>

        <div style={{ display: "flex", gap: 2 }}>
          {links.map(({ label, p }) => (
            <button key={p} onClick={() => nav(p)} style={{
              background: page === p || (page === "editor" && p === "admin") ? C.s3 : "transparent",
              color: page === p || (page === "editor" && p === "admin") ? C.text : C.ts,
              border: "none", padding: "7px 14px", borderRadius: 7,
              cursor: "pointer", fontSize: 13, fontWeight: 500,
              transition: "all 0.15s", fontFamily: "inherit",
            }}>
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Theme toggle */}
          <button onClick={onToggleTheme} style={{
            background: C.s3, border: `1px solid ${C.border}`, borderRadius: 7,
            padding: "6px 10px", cursor: "pointer", color: C.ts,
            display: "flex", alignItems: "center", transition: "all 0.2s",
          }}>
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {user ? (
            <>
              {user.premium && <PremiumBadge small />}
              <div style={{
                width: 32, height: 32, background: "#5865F2",
                borderRadius: "50%", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 13, fontWeight: 700, color: "white",
              }}>
                {user.name[0]}
              </div>
              <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{user.name}</span>
              <button onClick={onLogout} style={{
                background: "transparent", border: `1px solid ${C.border}`,
                color: C.ts, padding: "6px 10px", borderRadius: 7,
                cursor: "pointer", display: "flex", alignItems: "center",
              }}>
                <LogOut size={13} />
              </button>
            </>
          ) : (
            <Btn onClick={onLogin} variant="discord"><Crown size={14} /> Prémiová sekce</Btn>
          )}
        </div>
      </div>
    </nav>
  );
}

// ─── Article Card ─────────────────────────────────────────────────────────────
function ArticleCard({ article, nav, featured }) {
  const C = useC();
  const catColor = CAT_COLOR[article.category] || C.ts;
  return (
    <div
      onClick={() => nav("article", article.id)}
      style={{
        background: C.s1, border: `1px solid ${C.border}`,
        borderRadius: 12, overflow: "hidden", cursor: "pointer",
        transition: "border-color 0.15s, transform 0.15s, box-shadow 0.15s",
        display: "flex", flexDirection: "column",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = C.bl;
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = C.shadow;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = C.border;
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div style={{ height: featured ? 6 : 4, background: `linear-gradient(90deg, ${catColor}, ${catColor}60)` }} />
      <div style={{ padding: featured ? 28 : 20, display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Badge color={catColor} small>{article.category}</Badge>
          {article.premium ? <PremiumBadge small /> : <Badge color={C.pos} small>Zdarma</Badge>}
        </div>
        <div>
          <h3 style={{ color: C.text, fontWeight: 700, fontSize: featured ? 20 : 15, lineHeight: 1.35, margin: 0 }}>
            {article.title}
          </h3>
          <p style={{ color: C.ts, fontSize: featured ? 14 : 13, lineHeight: 1.6, marginTop: 8 }}>
            {article.excerpt}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 12, color: C.tm }}>{article.date}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: C.tm }}>
              <Clock size={11} />{article.readTime}
            </span>
          </div>
          <ChevronRight size={15} color={C.tm} />
        </div>
      </div>
    </div>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────
function HomePage({ articles, nav, user, onLogin }) {
  const C = useC();
  const published = articles.filter((a) => a.published);
  const featured = published[0];
  const rest = published.slice(1, 5);
  return (
    <div style={{ paddingTop: 60, paddingBottom: 80 }}>
      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: C.accentDim, border: `1px solid ${C.accent}40`,
          borderRadius: 20, padding: "5px 14px", marginBottom: 20,
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent }} />
          <span style={{ fontSize: 12, color: C.accent, fontWeight: 600, letterSpacing: "0.5px" }}>
            VZDĚLÁVÁNÍ · ANALÝZY · PORTFOLIO TRACKER
          </span>
        </div>
        <h1 style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.1, letterSpacing: "-1.5px", color: C.text, margin: "0 0 16px" }}>
          Nauč se investovat.<br />
          <span style={{ background: "linear-gradient(135deg, #7C6EF8, #C084FC)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Od základů po strategii.
          </span>
        </h1>
        <p style={{ fontSize: 17, color: C.ts, maxWidth: 540, margin: "0 auto 28px", lineHeight: 1.6 }}>
          Srozumitelné analýzy akcií, ETF a kryptoměn. Vlastní portfolio tracker. Obsah pro ty, kdo chtějí rozumět tomu, co dělají se svými penězi.
        </p>
        {!user && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <Btn onClick={onLogin} variant="discord"><Crown size={14} /> Vstoupit do prémiové sekce</Btn>
            <Btn onClick={() => nav("articles")} variant="secondary">Číst zdarma</Btn>
          </div>
        )}
      </div>

      {featured && (
        <div style={{ marginBottom: 48 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.tm, letterSpacing: "1px" }}>NEJNOVĚJŠÍ LEKCE</span>
            <div style={{ flex: 1, height: 1, background: C.border }} />
          </div>
          <ArticleCard article={featured} nav={nav} featured />
        </div>
      )}

      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: C.tm, letterSpacing: "1px" }}>DALŠÍ LEKCE</span>
        <div style={{ flex: 1, height: 1, background: C.border }} />
        <button onClick={() => nav("articles")} style={{
          background: "transparent", border: "none", color: C.accent,
          fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", gap: 4,
        }}>
          Všechny lekce <ChevronRight size={13} />
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 64 }}>
        {rest.map((a) => <ArticleCard key={a.id} article={a} nav={nav} />)}
      </div>

      {!user && (
        <div style={{
          background: `linear-gradient(135deg, #5865F220, ${C.accent}15)`,
          border: `1px solid #5865F230`, borderRadius: 16, padding: 40, textAlign: "center",
        }}>
          <Crown size={40} color={C.accent} />
          <h2 style={{ fontSize: 22, fontWeight: 800, color: C.text, margin: "12px 0 8px", letterSpacing: "-0.4px" }}>
            Staň se studentem Investiční školy
          </h2>
          <p style={{ color: C.ts, fontSize: 14, marginBottom: 20, lineHeight: 1.6 }}>
            Předplatitelé s rolí <strong style={{ color: C.text }}>HEROHERO</strong> na Discordu získají přístup ke všem prémiovým lekcím, analýzám a vlastnímu portfolio trackeru.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 24 }}>
            {["Prémiové lekce", "Portfolio tracker", "Komunita na Discordu"].map((f) => (
              <div key={f} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Check size={14} color={C.pos} />
                <span style={{ fontSize: 13, color: C.ts }}>{f}</span>
              </div>
            ))}
          </div>
          <Btn onClick={onLogin} variant="discord"><Crown size={14} /> Vstoupit do prémiové sekce</Btn>
        </div>
      )}
    </div>
  );
}

// ─── Articles Page ────────────────────────────────────────────────────────────
function ArticlesPage({ articles, nav }) {
  const C = useC();
  const [filter, setFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const published = articles.filter((a) => a.published);
  const cats = ["all", ...Array.from(new Set(published.map((a) => a.category)))];
  const filtered = published.filter((a) => {
    if (filter === "free" && a.premium) return false;
    if (filter === "premium" && !a.premium) return false;
    if (catFilter !== "all" && a.category !== catFilter) return false;
    return true;
  });
  const tabStyle = (active) => ({
    background: active ? C.s3 : "transparent",
    color: active ? C.text : C.ts,
    border: active ? `1px solid ${C.border}` : "1px solid transparent",
    padding: "6px 16px", borderRadius: 7, cursor: "pointer",
    fontSize: 13, fontWeight: 500, fontFamily: "inherit", transition: "all 0.15s",
  });
  return (
    <div style={{ paddingTop: 48, paddingBottom: 80 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.8px", color: C.text, margin: "0 0 6px" }}>Lekce & Analýzy</h1>
        <p style={{ color: C.ts, fontSize: 14 }}>Vzdělávací obsah a aktuální pohled na trhy, akcie, ETF a kryptoměny.</p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 4, background: C.s1, border: `1px solid ${C.border}`, borderRadius: 9, padding: 4 }}>
          {[["all", "Vše"], ["free", "Zdarma"], ["premium", "Premium"]].map(([v, l]) => (
            <button key={v} style={tabStyle(filter === v)} onClick={() => setFilter(v)}>{l}</button>
          ))}
        </div>
        <div style={{ width: 1, height: 28, background: C.border }} />
        <div style={{ display: "flex", gap: 4 }}>
          {cats.map((c) => (
            <button key={c} style={tabStyle(catFilter === c)} onClick={() => setCatFilter(c)}>
              {c === "all" ? "Všechny kategorie" : c}
            </button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: C.tm }}>Žádné články neodpovídají filtru.</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {filtered.map((a) => <ArticleCard key={a.id} article={a} nav={nav} />)}
        </div>
      )}
    </div>
  );
}

// ─── Article Detail ───────────────────────────────────────────────────────────
function ArticleDetail({ article, user, nav, onLogin }) {
  const C = useC();
  if (!article) return null;
  const catColor = CAT_COLOR[article.category] || C.ts;
  const canRead = !article.premium || user?.premium;
  const paras = article.content.split("\n\n");
  const preview = paras.slice(0, 2).join("\n\n");

  const renderContent = (text) =>
    text.split("\n").map((line, i) => {
      if (line === "") return <div key={i} style={{ height: 12 }} />;
      return (
        <p key={i} style={{ color: C.ts, lineHeight: 1.85, marginBottom: 4, fontSize: 15 }}
          dangerouslySetInnerHTML={{
            __html: line.replace(/\*\*(.*?)\*\*/g, `<strong style="color:${C.text};font-weight:600">$1</strong>`)
          }}
        />
      );
    });

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", paddingTop: 48, paddingBottom: 80 }}>
      <button onClick={() => nav("articles")} style={{
        background: "transparent", border: "none", color: C.ts,
        cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
        fontSize: 13, fontFamily: "inherit", marginBottom: 28,
      }}>
        <ArrowLeft size={14} /> Zpět na analýzy
      </button>
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <Badge color={catColor}>{article.category}</Badge>
          {article.premium ? <PremiumBadge /> : <Badge color={C.pos}>Zdarma</Badge>}
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.2, letterSpacing: "-0.8px", color: C.text, margin: "0 0 14px" }}>
          {article.title}
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 28, height: 28, background: "linear-gradient(135deg, #7C6EF8, #C084FC)",
              borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700, color: "white",
            }}>V</div>
            <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>Vojta · Investiční škola</span>
          </div>
          <span style={{ color: C.tm, fontSize: 13 }}>{article.date}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4, color: C.tm, fontSize: 13 }}>
            <Clock size={12} />{article.readTime} čtení
          </span>
        </div>
      </div>
      <div style={{ height: 1, background: C.border, marginBottom: 28 }} />
      {canRead ? (
        <div>{renderContent(article.content)}</div>
      ) : (
        <>
          <div>{renderContent(preview)}</div>
          <div style={{ position: "relative", overflow: "hidden", borderRadius: 12 }}>
            <div style={{ filter: "blur(4px)", opacity: 0.4, pointerEvents: "none" }}>
              {renderContent(paras.slice(2, 5).join("\n\n"))}
            </div>
            <div style={{
              position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
              background: `linear-gradient(to bottom, transparent, ${C.bg} 60%)`,
            }}>
              <div style={{
                background: C.s2, border: `1px solid ${C.border}`, borderRadius: 16,
                padding: 32, textAlign: "center", maxWidth: 360,
              }}>
                <div style={{
                  width: 48, height: 48, background: C.accentDim, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
                }}>
                  <Lock size={20} color={C.accent} />
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: C.text, margin: "0 0 8px" }}>Prémiový obsah</h3>
                <p style={{ color: C.ts, fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>
                  Tato lekce je dostupná pouze pro studenty s rolí <strong style={{ color: C.text }}>HEROHERO</strong> na Discordu Investiční školy.
                </p>
                <Btn onClick={onLogin} variant="discord" style={{ width: "100%", justifyContent: "center" }}>
                  <Crown size={14} /> Vstoupit do prémiové sekce
                </Btn>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Add Position Modal ───────────────────────────────────────────────────────
function AddPositionModal({ onClose, onAdd }) {
  const C = useC();
  const [form, setForm] = useState({ ticker: "", name: "", type: "stock", shares: "", avgPrice: "", currentPrice: "" });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inputStyle = {
    background: C.inputBg, border: `1px solid ${C.border}`, borderRadius: 8,
    padding: "9px 12px", color: C.text, fontSize: 14, width: "100%",
    outline: "none", fontFamily: "inherit",
  };
  const labelStyle = { fontSize: 12, fontWeight: 600, color: C.ts, display: "block", marginBottom: 6 };
  const handleSubmit = () => {
    if (!form.ticker || !form.shares || !form.avgPrice || !form.currentPrice) return;
    onAdd({ id: Date.now(), ticker: form.ticker.toUpperCase(), name: form.name || form.ticker.toUpperCase(), type: form.type, shares: parseFloat(form.shares), avgPrice: parseFloat(form.avgPrice), currentPrice: parseFloat(form.currentPrice) });
    onClose();
  };
  return (
    <div style={{ position: "fixed", inset: 0, background: "#00000080", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: C.s2, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28, width: 420, maxWidth: "90vw" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: C.text, margin: 0 }}>Přidat pozici</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: C.ts }}><X size={18} /></button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Ticker *</label>
              <input style={inputStyle} placeholder="AAPL" value={form.ticker} onChange={(e) => set("ticker", e.target.value)} />
            </div>
            <div>
              <label style={labelStyle}>Typ *</label>
              <select style={inputStyle} value={form.type} onChange={(e) => set("type", e.target.value)}>
                <option value="stock">Akcie</option>
                <option value="etf">ETF</option>
                <option value="crypto">Krypto</option>
              </select>
            </div>
          </div>
          <div>
            <label style={labelStyle}>Název</label>
            <input style={inputStyle} placeholder="Apple Inc." value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <div><label style={labelStyle}>Počet *</label><input style={inputStyle} type="number" placeholder="10" value={form.shares} onChange={(e) => set("shares", e.target.value)} /></div>
            <div><label style={labelStyle}>Prům. cena *</label><input style={inputStyle} type="number" placeholder="165.5" value={form.avgPrice} onChange={(e) => set("avgPrice", e.target.value)} /></div>
            <div><label style={labelStyle}>Akt. cena *</label><input style={inputStyle} type="number" placeholder="175.2" value={form.currentPrice} onChange={(e) => set("currentPrice", e.target.value)} /></div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
          <Btn onClick={onClose} variant="ghost" small>Zrušit</Btn>
          <Btn onClick={handleSubmit} small>Přidat pozici</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── Portfolio Page ───────────────────────────────────────────────────────────
function PortfolioPage({ user, positions, setPositions, onLogin }) {
  const C = useC();
  const [addOpen, setAddOpen] = useState(false);
  const totalValue = useMemo(() => positions.reduce((s, p) => s + posValue(p), 0), [positions]);
  const totalCost = useMemo(() => positions.reduce((s, p) => s + p.shares * p.avgPrice, 0), [positions]);
  const totalPnL = totalValue - totalCost;
  const totalPnLPct = (totalPnL / totalCost) * 100;
  const pieData = useMemo(() => positions.map((p) => ({ name: p.ticker, value: posValue(p) })), [positions]);
  const removePos = (id) => setPositions((ps) => ps.filter((p) => p.id !== id));

  if (!user) {
    return (
      <div style={{ minHeight: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: 60 }}>
        <div style={{ background: C.accentDim, border: `1px solid ${C.accent}30`, borderRadius: "50%", width: 64, height: 64, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
          <Lock size={28} color={C.accent} />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: C.text, margin: "0 0 8px" }}>Přihlášení vyžadováno</h2>
        <p style={{ color: C.ts, fontSize: 14, marginBottom: 24, textAlign: "center", maxWidth: 340 }}>
          Pro přístup k portfolio trackeru se přihlas přes Discord Investiční školy s rolí HEROHERO.
        </p>
        <Btn onClick={onLogin} variant="discord"><Crown size={14} /> Vstoupit do prémiové sekce</Btn>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 48, paddingBottom: 80 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.6px", color: C.text, margin: "0 0 4px" }}>Portfolio</h1>
          <p style={{ color: C.ts, fontSize: 13 }}>Tvůj přehled investic</p>
        </div>
        <Btn onClick={() => setAddOpen(true)}><Plus size={15} /> Přidat pozici</Btn>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 28 }}>
        {[
          { label: "Celková hodnota", value: fmtUSD(totalValue), sub: null },
          { label: "Celkový P&L", value: fmtUSD(Math.abs(totalPnL)), sub: `${totalPnL >= 0 ? "+" : "-"}${fmt(Math.abs(totalPnLPct), 2)}%`, up: totalPnL >= 0 },
          { label: "Počet pozic", value: positions.length, sub: "aktivních" },
        ].map(({ label, value, sub, up }) => (
          <div key={label} style={{ background: C.s1, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
            <p style={{ color: C.tm, fontSize: 11, fontWeight: 600, letterSpacing: "0.5px", margin: "0 0 8px" }}>{label.toUpperCase()}</p>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 26, fontWeight: 800, color: C.text, letterSpacing: "-0.5px" }}>{value}</span>
              {sub && label !== "Počet pozic" && (
                <span style={{ fontSize: 13, fontWeight: 600, color: up ? C.pos : C.neg, display: "flex", alignItems: "center", gap: 3 }}>
                  {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{sub}
                </span>
              )}
              {label === "Počet pozic" && <span style={{ fontSize: 13, color: C.tm }}>{sub}</span>}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16, alignItems: "start" }}>
        <div style={{ background: C.s1, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
          <p style={{ color: C.tm, fontSize: 11, fontWeight: 600, letterSpacing: "0.5px", margin: "0 0 16px" }}>ALOKACE</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={52} outerRadius={80} paddingAngle={2} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip
                contentStyle={{ background: C.s3, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12, color: C.text }}
                formatter={(v) => [fmtUSD(v), ""]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
            {pieData.map((d, i) => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span style={{ fontSize: 12, color: C.ts }}>{d.name}</span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{fmt((d.value / totalValue) * 100, 1)}%</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: C.s1, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.border}` }}>
            <p style={{ color: C.tm, fontSize: 11, fontWeight: 600, letterSpacing: "0.5px", margin: 0 }}>POZICE</p>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: C.s2 }}>
                {["Aktivum", "Typ", "Počet", "Prům. cena", "Akt. cena", "Hodnota", "P&L", ""].map((h) => (
                  <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.tm, letterSpacing: "0.4px", borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {positions.map((p, i) => {
                const val = posValue(p); const pnl = posPnL(p); const pct = posPnLPct(p); const up = pnl >= 0;
                return (
                  <tr key={p.id} style={{ borderBottom: i < positions.length - 1 ? `1px solid ${C.border}` : "none" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = C.s2}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ fontWeight: 700, color: C.text, fontSize: 14 }}>{p.ticker}</div>
                      <div style={{ color: C.tm, fontSize: 11, marginTop: 2 }}>{p.name}</div>
                    </td>
                    <td style={{ padding: "14px 16px" }}><Badge color={TYPE_COLOR[p.type]} small>{TYPE_LABEL[p.type]}</Badge></td>
                    <td style={{ padding: "14px 16px", color: C.ts, fontSize: 13 }}>{fmt(p.shares, p.shares % 1 === 0 ? 0 : 4)}</td>
                    <td style={{ padding: "14px 16px", color: C.ts, fontSize: 13 }}>{fmtUSD(p.avgPrice)}</td>
                    <td style={{ padding: "14px 16px", color: C.text, fontSize: 13, fontWeight: 500 }}>{fmtUSD(p.currentPrice)}</td>
                    <td style={{ padding: "14px 16px", color: C.text, fontSize: 13, fontWeight: 600 }}>{fmtUSD(val)}</td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ color: up ? C.pos : C.neg, fontWeight: 600, fontSize: 13, display: "flex", alignItems: "center", gap: 4 }}>
                        {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{up ? "+" : ""}{fmt(pct, 2)}%
                      </div>
                      <div style={{ color: up ? C.pos : C.neg, fontSize: 11, opacity: 0.8 }}>{up ? "+" : ""}{fmtUSD(Math.abs(pnl))}</div>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <button onClick={() => removePos(p.id)} style={{ background: "none", border: "none", cursor: "pointer", color: C.tm, display: "flex", alignItems: "center", padding: 4, borderRadius: 6 }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {addOpen && <AddPositionModal onClose={() => setAddOpen(false)} onAdd={(p) => setPositions((ps) => [...ps, p])} />}
    </div>
  );
}

// ─── Article Editor ───────────────────────────────────────────────────────────
function ArticleEditor({ article, articles, setArticles, nav }) {
  const C = useC();
  const isNew = !article;
  const [form, setForm] = useState({
    title: article?.title || "", excerpt: article?.excerpt || "",
    content: article?.content || "", category: article?.category || "Lekce o Investování",
    premium: article?.premium ?? false, published: article?.published ?? false, readTime: article?.readTime || "5 min",
  });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const inputStyle = { background: C.inputBg, border: `1px solid ${C.border}`, borderRadius: 8, padding: "9px 12px", color: C.text, fontSize: 14, width: "100%", outline: "none", fontFamily: "inherit", resize: "vertical" };
  const labelStyle = { fontSize: 12, fontWeight: 600, color: C.ts, display: "block", marginBottom: 6 };
  const handleSave = () => {
    if (isNew) {
      setArticles((arts) => [{ ...form, id: Date.now(), date: new Date().toLocaleDateString("cs-CZ", { day: "numeric", month: "long", year: "numeric" }) }, ...arts]);
    } else {
      setArticles((arts) => arts.map((a) => a.id === article.id ? { ...a, ...form } : a));
    }
    nav("admin");
  };
  return (
    <div style={{ paddingTop: 48, paddingBottom: 80, maxWidth: 800 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
        <button onClick={() => nav("admin")} style={{ background: "transparent", border: "none", color: C.ts, cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 13, fontFamily: "inherit" }}>
          <ArrowLeft size={14} /> Admin
        </button>
        <span style={{ color: C.tm }}>/</span>
        <span style={{ fontSize: 13, color: C.ts }}>{isNew ? "Nový článek" : "Upravit článek"}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div><label style={labelStyle}>Nadpis</label><input style={inputStyle} value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Název analýzy..." /></div>
        <div><label style={labelStyle}>Perex</label><textarea style={{ ...inputStyle, minHeight: 80 }} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} placeholder="Krátký popis článku..." /></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Kategorie</label>
            <select style={inputStyle} value={form.category} onChange={(e) => set("category", e.target.value)}>
              {["Lekce o Investování", "Makro", "Analýzy", "Vojtovy články"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div><label style={labelStyle}>Doba čtení</label><input style={inputStyle} value={form.readTime} onChange={(e) => set("readTime", e.target.value)} placeholder="5 min" /></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 22 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={form.premium} onChange={(e) => set("premium", e.target.checked)} />
              <span style={{ fontSize: 13, color: C.ts }}>Premium obsah</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={form.published} onChange={(e) => set("published", e.target.checked)} />
              <span style={{ fontSize: 13, color: C.ts }}>Publikováno</span>
            </label>
          </div>
        </div>
        <div><label style={labelStyle}>Obsah (markdown)</label><textarea style={{ ...inputStyle, minHeight: 360, fontFamily: "monospace", fontSize: 13, lineHeight: 1.7 }} value={form.content} onChange={(e) => set("content", e.target.value)} placeholder="Obsah článku... Používejte **tučný text** pro zvýraznění." /></div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Btn onClick={() => nav("admin")} variant="ghost">Zrušit</Btn>
          <Btn onClick={handleSave}><Check size={14} /> {isNew ? "Publikovat" : "Uložit změny"}</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── Admin Page ───────────────────────────────────────────────────────────────
function AdminPage({ articles, setArticles, nav, setEditing }) {
  const C = useC();
  const [copiedCode, setCopiedCode] = useState(null);
  const openEditor = (article) => { setEditing(article || null); nav("editor"); };
  const togglePublish = (id) => setArticles((arts) => arts.map((a) => a.id === id ? { ...a, published: !a.published } : a));
  const deleteArticle = (id) => setArticles((arts) => arts.filter((a) => a.id !== id));

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedCode(label);
      setTimeout(() => setCopiedCode(null), 2000);
    });
  };

  return (
    <div style={{ paddingTop: 48, paddingBottom: 80 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.6px", color: C.text, margin: "0 0 4px" }}>Správa obsahu</h1>
          <p style={{ color: C.ts, fontSize: 13 }}>{articles.length} článků celkem</p>
        </div>
        <Btn onClick={() => openEditor(null)}><Plus size={15} /> Nový článek</Btn>
      </div>

      {/* Přístupové kódy */}
      <div style={{ background: C.s1, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Key size={16} color={C.accent} />
            <h2 style={{ fontSize: 15, fontWeight: 700, color: C.text, margin: 0 }}>Přístupový kód — jak to funguje</h2>
          </div>
          <span style={{ background: `${C.pos}20`, color: C.pos, fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, letterSpacing: "0.4px" }}>
            ● AKTIVNÍ
          </span>
        </div>
        <p style={{ color: C.ts, fontSize: 13, marginBottom: 20, lineHeight: 1.7 }}>
          Kód se <strong style={{ color: C.text }}>mění automaticky každý měsíc</strong>. Nový kód hodíš do uzavřeného Discord kanálu (viditelného jen pro roli HEROHERO). Kdo přestane platit → HeroHero mu odebere roli → nevidí kanál → nemá nový kód → nemůže se přihlásit.
        </p>

        {/* Workflow vizuál */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20, overflowX: "auto", paddingBottom: 4 }}>
          {[
            { icon: "💳", label: "Platba na HeroHero", sub: "automaticky" },
            { icon: "→", label: null },
            { icon: "🎭", label: "Discord role HEROHERO", sub: "přidána/odebrána" },
            { icon: "→", label: null },
            { icon: "🔒", label: "Privátní kanál #kody", sub: "vidí jen platící" },
            { icon: "→", label: null },
            { icon: "🔑", label: "Měsíční kód", sub: "zkopíruje & přihlásí se" },
          ].map((s, i) => s.label === null ? (
            <div key={i} style={{ color: C.tm, fontSize: 18, flexShrink: 0 }}>→</div>
          ) : (
            <div key={i} style={{ background: C.s2, border: `1px solid ${C.border}`, borderRadius: 10, padding: "10px 14px", textAlign: "center", flexShrink: 0, minWidth: 110 }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: C.text, lineHeight: 1.3 }}>{s.label}</div>
              {s.sub && <div style={{ fontSize: 10, color: C.tm, marginTop: 2 }}>{s.sub}</div>}
            </div>
          ))}
        </div>

        {/* Aktuální kód */}
        {(() => {
          const now = new Date();
          const currentCode = generateMonthlyCode(now);
          const monthName = CZ_MONTHS_DISPLAY[now.getMonth()];
          const year = now.getFullYear();
          return (
            <div style={{ background: `linear-gradient(135deg, ${C.accent}12, ${C.accent}06)`, border: `1px solid ${C.accent}30`, borderRadius: 12, padding: 20, marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 11, color: C.accent, fontWeight: 700, letterSpacing: "0.8px", marginBottom: 4 }}>
                    KÓD NA {monthName.toUpperCase()} {year}
                  </div>
                  <div style={{ fontFamily: "monospace", fontSize: 22, fontWeight: 800, color: C.text, letterSpacing: "2px" }}>
                    {currentCode}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <button
                    onClick={() => copyToClipboard(currentCode, "current_code")}
                    style={{ background: C.s3, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: C.ts, fontFamily: "inherit", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}
                  >
                    {copiedCode === "current_code" ? <><Check size={12} color={C.pos} /> Zkopírováno!</> : <><Copy size={12} /> Kopírovat kód</>}
                  </button>
                  <button
                    onClick={() => copyToClipboard(`${BASE_URL}?code=${currentCode}`, "current_link")}
                    style={{ background: C.accent, border: "none", borderRadius: 8, padding: "8px 14px", cursor: "pointer", color: "white", fontFamily: "inherit", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}
                  >
                    {copiedCode === "current_link" ? <><Check size={12} /> Zkopírováno!</> : <><Link2 size={12} /> Kopírovat odkaz</>}
                  </button>
                </div>
              </div>
              <div style={{ background: C.s2, borderRadius: 8, padding: "10px 14px", fontSize: 12, color: C.ts, lineHeight: 1.6 }}>
                📋 <strong style={{ color: C.text }}>Tvůj postup každý měsíc (2 minuty):</strong> Zkopíruj odkaz výše → vlož do uzavřeného Discord kanálu #kody → hotovo. Předplatitelé si ho najdou sami.
              </div>
            </div>
          );
        })()}

        {/* Předchozí kód - grace period */}
        {(() => {
          const prev = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
          const prevCode = generateMonthlyCode(prev);
          const prevMonth = CZ_MONTHS_DISPLAY[prev.getMonth()];
          return (
            <div style={{ background: C.s2, border: `1px solid ${C.border}`, borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 11, color: C.tm, fontWeight: 600, letterSpacing: "0.4px", marginBottom: 2 }}>
                  KÓD ZA {prevMonth.toUpperCase()} — stále platí (grace period)
                </div>
                <div style={{ fontFamily: "monospace", fontSize: 14, color: C.ts, letterSpacing: "1px" }}>{prevCode}</div>
              </div>
              <div style={{ fontSize: 11, color: C.tm, textAlign: "right", maxWidth: 160, lineHeight: 1.5 }}>
                Platí ještě tento měsíc pro pozdní platby
              </div>
            </div>
          );
        })()}
      </div>
      <div style={{ background: C.s1, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        {articles.map((a, i) => (
          <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 20px", borderBottom: i < articles.length - 1 ? `1px solid ${C.border}` : "none" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontWeight: 600, fontSize: 14, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.title}</span>
                {a.premium && <PremiumBadge small />}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Badge color={CAT_COLOR[a.category] || C.ts} small>{a.category}</Badge>
                <span style={{ fontSize: 11, color: C.tm }}>{a.date}</span>
                <span style={{ fontSize: 11, color: C.tm }}>{a.readTime}</span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: a.published ? `${C.pos}20` : `${C.tm}20`, color: a.published ? C.pos : C.tm }}>
                {a.published ? "Publikováno" : "Koncept"}
              </span>
              <button onClick={() => togglePublish(a.id)} style={{ background: C.s3, border: `1px solid ${C.border}`, borderRadius: 7, color: C.ts, padding: "6px 10px", cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>
                {a.published ? "Skrýt" : "Publikovat"}
              </button>
              <button onClick={() => openEditor(a)} style={{ background: C.s3, border: `1px solid ${C.border}`, borderRadius: 7, color: C.ts, padding: "6px 10px", cursor: "pointer", display: "flex", alignItems: "center" }}>
                <Edit2 size={13} />
              </button>
              <button onClick={() => deleteArticle(a.id)} style={{ background: "transparent", border: `1px solid ${C.neg}30`, borderRadius: 7, color: C.neg, padding: "6px 10px", cursor: "pointer", display: "flex", alignItems: "center" }}>
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Login Modal ──────────────────────────────────────────────────────────────
function LoginModal({ onClose, onLogin }) {
  const C = useC();
  const [tab, setTab] = useState("code"); // "code" | "discord"
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleCodeSubmit = () => {
    const trimmed = code.trim().toUpperCase();
    if (getValidCodes().map(c => c.toUpperCase()).includes(trimmed)) {
      setSuccess(true);
      setTimeout(() => { onLogin("premium"); }, 1000);
    } else {
      setError("Neplatný kód. Zkontroluj, zda jsi zkopíroval kód správně.");
    }
  };

  const tabStyle = (active) => ({
    flex: 1, padding: "8px 0", background: active ? C.s1 : "transparent",
    border: active ? `1px solid ${C.border}` : "1px solid transparent",
    borderRadius: 8, color: active ? C.text : C.ts,
    fontWeight: active ? 600 : 400, fontSize: 13, cursor: "pointer",
    fontFamily: "inherit", transition: "all 0.15s",
  });

  return (
    <div style={{ position: "fixed", inset: 0, background: "#00000090", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: C.s2, border: `1px solid ${C.border}`, borderRadius: 20, padding: 32, width: 400, maxWidth: "90vw", position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", right: 16, top: 16, background: "none", border: "none", cursor: "pointer", color: C.ts }}>
          <X size={18} />
        </button>

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #7C6EF8, #C084FC)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <GraduationCap size={20} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: C.text, letterSpacing: "-0.3px" }}>Investiční škola</div>
            <div style={{ fontSize: 11, color: C.tm }}>Přístup pro předplatitele</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, background: C.s3, borderRadius: 10, padding: 4, marginBottom: 24 }}>
          <button style={tabStyle(tab === "code")} onClick={() => setTab("code")}>
            🔑 Přístupový kód
          </button>
          <button style={tabStyle(tab === "discord")} onClick={() => setTab("discord")}>
            Discord OAuth
          </button>
        </div>

        {tab === "code" && (
          <div>
            {success ? (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
                <div style={{ fontWeight: 700, color: C.pos, fontSize: 16 }}>Přístup aktivován!</div>
                <div style={{ color: C.ts, fontSize: 13, marginTop: 6 }}>Přesměrovávám tě...</div>
              </div>
            ) : (
              <>
                <p style={{ color: C.ts, fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
                  Zadej přístupový kód, který jsi dostal po zaplacení na <strong style={{ color: C.text }}>HeroHero</strong>. Kód najdeš v uvítací zprávě na Discordu.
                </p>
                <div style={{ marginBottom: 12 }}>
                  <input
                    value={code}
                    onChange={(e) => { setCode(e.target.value); setError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && handleCodeSubmit()}
                    placeholder="Vlož kód zde (např. HEROHERO2024)"
                    style={{
                      width: "100%", background: C.s3, border: `1px solid ${error ? C.neg : C.border}`,
                      borderRadius: 10, padding: "12px 16px", color: C.text, fontSize: 14,
                      outline: "none", fontFamily: "inherit", letterSpacing: "0.5px",
                      transition: "border-color 0.15s",
                    }}
                  />
                  {error && <p style={{ color: C.neg, fontSize: 12, marginTop: 6 }}>{error}</p>}
                </div>
                <button
                  onClick={handleCodeSubmit}
                  style={{
                    width: "100%", background: "linear-gradient(135deg, #7C6EF8, #C084FC)",
                    color: "white", border: "none", borderRadius: 10, padding: "12px",
                    fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  }}
                >
                  <Key size={15} /> Aktivovat přístup
                </button>
                <p style={{ color: C.tm, fontSize: 11, textAlign: "center", marginTop: 14, lineHeight: 1.6 }}>
                  Ještě nemáš kód? Staň se předplatitelem na{" "}
                  <span style={{ color: C.accent }}>HeroHero</span> a kód dostaneš automaticky přes Discord.
                </p>
              </>
            )}
          </div>
        )}

        {tab === "discord" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ background: C.s3, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: C.ts, lineHeight: 1.7, marginBottom: 16 }}>
                Discord OAuth ověří tvoji roli <strong style={{ color: C.text }}>HEROHERO</strong> automaticky. Tato funkce bude dostupná po spuštění produkční verze.
              </div>
              <div style={{ background: `${C.accent}15`, border: `1px solid ${C.accent}30`, borderRadius: 8, padding: "10px 14px", fontSize: 12, color: C.accent, fontWeight: 600 }}>
                🚧 Brzy k dispozici — zatím použij přístupový kód
              </div>
            </div>
            <button onClick={() => setTab("code")} style={{ background: "none", border: "none", color: C.accent, fontSize: 13, cursor: "pointer", fontFamily: "inherit", fontWeight: 600 }}>
              ← Zadat přístupový kód
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [page, setPage] = useState("home");
  const [articleId, setArticleId] = useState(null);
  const [user, setUser] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [positions, setPositions] = useState(INIT_POSITIONS);
  const [articles, setArticles] = useState(INIT_ARTICLES);
  const [editingArticle, setEditingArticle] = useState(null);

  const C = isDark ? DARK : LIGHT;

  // ── URL kód detekce ──────────────────────────────────────────────────────────
  // Pokud někdo navštíví stránku s ?code=HEROHERO2024, automaticky se aktivuje přístup
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlCode = params.get("code");
    if (urlCode && getValidCodes().map(c => c.toUpperCase()).includes(urlCode.toUpperCase())) {
      setUser({ name: "Předplatitel", premium: true, admin: false });
    }
  }, []);

  const nav = (p, id = null) => { setPage(p); if (id !== null) setArticleId(id); window.scrollTo(0, 0); };

  return (
    <ThemeCtx.Provider value={C}>
      <div style={{ background: C.bg, minHeight: "100vh", color: C.text, fontFamily: "Inter, system-ui, sans-serif", transition: "background 0.25s, color 0.25s" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: ${C.bg}; transition: background 0.25s; }
          ::-webkit-scrollbar { width: 5px; }
          ::-webkit-scrollbar-track { background: ${C.s1}; }
          ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 4px; }
          input[type=number]::-webkit-inner-spin-button { opacity: 0.5; }
          input, select, textarea { color-scheme: ${isDark ? "dark" : "light"}; }
        `}</style>

        <Navbar
          user={user} page={page} nav={nav}
          onLogin={() => setLoginOpen(true)} onLogout={() => setUser(null)}
          isDark={isDark} onToggleTheme={() => setIsDark((d) => !d)}
        />

        <div style={{ maxWidth: 1140, margin: "0 auto", padding: "0 24px" }}>
          {page === "home" && <HomePage articles={articles} nav={nav} user={user} onLogin={() => setLoginOpen(true)} />}
          {page === "articles" && <ArticlesPage articles={articles} nav={nav} user={user} />}
          {page === "article" && <ArticleDetail article={articles.find((a) => a.id === articleId)} user={user} nav={nav} onLogin={() => setLoginOpen(true)} />}
          {page === "portfolio" && <PortfolioPage user={user} positions={positions} setPositions={setPositions} onLogin={() => setLoginOpen(true)} />}
          {page === "admin" && user?.admin && <AdminPage articles={articles} setArticles={setArticles} nav={nav} setEditing={setEditingArticle} />}
          {page === "editor" && user?.admin && <ArticleEditor article={editingArticle} articles={articles} setArticles={setArticles} nav={nav} />}
        </div>

        {loginOpen && (
          <LoginModal
            onClose={() => setLoginOpen(false)}
            onLogin={(type) => {
              setUser(type === "premium" ? { name: "Vojta S.", premium: true, admin: true } : { name: "Čtenář", premium: false, admin: false });
              setLoginOpen(false);
            }}
          />
        )}
      </div>
    </ThemeCtx.Provider>
  );
}
