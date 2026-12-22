(function () {
  const OA = window.OA;
  const DEFAULT_REF_PRICES = { AAPL: 200, SPY: 520, TSLA: 240, MSFT: 410, NVDA: 125 };
  let decayTimer = null;

  const state = {
    lang: localStorage.getItem("oa_lang") || "es",
    theme: localStorage.getItem("oa_theme") || "dark",
    route: "dashboard",
    sidebarOpen: false,
    authenticated: false,
    authTab: "login",
    profile: null,
    completedLessons: [],
    customLessons: [],
    attempts: [],
    trades: [],
    posts: [],
    sessions: [],
    // Module local UI states
    academyLevel: "all",
    learningTab: "lessons",
    activeLessonId: "b-01",
    glossaryQuery: "",
    quizSelected: null,
    quizFeedback: null,
    sim: {
      symbol: "AAPL",
      spot: 200,
      optionType: "CALL",
      side: "BUY",
      strike: 200,
      expiry: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      premium: 5,
      contracts: 1,
      whatIfSpot: 210,
      showChain: true,
      dte: 30,
      iv: 28
    },
    lab: {
      preset: "bull_call_spread",
      comparePreset: "none",
      spot: 200,
      dte: 30,
      iv: 28,
      legs: OA.Math.STRATEGY_PRESETS.bull_call_spread.buildLegs(200)
    },
    exam: {
      level: "beginner",
      answers: {},
      lastResult: null
    },
    commGroup: "all",
    inviteInput: "",
    unlockedPrivateGroup: false,
    adminTab: "users",
    adminData: { users: [], totalCompletions: 0, totalTrades: 0 }
  };

  function t() {
    return OA.I18N[state.lang] || OA.I18N.es;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toast(msg) {
    const root = document.getElementById("toast-root");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem("oa_theme", state.theme);
  }

  function applyLang() {
    document.documentElement.setAttribute("lang", state.lang);
    localStorage.setItem("oa_lang", state.lang);
  }

  function allLessons() {
    const customMapped = (state.customLessons || []).map((c) => ({
      id: c.id,
      level: c.level,
      order: c.order_index || 100,
      durationMin: c.duration_min || 15,
      title_es: c.title_es,
      title_en: c.title_en,
      summary_es: c.summary_es,
      summary_en: c.summary_en,
      objectives_es: [c.summary_es],
      objectives_en: [c.summary_en],
      body_es: [c.body_es],
      body_en: [c.body_en],
      example_es: c.summary_es,
      example_en: c.summary_en,
      terms: [],
      diagramType: "multiplier",
      quiz: null
    }));
    return [...OA.LESSONS, ...customMapped];
  }

  async function loadAuthenticatedSession(userId) {
    const data = await OA.Backend.fetchUserData(userId);
    state.profile = data.profile;
    state.completedLessons = data.completedLessons || [];
    state.customLessons = data.customLessons || [];
    state.attempts = data.attempts || [];
    state.trades = data.trades || [];
    state.posts = data.posts || [];
    state.sessions = data.sessions || [];
    if (data.profile.preferred_lang) {
      state.lang = data.profile.preferred_lang;
      applyLang();
    }
    if (data.profile.preferred_theme) {
      state.theme = data.profile.preferred_theme;
      applyTheme();
    }
    state.authenticated = true;
    if (["admin", "instructor"].includes(state.profile.role)) {
      state.adminData = await OA.Backend.fetchAdminMetrics();
    }
  }

  async function enterDemoMode(role = "student") {
    const data = await OA.Backend.fetchUserData("demo");
    state.profile = { ...data.profile, role };
    if (role === "admin") state.profile.plan = "community";
    if (role === "instructor") state.profile.plan = "community";
    state.completedLessons = data.completedLessons || [];
    state.customLessons = data.customLessons || [];
    state.attempts = data.attempts || [];
    state.trades = data.trades || [];
    state.posts = data.posts || [];
    state.sessions = data.sessions || [];
    state.authenticated = true;
    if (["admin", "instructor"].includes(role)) {
      state.adminData = await OA.Backend.fetchAdminMetrics();
    }
    render();
  }

  function render() {
    applyTheme();
    applyLang();
    const root = document.getElementById("app-root");
    if (!state.authenticated) {
      root.innerHTML = renderAuthView();
      bindAuthEvents();
      return;
    }
    root.innerHTML = renderAppShell();
    bindShellEvents();
    bindModuleEvents();
  }

  // ==================== AUTH VIEW ====================
  function renderAuthView() {
    const tr = t();
    const isSupa = OA.Backend.getMode() === "supabase";
    const refParam = new URLSearchParams(window.location.search).get("ref") || "";

    return `
      <div class="auth-shell">
        <div class="auth-hero">
          <div class="auth-hero-top">
            <div class="brand-lockup">
              <img src="./assets/logo.svg" alt="Options Academy logo" />
              <div>
                <div class="brand-title">OPTIONS ACADEMY</div>
                <div class="brand-subtitle">${esc(tr.brandSub)}</div>
              </div>
            </div>
            <div class="lang-switch">
              <button data-set-lang="es" class="${state.lang === "es" ? "active" : ""}">ES</button>
              <button data-set-lang="en" class="${state.lang === "en" ? "active" : ""}">EN</button>
            </div>
          </div>

          <div class="auth-hero-body">
            <span class="pill pill-cyan" style="margin-bottom:14px;">${esc(tr.demoDataBadge)}</span>
            <h1>${tr.auth.heroTitle}</h1>
            <p>${esc(tr.auth.heroDesc)}</p>
            <div class="auth-feature-grid">
              <div class="auth-feature-item">
                <strong>${esc(tr.auth.f1Title)}</strong>
                <span>${esc(tr.auth.f1Desc)}</span>
              </div>
              <div class="auth-feature-item">
                <strong>${esc(tr.auth.f2Title)}</strong>
                <span>${esc(tr.auth.f2Desc)}</span>
              </div>
              <div class="auth-feature-item">
                <strong>${esc(tr.auth.f3Title)}</strong>
                <span>${esc(tr.auth.f3Desc)}</span>
              </div>
              <div class="auth-feature-item">
                <strong>${esc(tr.auth.f4Title)}</strong>
                <span>${esc(tr.auth.f4Desc)}</span>
              </div>
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:0.8rem;color:#94a3b8;">
            <span>${isSupa ? "● " + esc(tr.simModeSupabase) : "○ " + esc(tr.simModeLocal)}</span>
            <button id="open-supa-modal-btn" class="btn btn-sm">${esc(tr.connectSupabase)}</button>
          </div>
        </div>

        <div class="auth-panel">
          <div class="auth-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
              <div class="brand-lockup">
                <img src="./assets/logo.svg" alt="Logo" />
                <div>
                  <div class="brand-title">OPTIONS ACADEMY</div>
                  <div class="brand-subtitle">${isSupa ? esc(tr.simModeSupabase) : esc(tr.simModeLocal)}</div>
                </div>
              </div>
              <button id="auth-supa-btn" class="btn btn-sm">${isSupa ? "Supabase ✓" : "Supabase"}</button>
            </div>

            <div class="auth-tabs">
              <button class="auth-tab ${state.authTab === "login" ? "active" : ""}" data-auth-tab="login">${esc(tr.auth.tabLogin)}</button>
              <button class="auth-tab ${state.authTab === "register" ? "active" : ""}" data-auth-tab="register">${esc(tr.auth.tabRegister)}</button>
            </div>

            <form id="auth-form">
              ${state.authTab === "register" ? `
                <div class="form-group">
                  <label>${esc(tr.auth.fullName)}</label>
                  <input class="input" type="text" id="auth-name" required placeholder="Alex Rivera" />
                </div>
              ` : ""}
              <div class="form-group">
                <label>${esc(tr.auth.email)}</label>
                <input class="input" type="email" id="auth-email" required placeholder="student@optionsacademy.edu" />
              </div>
              <div class="form-group">
                <label>${esc(tr.auth.password)}</label>
                <input class="input" type="password" id="auth-password" required minlength="6" placeholder="••••••••" />
              </div>
              ${state.authTab === "register" ? `
                <div class="form-group">
                  <label>${esc(tr.auth.referralOpt)}</label>
                  <input class="input" type="text" id="auth-ref" value="${esc(refParam)}" placeholder="OA2026..." />
                </div>
                <label style="display:flex;gap:8px;align-items:flex-start;font-size:0.78rem;color:#cbd5e1;margin-bottom:14px;cursor:pointer;">
                  <input type="checkbox" id="auth-gdpr" required style="margin-top:3px;" />
                  <span>${esc(tr.auth.acceptGdpr)}</span>
                </label>
              ` : ""}
              <button type="submit" class="btn btn-primary" style="width:100%;" ${!isSupa ? "title='Conecta Supabase o usa Modo Demo debajo'" : ""}>
                ${state.authTab === "login" ? esc(tr.auth.btnLogin) : esc(tr.auth.btnRegister)}
              </button>
            </form>

            <div style="margin:18px 0;border-top:1px solid rgba(148,163,184,0.18);padding-top:16px;">
              <div style="font-size:0.78rem;color:#94a3b8;margin-bottom:8px;">${esc(tr.auth.demoRoleLabel)}</div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
                <button class="btn btn-sm" data-demo-role="student">${esc(tr.auth.roleStudent)}</button>
                <button class="btn btn-sm" data-demo-role="instructor">${esc(tr.auth.roleInstructor)}</button>
                <button class="btn btn-sm" data-demo-role="admin">${esc(tr.auth.roleAdmin)}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function bindAuthEvents() {
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.getAttribute("data-set-lang");
        render();
      });
    });
    document.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.authTab = btn.getAttribute("data-auth-tab");
        render();
      });
    });
    document.querySelectorAll("[data-demo-role]").forEach((btn) => {
      btn.addEventListener("click", () => enterDemoMode(btn.getAttribute("data-demo-role")));
    });
    const supaBtns = [document.getElementById("open-supa-modal-btn"), document.getElementById("auth-supa-btn")];
    supaBtns.forEach((b) => b && b.addEventListener("click", openSupabaseModal));

    const form = document.getElementById("auth-form");
    form &&
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (OA.Backend.getMode() !== "supabase") {
          toast(state.lang === "es" ? "Conecta tu proyecto Supabase o entra en Modo Demo." : "Connect Supabase first or use Demo Mode.");
          openSupabaseModal();
          return;
        }
        const email = document.getElementById("auth-email").value.trim();
        const password = document.getElementById("auth-password").value;
        try {
          if (state.authTab === "login") {
            const data = await OA.Backend.signIn(email, password);
            await loadAuthenticatedSession(data.user.id);
            render();
          } else {
            const fullName = document.getElementById("auth-name").value.trim();
            const referredBy = document.getElementById("auth-ref").value.trim();
            const res = await OA.Backend.signUp({
              email,
              password,
              fullName,
              preferredLang: state.lang,
              referredBy
            });
            if (res.session && res.user) {
              await loadAuthenticatedSession(res.user.id);
              render();
            } else {
              toast(state.lang === "es" ? "Cuenta creada. Revisa tu correo para confirmar y luego inicia sesión." : "Account created. Check email to confirm, then sign in.");
              state.authTab = "login";
              render();
            }
          }
        } catch (err) {
          toast(err.message || "Auth error");
        }
      });
  }

  // ==================== MAIN APP SHELL ====================
  function renderAppShell() {
    const tr = t();
    const isStaff = state.profile && ["admin", "instructor"].includes(state.profile.role);
    const isSupa = OA.Backend.getMode() === "supabase";

    const navCore = [
      { id: "dashboard", num: "01", label: tr.nav.dashboard },
      { id: "academy", num: "02", label: tr.nav.academy },
      { id: "learning", num: "03", label: tr.nav.learning },
      { id: "simulator", num: "04", label: tr.nav.simulator },
      { id: "strategyLab", num: "05", label: tr.nav.strategyLab },
      { id: "assessments", num: "06", label: tr.nav.assessments }
    ];
    const navSecondary = [
      { id: "community", num: "07", label: tr.nav.community },
      { id: "account", num: "08", label: tr.nav.account }
    ];
    if (isStaff) {
      navSecondary.push({ id: "admin", num: "ADM", label: tr.nav.admin });
    }

    return `
      <div class="app-shell">
        <div class="sidebar-backdrop ${state.sidebarOpen ? "open" : ""}" id="sidebar-backdrop"></div>
        <aside class="sidebar ${state.sidebarOpen ? "open" : ""}">
          <div class="sidebar-header">
            <div class="brand-lockup">
              <img src="./assets/logo.svg" alt="Options Academy" />
              <div>
                <div class="brand-title">OPTIONS ACADEMY</div>
                <div class="brand-subtitle">${esc(tr.brandSub)}</div>
              </div>
            </div>
          </div>

          <nav class="sidebar-nav">
            <div class="nav-section-label">${esc(tr.nav.sectionCore)}</div>
            ${navCore
              .map(
                (item) => `
              <button class="nav-item ${state.route === item.id ? "active" : ""}" data-nav="${item.id}">
                <span class="nav-item-left"><span class="nav-num">${item.num}</span> ${esc(item.label)}</span>
              </button>`
              )
              .join("")}
            <div class="nav-section-label">${esc(tr.nav.sectionAccount)}</div>
            ${navSecondary
              .map(
                (item) => `
              <button class="nav-item ${state.route === item.id ? "active" : ""}" data-nav="${item.id}">
                <span class="nav-item-left"><span class="nav-num">${item.num}</span> ${esc(item.label)}</span>
              </button>`
              )
              .join("")}
          </nav>

          <div class="sidebar-footer">
            <div style="font-size:0.8rem;color:#cbd5e1;">
              <strong>${esc(state.profile.full_name || state.profile.email)}</strong><br/>
              <span style="color:#94a3b8;text-transform:uppercase;font-size:0.72rem;">${esc(state.profile.role)} · ${esc(state.profile.plan)}</span>
            </div>
            <div style="display:flex;gap:8px;">
              <button id="sidebar-supa-btn" class="btn btn-sm" style="flex:1;background:rgba(15,23,42,0.8);color:#cbd5e1;border-color:rgba(148,163,184,0.22);">
                ${isSupa ? "Supabase ✓" : tr.connectSupabase}
              </button>
              <button id="logout-btn" class="btn btn-sm btn-danger">${esc(tr.logout)}</button>
            </div>
          </div>
        </aside>

        <div class="main-area">
          <header class="topbar">
            <div class="topbar-left">
              <button class="menu-toggle" id="menu-toggle-btn">☰</button>
              <span class="pill ${isSupa ? "pill-green" : "pill-gold"}">${isSupa ? esc(tr.simModeSupabase) : esc(tr.simModeLocal)}</span>
              <span class="pill pill-cyan">${esc(tr.demoDataBadge)}</span>
            </div>
            <div class="topbar-right">
              <button id="theme-toggle-btn" class="btn btn-sm" title="Theme">
                ${state.theme === "dark" ? "☀ " + esc(tr.lightMode) : "☾ " + esc(tr.darkMode)}
              </button>
              <div class="lang-switch">
                <button data-set-lang="es" class="${state.lang === "es" ? "active" : ""}">ES</button>
                <button data-set-lang="en" class="${state.lang === "en" ? "active" : ""}">EN</button>
              </div>
            </div>
          </header>

          <main class="content-wrap">
            ${renderCurrentRoute()}
          </main>

          <footer class="app-footer">
            <span>${esc(tr.footer.disclaimer)}</span>
            <span class="mono">OPTIONS ACADEMY · 2026</span>
          </footer>
        </div>

        <nav class="mobile-bottom-nav" aria-label="Mobile Navigation">
          <button data-nav="dashboard" class="${state.route === "dashboard" ? "active" : ""}"><span>🏠</span><span>Inicio</span></button>
          <button data-nav="learning" class="${state.route === "learning" ? "active" : ""}"><span>📘</span><span>Aula</span></button>
          <button data-nav="simulator" class="${state.route === "simulator" ? "active" : ""}"><span>⚡</span><span>Simulador</span></button>
          <button data-nav="strategyLab" class="${state.route === "strategyLab" ? "active" : ""}"><span>📈</span><span>Strategy</span></button>
          <button data-nav="account" class="${state.route === "account" ? "active" : ""}"><span>👤</span><span>Cuenta</span></button>
        </nav>
      </div>
    `;
  }

  function renderCurrentRoute() {
    switch (state.route) {
      case "dashboard":
        return renderDashboard();
      case "academy":
        return renderAcademy();
      case "learning":
        return renderLearningCenter();
      case "simulator":
        return renderSimulator();
      case "strategyLab":
        return renderStrategyLab();
      case "assessments":
        return renderAssessments();
      case "community":
        return renderCommunity();
      case "account":
        return renderAccount();
      case "admin":
        return renderAdminPanel();
      default:
        return renderDashboard();
    }
  }

  // ==================== 01. DASHBOARD ====================
  function renderDashboard() {
    const tr = t();
    const lessons = allLessons();
    const completedCount = state.completedLessons.length;
    const pct = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;
    const nextLesson = lessons.find((l) => !state.completedLessons.includes(l.id)) || lessons[0];
    const levelLabel =
      state.profile.level === "advanced"
        ? tr.academy.advanced
        : state.profile.level === "intermediate"
        ? tr.academy.intermediate
        : tr.academy.beginner;

    return `
      <div class="hero-banner">
        <div>
          <span class="pill pill-gold" style="margin-bottom:8px;">${esc(levelLabel)}</span>
          <h1 style="margin:4px 0 6px;font-size:1.65rem;">${esc(tr.dashboard.welcome)} ${esc(state.profile.full_name || "")}</h1>
          <p style="margin:0;color:var(--text-secondary);max-width:620px;">${esc(tr.dashboard.subtitle)}</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" data-open-lesson="${esc(nextLesson.id)}">${esc(tr.dashboard.continueBtn)}</button>
          <button class="btn" data-nav="simulator">${esc(tr.dashboard.directSim)}</button>
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:20px;">
        <div class="card">
          <div style="font-size:0.8rem;color:var(--text-secondary);">${esc(tr.dashboard.completedLessons)}</div>
          <div class="kpi-value">${completedCount} <span style="font-size:1rem;color:var(--text-muted);">/ ${lessons.length}</span></div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="card">
          <div style="font-size:0.8rem;color:var(--text-secondary);">${esc(tr.dashboard.courseProgress)}</div>
          <div class="kpi-value" style="color:var(--cyan-400);">${pct}%</div>
          <div style="font-size:0.8rem;color:var(--text-secondary);">${esc(tr.dashboard.keepGoing)}</div>
        </div>
        <div class="card">
          <div style="font-size:0.8rem;color:var(--text-secondary);">${esc(tr.dashboard.currentLevel)}</div>
          <div class="kpi-value" style="font-size:1.35rem;text-transform:capitalize;">${esc(state.profile.level)}</div>
          <span class="pill pill-blue">${esc(state.profile.plan.toUpperCase())}</span>
        </div>
        <div class="card">
          <div style="font-size:0.8rem;color:var(--text-secondary);">${esc(tr.dashboard.virtualBalance)}</div>
          <div class="kpi-value mono" style="color:var(--gold-400);">$${Number(state.profile.virtual_balance || 10000).toLocaleString()}</div>
          <span style="font-size:0.75rem;color:var(--text-muted);">Paper-trading USD</span>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${esc(tr.dashboard.continueLearning)}</h2>
              <p class="card-sub">${esc(state.lang === "es" ? nextLesson.title_es : nextLesson.title_en)}</p>
            </div>
            <span class="pill pill-cyan">${nextLesson.durationMin} min</span>
          </div>
          <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:16px;">
            ${esc(state.lang === "es" ? nextLesson.summary_es : nextLesson.summary_en)}
          </p>
          <button class="btn btn-primary btn-sm" data-open-lesson="${esc(nextLesson.id)}">${esc(tr.dashboard.continueBtn)}</button>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${esc(tr.dashboard.upcomingClasses)}</h2>
              <p class="card-sub">${esc(tr.dashboard.recommendations)}</p>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${state.sessions.slice(0, 3).map((s) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;border-radius:10px;background:var(--bg-surface-2);border:1px solid var(--border-color);">
                <div>
                  <div style="font-size:0.86rem;font-weight:600;">${esc(state.lang === "es" ? s.title_es : s.title_en)}</div>
                  <div style="font-size:0.76rem;color:var(--text-secondary);">${esc(s.instructor_name)} · ${new Date(s.scheduled_at).toLocaleDateString()}</div>
                </div>
                <span class="pill pill-gold">${esc(s.tier_required)}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title" style="margin-bottom:14px;">${esc(tr.dashboard.exploreModules)}</h2>
        <div class="grid-4">
          ${[
            { id: "academy", title: tr.nav.academy, desc: state.lang === "es" ? "3 niveles y temario" : "3 levels & syllabus" },
            { id: "simulator", title: tr.nav.simulator, desc: state.lang === "es" ? "Práctica sin riesgo" : "Risk-free paper trades" },
            { id: "strategyLab", title: tr.nav.strategyLab, desc: state.lang === "es" ? "Curvas y vencimiento" : "Payoff & pre-expiry" },
            { id: "community", title: tr.nav.community, desc: state.lang === "es" ? "Grupos y talleres" : "Groups & workshops" }
          ]
            .map(
              (m) => `
            <div style="padding:14px;border-radius:12px;background:var(--bg-surface-2);border:1px solid var(--border-color);display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div style="font-weight:700;">${esc(m.title)}</div>
                <div style="font-size:0.8rem;color:var(--text-secondary);">${esc(m.desc)}</div>
              </div>
              <button class="btn btn-sm" data-nav="${m.id}">${esc(tr.dashboard.exploreBtn)}</button>
            </div>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  // ==================== 02. ACADEMY ====================
  function renderAcademy() {
    const tr = t();
    const lessons = allLessons();
    const filteredLevels =
      state.academyLevel === "all" ? OA.LEVELS : OA.LEVELS.filter((lv) => lv.id === state.academyLevel);

    return `
      <div class="card-header" style="margin-bottom:16px;flex-wrap:wrap;">
        <div>
          <h1 style="margin:0;font-size:1.5rem;">${esc(tr.academy.title)}</h1>
          <p class="card-sub">${esc(tr.academy.subtitle)}</p>
        </div>
        <div class="tabs-row" style="margin:0;">
          ${["all", "beginner", "intermediate", "advanced"]
            .map(
              (lv) => `
            <button class="tab-btn ${state.academyLevel === lv ? "active" : ""}" data-acad-level="${lv}">
              ${esc(lv === "all" ? tr.academy.allLevels : tr.academy[lv])}
            </button>`
            )
            .join("")}
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:20px;">
        ${filteredLevels
          .map((lv) => {
            const lvLessons = lessons.filter((l) => l.level === lv.id);
            const doneCount = lvLessons.filter((l) => state.completedLessons.includes(l.id)).length;
            const pct = lvLessons.length ? Math.round((doneCount / lvLessons.length) * 100) : 0;
            const syllabus = state.lang === "es" ? lv.syllabus_es : lv.syllabus_en;
            return `
              <div class="card">
                <div class="card-header" style="flex-wrap:wrap;">
                  <div>
                    <span class="pill pill-cyan">${lv.num}</span>
                    <h2 class="card-title" style="margin-top:8px;">${esc(state.lang === "es" ? lv.name_es : lv.name_en)}</h2>
                    <p class="card-sub">${esc(state.lang === "es" ? lv.desc_es : lv.desc_en)}</p>
                  </div>
                  <div style="display:flex;gap:8px;align-items:center;">
                    <span class="pill pill-gold">${doneCount}/${lvLessons.length} ${esc(tr.academy.lessonsCount)} (${pct}%)</span>
                    <button class="btn btn-sm" data-go-exam="${lv.id}">${esc(tr.academy.takeExam)}</button>
                  </div>
                </div>

                <div class="grid-2" style="margin-top:10px;">
                  <div>
                    <div style="font-size:0.78rem;font-weight:700;text-transform:uppercase;color:var(--text-secondary);margin-bottom:8px;">
                      ${esc(tr.academy.objectives)}
                    </div>
                    <ul style="margin:0;padding-left:18px;font-size:0.86rem;color:var(--text-secondary);">
                      ${syllabus.map((item) => `<li style="margin-bottom:4px;">${esc(item)}</li>`).join("")}
                    </ul>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:8px;">
                    ${lvLessons
                      .map((ls) => {
                        const isDone = state.completedLessons.includes(ls.id);
                        return `
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:var(--bg-surface-2);border:1px solid var(--border-color);">
                            <div>
                              <div style="font-size:0.86rem;font-weight:600;">${esc(state.lang === "es" ? ls.title_es : ls.title_en)}</div>
                              <div style="font-size:0.75rem;color:var(--text-secondary);">${ls.durationMin} min · ${isDone ? esc(tr.academy.completed) : esc(tr.academy.pending)}</div>
                            </div>
                            <button class="btn btn-sm btn-primary" data-open-lesson="${esc(ls.id)}">${esc(tr.academy.openInClassroom)}</button>
                          </div>`;
                      })
                      .join("")}
                  </div>
                </div>
              </div>`;
          })
          .join("")}
      </div>
    `;
  }

  // ==================== 03. LEARNING CENTER ====================
  function renderLearningCenter() {
    const tr = t();
    const lessons = allLessons();
    const current = lessons.find((l) => l.id === state.activeLessonId) || lessons[0];
    const isDone = state.completedLessons.includes(current.id);
    const isEs = state.lang === "es";

    if (state.learningTab === "glossary") {
      const q = state.glossaryQuery.trim().toLowerCase();
      const items = OA.GLOSSARY.filter(
        (g) =>
          !q ||
          g.es.toLowerCase().includes(q) ||
          g.en.toLowerCase().includes(q) ||
          g.def_es.toLowerCase().includes(q) ||
          g.def_en.toLowerCase().includes(q)
      );

      return `
        <div class="card-header" style="flex-wrap:wrap;">
          <div>
            <h1 style="margin:0;font-size:1.5rem;">${esc(tr.learning.title)}</h1>
          </div>
          <div class="tabs-row" style="margin:0;">
            <button class="tab-btn" data-learn-tab="lessons">${esc(tr.learning.tabLessons)}</button>
            <button class="tab-btn active" data-learn-tab="glossary">${esc(tr.learning.tabGlossary)}</button>
          </div>
        </div>
        <div class="card">
          <div class="form-group">
            <input class="input" id="glossary-search" value="${esc(state.glossaryQuery)}" placeholder="${esc(tr.learning.searchGlossary)}" />
          </div>
          <div class="grid-2">
            ${items
              .map(
                (g) => `
              <div style="padding:14px;border-radius:12px;background:var(--bg-surface-2);border:1px solid var(--border-color);">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:6px;">
                  <strong style="color:var(--cyan-400);">${esc(isEs ? g.es : g.en)}</strong>
                  <span class="pill">${esc(isEs ? g.en : g.es)}</span>
                </div>
                <p style="margin:0;font-size:0.85rem;color:var(--text-secondary);">${esc(isEs ? g.def_es : g.def_en)}</p>
              </div>`
              )
              .join("")}
          </div>
        </div>
      `;
    }

    const objectives = isEs ? current.objectives_es : current.objectives_en;
    const paragraphs = isEs ? current.body_es : current.body_en;

    return `
      <div class="card-header" style="flex-wrap:wrap;">
        <h1 style="margin:0;font-size:1.5rem;">${esc(tr.learning.title)}</h1>
        <div class="tabs-row" style="margin:0;">
          <button class="tab-btn active" data-learn-tab="lessons">${esc(tr.learning.tabLessons)}</button>
          <button class="tab-btn" data-learn-tab="glossary">${esc(tr.learning.tabGlossary)}</button>
        </div>
      </div>

      <div class="lesson-layout">
        <div class="card" style="padding:14px;">
          ${lessons
            .map((ls) => {
              const done = state.completedLessons.includes(ls.id);
              return `
                <button class="lesson-list-item ${ls.id === current.id ? "active" : ""}" data-select-lesson="${esc(ls.id)}">
                  <div>
                    <div style="font-size:0.8rem;font-weight:700;">${esc(isEs ? ls.title_es : ls.title_en)}</div>
                    <div style="font-size:0.72rem;color:var(--text-secondary);text-transform:uppercase;">${esc(ls.level)} · ${ls.durationMin}m</div>
                  </div>
                  <span>${done ? "✓" : "○"}</span>
                </button>`;
            })
            .join("")}
        </div>

        <div class="card">
          <div class="card-header" style="flex-wrap:wrap;">
            <div>
              <span class="pill pill-blue" style="text-transform:uppercase;">${esc(current.level)}</span>
              <h2 style="margin:8px 0 4px;">${esc(isEs ? current.title_es : current.title_en)}</h2>
              <p class="card-sub">${esc(isEs ? current.summary_es : current.summary_en)}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button id="download-lesson-btn" class="btn btn-sm">${esc(tr.learning.downloadNotes)}</button>
              <button id="toggle-lesson-btn" class="btn btn-sm ${isDone ? "btn-gold" : "btn-primary"}">
                ${isDone ? "✓ " + esc(tr.learning.completedBadge) : esc(tr.learning.markComplete)}
              </button>
            </div>
          </div>

          <div style="padding:12px;border-radius:10px;background:var(--bg-surface-2);border:1px solid var(--border-color);margin-bottom:16px;">
            <strong style="font-size:0.84rem;color:var(--cyan-400);">${esc(tr.academy.objectives)}</strong>
            <ul style="margin:6px 0 0;padding-left:18px;font-size:0.86rem;">
              ${objectives.map((o) => `<li>${esc(o)}</li>`).join("")}
            </ul>
          </div>

          ${paragraphs.map((p) => `<p style="font-size:0.95rem;margin-bottom:12px;">${esc(p)}</p>`).join("")}

          <div class="lesson-diagram">
            ${OA.Charts.renderLessonDiagram(current.diagramType, state.lang)}
          </div>

          <div class="notice notice-info" style="margin-bottom:16px;">
            <div>
              <strong>${esc(tr.learning.workedExample)}:</strong>
              <span>${esc(isEs ? current.example_es : current.example_en)}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${
                current.level === "beginner"
                  ? `<button class="btn btn-sm btn-primary" data-practice-sim="${esc(current.id)}">${esc(tr.learning.practiceInSim)}</button>`
                  : `<button class="btn btn-sm btn-primary" data-practice-lab="${esc(current.id)}">${esc(tr.learning.practiceInLab)}</button>`
              }
            </div>
          </div>

          ${
            current.terms && current.terms.length
              ? `<div style="margin-bottom:18px;">
                  <div style="font-size:0.8rem;font-weight:700;color:var(--text-secondary);margin-bottom:6px;">${esc(tr.learning.bilingualTerms)}</div>
                  ${current.terms.map(([esTerm, enTerm]) => `<span class="term-chip"><strong>${esc(esTerm)}</strong> ↔ <span>${esc(enTerm)}</span></span>`).join("")}
                </div>`
              : ""
          }

          ${
            current.quiz
              ? `<div style="padding:16px;border-radius:12px;background:var(--bg-surface-2);border:1px solid var(--border-strong);">
                  <div style="font-size:0.8rem;font-weight:700;color:var(--gold-400);margin-bottom:6px;">${esc(tr.learning.quickCheck)}</div>
                  <div style="font-weight:600;margin-bottom:10px;">${esc(isEs ? current.quiz.q_es : current.quiz.q_en)}</div>
                  <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
                    ${(isEs ? current.quiz.options_es : current.quiz.options_en)
                      .map(
                        (opt, idx) => `
                      <label style="display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:8px;border:1px solid var(--border-color);cursor:pointer;">
                        <input type="radio" name="lesson-quiz" value="${idx}" ${state.quizSelected === idx ? "checked" : ""} />
                        <span>${esc(opt)}</span>
                      </label>`
                      )
                      .join("")}
                  </div>
                  <button id="check-lesson-quiz-btn" class="btn btn-primary btn-sm">${esc(tr.learning.checkBtn)}</button>
                  ${
                    state.quizFeedback
                      ? `<div class="notice ${state.quizFeedback.ok ? "notice-info" : "notice-warn"}" style="margin-top:10px;">
                          <span><strong>${state.quizFeedback.ok ? esc(tr.learning.correctMsg) : esc(tr.learning.wrongMsg)}</strong> ${esc(state.quizFeedback.text)}</span>
                        </div>`
                      : ""
                  }
                </div>`
              : ""
          }
        </div>
      </div>
    `;
  }

  // ==================== 04. TRADING SIMULATOR ====================
  function renderSimulator() {
    const tr = t();
    const s = state.sim;
    const totalValue = +(s.premium * 100 * s.contracts).toFixed(2);
    const be = s.optionType === "CALL" ? +(s.strike + s.premium).toFixed(2) : +(s.strike - s.premium).toFixed(2);
    const projectedPnl = OA.Math.singleLegExpirationPnl({
      type: s.optionType,
      side: s.side,
      strike: s.strike,
      premium: s.premium,
      contracts: s.contracts,
      spotAtExpiry: s.whatIfSpot
    });

    const legs = [
      {
        kind: "OPTION",
        type: s.optionType,
        side: s.side,
        strike: s.strike,
        premium: s.premium,
        contracts: s.contracts
      }
    ];
    const analysis = OA.Math.analyzeStrategy(legs, s.spot, { dte: s.dte, iv: s.iv / 100 });
    const contractGreeks = OA.Math.bsGreeks({
      spot: s.spot,
      strike: s.strike,
      dte: s.dte,
      iv: s.iv / 100,
      type: s.optionType
    });
    const chainRows = s.showChain ? OA.Math.generateDemoChain({ spot: s.spot, dte: s.dte, iv: s.iv / 100 }) : [];

    return `
      <div class="notice notice-warn" style="margin-bottom:18px;">
        <span>⚠ ${esc(tr.simulator.warning)}</span>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="sim-toggle-chain-btn" class="btn btn-sm">${esc(tr.simulator.toggleChain)}</button>
          <button id="sim-reset-btn" class="btn btn-sm">${esc(tr.simulator.resetBalance)}</button>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        <div class="card">
          <div class="card-header">
            <div>
              <h1 class="card-title">${esc(tr.simulator.title)}</h1>
              <p class="card-sub">${esc(tr.dashboard.virtualBalance)}: <strong class="mono" style="color:var(--gold-400);">$${Number(state.profile.virtual_balance || 10000).toLocaleString()}</strong></p>
            </div>
            <span class="pill pill-cyan">DEMO</span>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label>${esc(tr.simulator.symbol)}</label>
              <select class="select" id="sim-symbol">
                ${Object.keys(DEFAULT_REF_PRICES)
                  .map((sym) => `<option value="${sym}" ${s.symbol === sym ? "selected" : ""}>${sym} (Demo $${DEFAULT_REF_PRICES[sym]})</option>`)
                  .join("")}
              </select>
            </div>
            <div class="form-group">
              <label>${esc(tr.simulator.spotPrice)}</label>
              <input class="input mono" type="number" step="0.5" id="sim-spot" value="${s.spot}" />
            </div>
            <div class="form-group">
              <label>${esc(tr.simulator.optionType)}</label>
              <select class="select" id="sim-type">
                <option value="CALL" ${s.optionType === "CALL" ? "selected" : ""}>CALL</option>
                <option value="PUT" ${s.optionType === "PUT" ? "selected" : ""}>PUT</option>
              </select>
            </div>
            <div class="form-group">
              <label>${esc(tr.simulator.side)}</label>
              <select class="select" id="sim-side">
                <option value="BUY" ${s.side === "BUY" ? "selected" : ""}>${esc(tr.simulator.buy)}</option>
                <option value="SELL" ${s.side === "SELL" ? "selected" : ""}>${esc(tr.simulator.sell)}</option>
              </select>
            </div>
            <div class="form-group">
              <label>${esc(tr.simulator.strike)}</label>
              <input class="input mono" type="number" step="1" id="sim-strike" value="${s.strike}" />
            </div>
            <div class="form-group">
              <label>${esc(tr.simulator.premium)}</label>
              <input class="input mono" type="number" step="0.1" min="0.05" id="sim-premium" value="${s.premium}" />
            </div>
            <div class="form-group">
              <label>${esc(tr.simulator.contracts)}</label>
              <input class="input mono" type="number" min="1" max="50" id="sim-contracts" value="${s.contracts}" />
            </div>
            <div class="form-group">
              <label>${esc(tr.simulator.expiry)}</label>
              <input class="input" type="date" id="sim-expiry" value="${esc(s.expiry)}" />
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0 12px;padding:12px;border-radius:10px;background:var(--bg-surface-2);border:1px solid var(--border-color);">
            <div>
              <div style="font-size:0.75rem;color:var(--text-secondary);">${esc(tr.simulator.costCredit)}</div>
              <div class="mono" style="font-size:1.2rem;font-weight:700;">${s.side === "BUY" ? "-" : "+"}$${totalValue.toLocaleString()}</div>
            </div>
            <div>
              <div style="font-size:0.75rem;color:var(--text-secondary);">${esc(tr.simulator.breakeven)}</div>
              <div class="mono" style="font-size:1.2rem;font-weight:700;color:var(--cyan-400);">$${be}</div>
            </div>
          </div>

          <div style="font-size:0.75rem;color:var(--text-secondary);margin-bottom:6px;">${esc(tr.simulator.selectedGreeks)} (${s.dte}d, ${s.iv}% IV)</div>
          <div class="greeks-bar" style="margin-top:0;margin-bottom:14px;">
            <div class="greek-chip"><span>Δ Delta</span><strong class="mono">${contractGreeks.delta.toFixed(2)}</strong></div>
            <div class="greek-chip"><span>Γ Gamma</span><strong class="mono">${contractGreeks.gamma.toFixed(3)}</strong></div>
            <div class="greek-chip"><span>Θ Theta</span><strong class="mono negative">${contractGreeks.theta.toFixed(2)}</strong></div>
            <div class="greek-chip"><span>ν Vega</span><strong class="mono">${contractGreeks.vega.toFixed(2)}</strong></div>
          </div>

          <button id="sim-place-btn" class="btn btn-primary" style="width:100%;">${esc(tr.simulator.placeDemoTrade)}</button>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">${esc(tr.simulator.projectedPnl)}</h2>
            <span class="mono ${projectedPnl >= 0 ? "positive" : "negative"}" style="font-size:1.25rem;font-weight:800;">
              ${projectedPnl >= 0 ? "+" : ""}$${projectedPnl.toFixed(2)}
            </span>
          </div>
          <div class="form-group">
            <label>${esc(tr.simulator.whatIfSpot)}: <strong class="mono">$${s.whatIfSpot}</strong></label>
            <input type="range" id="sim-whatif" min="${Math.max(1, Math.round(s.strike * 0.7))}" max="${Math.round(s.strike * 1.3)}" step="1" value="${s.whatIfSpot}" />
          </div>
          <div class="chart-box" id="sim-chart-box">
            ${OA.Charts.renderPayoffChart({
              points: analysis.points,
              spot: s.whatIfSpot,
              breakevens: analysis.breakevens,
              lang: state.lang,
              height: 260
            })}
          </div>
        </div>
      </div>

      ${
        s.showChain
          ? `<div class="card" style="margin-bottom:20px;">
              <div class="card-header">
                <div>
                  <h2 class="card-title">${esc(tr.simulator.chainTitle)}</h2>
                  <p class="card-sub">${esc(tr.simulator.chainHint)}</p>
                </div>
                <span class="pill pill-gold">${esc(s.symbol)} · Spot $${s.spot}</span>
              </div>
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>CALL Δ</th>
                      <th>CALL Θ</th>
                      <th>CALL Bid/Theo</th>
                      <th style="text-align:center;">STRIKE</th>
                      <th>PUT Bid/Theo</th>
                      <th>PUT Δ</th>
                      <th>PUT Θ</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${chainRows
                      .map(
                        (r) => `
                      <tr>
                        <td class="mono">${r.call.delta}</td>
                        <td class="mono negative">${r.call.theta}</td>
                        <td class="chain-row-btn mono" data-pick-chain="CALL" data-pick-strike="${r.strike}" data-pick-prem="${r.call.premium}">
                          <strong style="color:var(--cyan-400);">$${r.call.premium.toFixed(2)}</strong>
                          <span class="pill" style="margin-left:4px;font-size:0.65rem;">${r.call.moneyness}</span>
                        </td>
                        <td class="mono" style="text-align:center;font-weight:800;background:var(--bg-surface-2);">$${r.strike}</td>
                        <td class="chain-row-btn mono" data-pick-chain="PUT" data-pick-strike="${r.strike}" data-pick-prem="${r.put.premium}">
                          <strong style="color:var(--gold-400);">$${r.put.premium.toFixed(2)}</strong>
                          <span class="pill" style="margin-left:4px;font-size:0.65rem;">${r.put.moneyness}</span>
                        </td>
                        <td class="mono">${r.put.delta}</td>
                        <td class="mono negative">${r.put.theta}</td>
                      </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            </div>`
          : ""
      }

      <div class="card">
        <h2 class="card-title" style="margin-bottom:12px;">${esc(tr.simulator.tradeHistory)}</h2>
        ${
          state.trades.length === 0
            ? `<p style="color:var(--text-secondary);">${esc(tr.simulator.emptyTrades)}</p>`
            : `<div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Symbol</th>
                      <th>Contract</th>
                      <th>Qty</th>
                      <th>Premium</th>
                      <th>Status</th>
                      <th>Demo P&L</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${state.trades
                      .map(
                        (trd) => `
                      <tr>
                        <td class="mono"><strong>${esc(trd.symbol)}</strong></td>
                        <td><span class="pill ${trd.side === "BUY" ? "pill-cyan" : "pill-gold"}">${esc(trd.side)} ${esc(trd.option_type)} $${trd.strike}</span> <span style="font-size:0.75rem;color:var(--text-secondary);">${esc(trd.expiry_date)}</span></td>
                        <td class="mono">${trd.contracts}</td>
                        <td class="mono">$${Number(trd.premium).toFixed(2)}</td>
                        <td><span class="pill ${trd.status === "open" ? "pill-blue" : ""}">${esc(trd.status)}</span></td>
                        <td class="mono ${Number(trd.pnl_demo) >= 0 ? "positive" : "negative"}">${Number(trd.pnl_demo) >= 0 ? "+" : ""}$${Number(trd.pnl_demo || 0).toFixed(2)}</td>
                        <td>
                          ${
                            trd.status === "open"
                              ? `<button class="btn btn-sm" data-close-trade="${esc(trd.id)}">${esc(tr.simulator.closeAtSpot)} ($${s.whatIfSpot})</button>`
                              : `<span class="mono" style="font-size:0.76rem;color:var(--text-secondary);">Exit $${trd.exit_spot}</span>`
                          }
                        </td>
                      </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;
  }

  // ==================== 05. STRATEGY LAB ====================
  function renderStrategyLab() {
    const tr = t();
    const lab = state.lab;
    const isEs = state.lang === "es";
    const presetObj = OA.Math.STRATEGY_PRESETS[lab.preset];
    const analysis = OA.Math.analyzeStrategy(lab.legs, lab.spot, { dte: lab.dte, iv: lab.iv / 100 });
    const netGreeks = OA.Math.computeStrategyGreeks(lab.legs, lab.spot, { dte: lab.dte, iv: lab.iv / 100 });

    let comparePoints = null;
    if (lab.comparePreset && lab.comparePreset !== "none" && OA.Math.STRATEGY_PRESETS[lab.comparePreset]) {
      const compLegs = OA.Math.STRATEGY_PRESETS[lab.comparePreset].buildLegs(lab.spot);
      comparePoints = OA.Math.analyzeStrategy(compLegs, lab.spot, { dte: lab.dte, iv: lab.iv / 100 }).points;
    }

    const fmtLimit = (v) =>
      v === Infinity || v === -Infinity ? tr.strategyLab.unlimited : `$${Number(v).toLocaleString()}`;

    return `
      <div class="card-header" style="margin-bottom:14px;flex-wrap:wrap;">
        <div>
          <h1 style="margin:0;font-size:1.5rem;">${esc(tr.strategyLab.title)}</h1>
          <p class="card-sub">${esc(tr.strategyLab.subtitle)}</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <button id="lab-replay-btn" class="btn btn-sm btn-gold">${esc(tr.strategyLab.replayDecay)}</button>
          <span class="pill pill-cyan">Black-Scholes Edu Model</span>
        </div>
      </div>

      <div class="grid-2" style="grid-template-columns:390px 1fr;margin-bottom:20px;">
        <div class="card">
          <div class="form-group">
            <label>${esc(tr.strategyLab.preset)}</label>
            <select class="select" id="lab-preset">
              ${Object.values(OA.Math.STRATEGY_PRESETS)
                .map((p) => `<option value="${p.id}" ${lab.preset === p.id ? "selected" : ""}>${esc(isEs ? p.name_es : p.name_en)}</option>`)
                .join("")}
            </select>
          </div>
          <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:-6px;margin-bottom:14px;">
            ${esc(isEs ? presetObj.desc_es : presetObj.desc_en)}
          </p>

          <div class="form-group">
            <label>${esc(tr.strategyLab.comparePreset)}</label>
            <select class="select" id="lab-compare">
              <option value="none" ${lab.comparePreset === "none" ? "selected" : ""}>${esc(tr.strategyLab.none)}</option>
              ${Object.values(OA.Math.STRATEGY_PRESETS)
                .map((p) => `<option value="${p.id}" ${lab.comparePreset === p.id ? "selected" : ""}>${esc(isEs ? p.name_es : p.name_en)}</option>`)
                .join("")}
            </select>
          </div>

          <div class="form-group">
            <label>${esc(tr.strategyLab.spot)}: <strong class="mono">$${lab.spot}</strong></label>
            <input type="range" id="lab-spot" min="50" max="500" step="5" value="${lab.spot}" />
          </div>
          <div class="form-group">
            <label>${esc(tr.strategyLab.dte)}: <strong class="mono">${lab.dte}d</strong></label>
            <input type="range" id="lab-dte" min="1" max="120" step="1" value="${lab.dte}" />
            <div style="display:flex;gap:6px;margin-top:4px;flex-wrap:wrap;">
              ${[60, 30, 15, 5, 1]
                .map((d) => `<button type="button" class="btn btn-sm ${lab.dte === d ? "btn-primary" : ""}" style="padding:2px 8px;font-size:0.72rem;" data-quick-dte="${d}">${d}d</button>`)
                .join("")}
            </div>
          </div>
          <div class="form-group">
            <label>${esc(tr.strategyLab.iv)}: <strong class="mono">${lab.iv}%</strong></label>
            <input type="range" id="lab-iv" min="10" max="90" step="1" value="${lab.iv}" />
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin:14px 0 8px;">
            <span style="font-size:0.78rem;font-weight:700;text-transform:uppercase;color:var(--text-secondary);">${esc(tr.strategyLab.legsTitle)}</span>
            <button type="button" id="lab-add-leg-btn" class="btn btn-sm btn-primary" style="padding:4px 9px;font-size:0.74rem;">${esc(tr.strategyLab.addLeg)}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${lab.legs
              .map((leg, idx) =>
                leg.kind === "STOCK"
                  ? `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;background:var(--bg-surface-2);border:1px solid var(--border-color);font-size:0.8rem;">
                      <span><strong>STOCK</strong> · ${leg.shares} sh @ $${leg.entryPrice}</span>
                      ${lab.legs.length > 1 ? `<button type="button" class="btn btn-sm btn-danger" style="padding:2px 7px;" data-del-leg="${idx}">✕</button>` : ""}
                    </div>`
                  : `<div style="display:grid;grid-template-columns:68px 66px 64px 64px 28px;gap:5px;align-items:center;padding:7px;border-radius:8px;background:var(--bg-surface-2);border:1px solid var(--border-color);font-size:0.76rem;">
                      <select class="select" style="padding:4px;font-size:0.75rem;" data-leg-side="${idx}">
                        <option value="BUY" ${leg.side === "BUY" ? "selected" : ""}>BUY</option>
                        <option value="SELL" ${leg.side === "SELL" ? "selected" : ""}>SELL</option>
                      </select>
                      <select class="select" style="padding:4px;font-size:0.75rem;" data-leg-type="${idx}">
                        <option value="CALL" ${leg.type === "CALL" ? "selected" : ""}>CALL</option>
                        <option value="PUT" ${leg.type === "PUT" ? "selected" : ""}>PUT</option>
                      </select>
                      <input class="input mono" style="padding:4px 5px;font-size:0.78rem;" type="number" step="1" data-leg-strike="${idx}" value="${leg.strike}" title="Strike" />
                      <input class="input mono" style="padding:4px 5px;font-size:0.78rem;" type="number" step="0.1" min="0.05" data-leg-prem="${idx}" value="${leg.premium}" title="Premium" />
                      <button type="button" class="btn btn-sm btn-danger" style="padding:3px 6px;" data-del-leg="${idx}" ${lab.legs.length <= 1 ? "disabled" : ""}>✕</button>
                    </div>`
              )
              .join("")}
          </div>
        </div>

        <div class="card">
          <div class="grid-4" style="margin-bottom:14px;">
            <div style="padding:10px;border-radius:10px;background:var(--bg-surface-2);">
              <div style="font-size:0.72rem;color:var(--text-secondary);">${esc(tr.strategyLab.maxProfit)}</div>
              <div class="mono positive" style="font-size:1.08rem;font-weight:700;">${esc(fmtLimit(analysis.maxProfit))}</div>
            </div>
            <div style="padding:10px;border-radius:10px;background:var(--bg-surface-2);">
              <div style="font-size:0.72rem;color:var(--text-secondary);">${esc(tr.strategyLab.maxLoss)}</div>
              <div class="mono negative" style="font-size:1.08rem;font-weight:700;">${esc(fmtLimit(analysis.maxLoss))}</div>
            </div>
            <div style="padding:10px;border-radius:10px;background:var(--bg-surface-2);">
              <div style="font-size:0.72rem;color:var(--text-secondary);">${esc(tr.strategyLab.netCost)}</div>
              <div class="mono" style="font-size:1.08rem;font-weight:700;">${analysis.netCashflow >= 0 ? "+" : ""}$${analysis.netCashflow}</div>
            </div>
            <div style="padding:10px;border-radius:10px;background:var(--bg-surface-2);">
              <div style="font-size:0.72rem;color:var(--text-secondary);">${esc(tr.strategyLab.breakevens)}</div>
              <div class="mono" style="font-size:0.95rem;font-weight:700;color:var(--cyan-400);">
                ${analysis.breakevens.length ? analysis.breakevens.map((b) => "$" + b).join(", ") : "—"}
              </div>
            </div>
          </div>

          <div class="chart-box" id="lab-chart-box">
            ${OA.Charts.renderPayoffChart({
              points: analysis.points,
              comparePoints,
              spot: lab.spot,
              breakevens: analysis.breakevens,
              lang: state.lang,
              height: 330
            })}
          </div>

          <div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:12px;font-size:0.8rem;">
            <span style="color:#22D3EE;">━━ ${esc(tr.strategyLab.legendExpiry)}</span>
            <span style="color:#FBBF24;">- - ${esc(tr.strategyLab.legendPreExpiry)}</span>
            ${comparePoints ? `<span style="color:#3B82F6;">- - ${esc(tr.strategyLab.legendCompare)}</span>` : ""}
          </div>

          <div style="font-size:0.76rem;font-weight:700;color:var(--text-secondary);margin-top:14px;">${esc(tr.strategyLab.netGreeks)}</div>
          <div class="greeks-bar">
            <div class="greek-chip"><span>Net Δ</span><strong class="mono">${netGreeks.delta}</strong></div>
            <div class="greek-chip"><span>Net Γ</span><strong class="mono">${netGreeks.gamma}</strong></div>
            <div class="greek-chip"><span>Net Θ/day</span><strong class="mono ${netGreeks.theta >= 0 ? "positive" : "negative"}">${netGreeks.theta >= 0 ? "+" : ""}$${netGreeks.theta}</strong></div>
            <div class="greek-chip"><span>Net ν</span><strong class="mono">${netGreeks.vega}</strong></div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 06. ASSESSMENTS ====================
  function renderAssessments() {
    const tr = t();
    const isEs = state.lang === "es";
    const questions = OA.ASSESSMENTS[state.exam.level] || [];

    return `
      <div class="notice notice-info" style="margin-bottom:18px;">
        <span>ℹ ${esc(tr.assessments.disclaimer)}</span>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-header" style="flex-wrap:wrap;">
          <div>
            <h1 class="card-title" style="font-size:1.4rem;">${esc(tr.assessments.title)}</h1>
            <p class="card-sub">${esc(tr.assessments.subtitle)}</p>
          </div>
          <div class="tabs-row" style="margin:0;">
            ${["beginner", "intermediate", "advanced"]
              .map(
                (lv) => `
              <button class="tab-btn ${state.exam.level === lv ? "active" : ""}" data-exam-level="${lv}">
                ${esc(tr.academy[lv])}
              </button>`
              )
              .join("")}
          </div>
        </div>

        <form id="exam-form">
          ${questions
            .map(
              (q, qIdx) => `
            <div style="padding:14px;border-radius:12px;background:var(--bg-surface-2);border:1px solid var(--border-color);margin-bottom:12px;">
              <div style="font-weight:600;margin-bottom:8px;">${qIdx + 1}. ${esc(isEs ? q.q_es : q.q_en)}</div>
              <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">
                ${(isEs ? q.options_es : q.options_en)
                  .map(
                    (opt, oIdx) => `
                  <label style="display:flex;gap:8px;align-items:center;padding:8px 10px;border-radius:8px;border:1px solid var(--border-color);cursor:pointer;">
                    <input type="radio" name="exam-q-${q.id}" value="${oIdx}" ${state.exam.answers[q.id] === oIdx ? "checked" : ""} />
                    <span>${esc(opt)}</span>
                  </label>`
                  )
                  .join("")}
              </div>
              ${
                state.exam.lastResult && state.exam.lastResult.level === state.exam.level
                  ? `<div style="margin-top:8px;font-size:0.82rem;color:${state.exam.answers[q.id] === q.correct ? "var(--emerald-500)" : "var(--gold-400)"};">
                      ${esc(isEs ? q.explain_es : q.explain_en)}
                    </div>`
                  : ""
              }
            </div>`
            )
            .join("")}
          <button type="submit" class="btn btn-primary">${esc(tr.assessments.submitExam)}</button>
        </form>

        ${
          state.exam.lastResult && state.exam.lastResult.level === state.exam.level
            ? `<div class="notice ${state.exam.lastResult.passed ? "notice-info" : "notice-warn"}" style="margin-top:16px;">
                <span>
                  <strong>${esc(tr.assessments.scoreLabel)}: ${state.exam.lastResult.score}/${state.exam.lastResult.total_questions}</strong>
                  (${Math.round((state.exam.lastResult.score / state.exam.lastResult.total_questions) * 100)}%) —
                  ${state.exam.lastResult.passed ? esc(tr.assessments.passed) : esc(tr.assessments.failed)}
                </span>
                ${
                  state.exam.lastResult.passed
                    ? `<button class="btn btn-gold btn-sm" data-open-cert="${esc(state.exam.lastResult.certificate_code)}" data-cert-level="${esc(state.exam.lastResult.level)}">${esc(tr.assessments.viewCert)}</button>`
                    : ""
                }
              </div>`
            : ""
        }
      </div>

      <div class="card">
        <h2 class="card-title" style="margin-bottom:12px;">${esc(tr.assessments.pastAttempts)}</h2>
        ${
          state.attempts.length === 0
            ? `<p style="color:var(--text-secondary);">—</p>`
            : `<div class="table-wrap">
                <table>
                  <thead><tr><th>Level</th><th>Score</th><th>Status</th><th>Certificate</th></tr></thead>
                  <tbody>
                    ${state.attempts
                      .map(
                        (a) => `
                      <tr>
                        <td style="text-transform:capitalize;">${esc(a.level)}</td>
                        <td class="mono">${a.score}/${a.total_questions}</td>
                        <td><span class="pill ${a.passed ? "pill-green" : "pill-red"}">${a.passed ? esc(tr.assessments.passed) : esc(tr.assessments.failed)}</span></td>
                        <td>${a.certificate_code ? `<button class="btn btn-sm" data-open-cert="${esc(a.certificate_code)}" data-cert-level="${esc(a.level)}">${esc(a.certificate_code)}</button>` : "—"}</td>
                      </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>`
        }
      </div>
    `;
  }

  // ==================== 07. COMMUNITY ====================
  function renderCommunity() {
    const tr = t();
    const isEs = state.lang === "es";
    const posts =
      state.commGroup === "all"
        ? state.posts
        : state.posts.filter((p) => p.group_slug === state.commGroup);

    return `
      <div class="notice notice-info" style="margin-bottom:18px;">
        <span>${esc(tr.community.tierNotice)}</span>
      </div>

      <div class="grid-2" style="grid-template-columns:1.25fr 0.75fr;">
        <div class="card">
          <div class="card-header" style="flex-wrap:wrap;">
            <div>
              <h1 class="card-title" style="font-size:1.35rem;">${esc(tr.community.title)}</h1>
              <p class="card-sub">${esc(tr.community.subtitle)}</p>
            </div>
            <select class="select" style="width:auto;" id="comm-group-filter">
              <option value="all" ${state.commGroup === "all" ? "selected" : ""}>All Groups</option>
              <option value="beginners" ${state.commGroup === "beginners" ? "selected" : ""}>Beginners</option>
              <option value="advanced" ${state.commGroup === "advanced" ? "selected" : ""}>Advanced</option>
              <option value="private" ${state.commGroup === "private" ? "selected" : ""}>Private Invite</option>
            </select>
          </div>

          <form id="comm-post-form" style="padding:14px;border-radius:12px;background:var(--bg-surface-2);border:1px solid var(--border-color);margin-bottom:16px;">
            <div class="form-group">
              <input class="input" id="post-title" required placeholder="${esc(tr.community.newPostTitle)}" />
            </div>
            <div class="form-group">
              <textarea class="textarea" rows="3" id="post-body" required placeholder="${esc(tr.community.newPostBody)}"></textarea>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
              <select class="select" id="post-group" style="width:auto;">
                <option value="beginners">Beginners</option>
                <option value="advanced">Advanced</option>
                ${state.unlockedPrivateGroup ? `<option value="private">Private Group (PRO-2026)</option>` : ""}
              </select>
              <button type="submit" class="btn btn-primary btn-sm">${esc(tr.community.publishPost)}</button>
            </div>
          </form>

          <div style="display:flex;flex-direction:column;gap:12px;">
            ${posts
              .map(
                (p) => `
              <div style="padding:14px;border-radius:12px;background:var(--bg-surface-2);border:1px solid var(--border-color);">
                <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;">
                  <strong>${esc(p.title)}</strong>
                  <span class="pill pill-blue">${esc(p.group_slug)}</span>
                </div>
                <p style="margin:0 0 8px;font-size:0.88rem;color:var(--text-secondary);">${esc(p.body)}</p>
                <div style="font-size:0.75rem;color:var(--text-muted);">${esc(p.author_name)} · ${new Date(p.created_at).toLocaleString()}</div>
              </div>`
              )
              .join("")}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="card">
            <h2 class="card-title" style="margin-bottom:12px;">${esc(tr.community.liveCalendar)}</h2>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${state.sessions
                .map(
                  (s) => `
                <div style="padding:12px;border-radius:10px;background:var(--bg-surface-2);border:1px solid var(--border-color);">
                  <div style="font-weight:600;font-size:0.9rem;">${esc(isEs ? s.title_es : s.title_en)}</div>
                  <div style="font-size:0.78rem;color:var(--text-secondary);margin:4px 0;">${esc(s.instructor_name)} · ${new Date(s.scheduled_at).toLocaleString()}</div>
                  <span class="pill pill-gold">${esc(s.tier_required)}</span>
                </div>`
                )
                .join("")}
            </div>
          </div>

          <div class="card">
            <h2 class="card-title" style="margin-bottom:8px;">${esc(tr.community.inviteCode)}</h2>
            <div style="display:flex;gap:8px;">
              <input class="input" id="invite-code-input" value="${esc(state.inviteInput)}" placeholder="${esc(tr.community.invitePlaceholder)}" />
              <button id="invite-unlock-btn" class="btn btn-sm btn-gold">OK</button>
            </div>
            ${state.unlockedPrivateGroup ? `<p style="margin:8px 0 0;font-size:0.82rem;color:var(--emerald-500);">✓ Grupo privado PRO-2026 desbloqueado</p>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 08. MY ACCOUNT ====================
  function renderAccount() {
    const tr = t();
    const p = state.profile;
    const refLink = `${window.location.origin}${window.location.pathname}?ref=${encodeURIComponent(p.referral_code || "OA2026")}`;
    const certs = state.attempts.filter((a) => a.passed && a.certificate_code);

    return `
      <h1 style="margin:0 0 18px;font-size:1.5rem;">${esc(tr.account.title)}</h1>

      <div class="grid-2" style="margin-bottom:20px;">
        <div class="card">
          <h2 class="card-title" style="margin-bottom:14px;">${esc(tr.account.profileCard)}</h2>
          <form id="account-profile-form">
            <div class="form-group">
              <label>${esc(tr.auth.fullName)}</label>
              <input class="input" id="acc-name" value="${esc(p.full_name || "")}" />
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label>Language / Idioma</label>
                <select class="select" id="acc-lang">
                  <option value="es" ${state.lang === "es" ? "selected" : ""}>Español</option>
                  <option value="en" ${state.lang === "en" ? "selected" : ""}>English</option>
                </select>
              </div>
              <div class="form-group">
                <label>Level / Nivel</label>
                <select class="select" id="acc-level">
                  <option value="beginner" ${p.level === "beginner" ? "selected" : ""}>Beginner</option>
                  <option value="intermediate" ${p.level === "intermediate" ? "selected" : ""}>Intermediate</option>
                  <option value="advanced" ${p.level === "advanced" ? "selected" : ""}>Advanced</option>
                </select>
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">${esc(tr.account.saveProfile)}</button>
          </form>
        </div>

        <div class="card">
          <h2 class="card-title" style="margin-bottom:10px;">${esc(tr.account.referralTitle)}</h2>
          <p class="card-sub" style="margin-bottom:12px;">${esc(tr.account.referralDesc)}</p>
          <div style="display:flex;gap:8px;margin-bottom:16px;">
            <input class="input mono" readonly value="${esc(refLink)}" id="ref-link-input" />
            <button class="btn btn-sm btn-gold" id="copy-ref-btn">${esc(tr.account.copyLink)}</button>
          </div>

          <h3 style="font-size:0.95rem;margin:0 0 8px;">${esc(tr.account.certificatesTitle)}</h3>
          ${
            certs.length === 0
              ? `<p style="font-size:0.84rem;color:var(--text-secondary);">—</p>`
              : certs
                  .map(
                    (c) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;background:var(--bg-surface-2);margin-bottom:6px;">
                    <span class="mono" style="font-size:0.84rem;">${esc(c.level.toUpperCase())} · ${esc(c.certificate_code)}</span>
                    <button class="btn btn-sm" data-open-cert="${esc(c.certificate_code)}" data-cert-level="${esc(c.level)}">${esc(tr.assessments.viewCert)}</button>
                  </div>`
                  )
                  .join("")
          }
        </div>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <h2 class="card-title" style="margin-bottom:14px;">${esc(tr.account.plansTitle)}</h2>
        <div class="grid-3">
          ${[
            { id: "free", name: "Free", price: "€0", features: state.lang === "es" ? ["Cursos introductorios", "Glosario financiero", "Simulador básico"] : ["Intro lessons", "Bilingual glossary", "Basic simulator"] },
            { id: "premium", name: "Premium", price: "€19–29 / mo*", features: state.lang === "es" ? ["Todos los niveles", "Strategy Lab completo", "Certificados internos"] : ["All 3 levels", "Full Strategy Lab", "Internal certificates"] },
            { id: "community", name: "Community", price: "€39–59 / mo*", features: state.lang === "es" ? ["Todo en Premium", "Comunidad privada", "Clases en directo"] : ["Everything in Premium", "Private community", "Live workshops"] }
          ]
            .map(
              (tier) => `
            <div style="padding:16px;border-radius:12px;background:var(--bg-surface-2);border:1px solid ${p.plan === tier.id ? "var(--gold-400)" : "var(--border-color)"};">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${tier.name}</strong>
                <span class="mono" style="color:var(--cyan-400);font-weight:700;">${tier.price}</span>
              </div>
              <ul style="font-size:0.84rem;color:var(--text-secondary);padding-left:18px;">
                ${tier.features.map((f) => `<li>${esc(f)}</li>`).join("")}
              </ul>
              ${p.plan === tier.id ? `<span class="pill pill-gold">Active Plan</span>` : `<span class="pill">Preview Tier</span>`}
            </div>`
            )
            .join("")}
        </div>
      </div>

      <div class="card">
        <h2 class="card-title" style="margin-bottom:8px;">${esc(tr.account.legalTitle)}</h2>
        <p style="margin:0;font-size:0.86rem;color:var(--text-secondary);">${esc(tr.account.legalText)}</p>
      </div>
    `;
  }

  // ==================== ADMIN / INSTRUCTOR PANEL ====================
  function renderAdminPanel() {
    const tr = t();
    const users = state.adminData.users || [];
    const paidCount = users.filter((u) => u.plan !== "free").length;
    const convRate = users.length ? Math.round((paidCount / users.length) * 100) : 0;

    return `
      <div class="card-header" style="margin-bottom:16px;flex-wrap:wrap;">
        <div>
          <h1 style="margin:0;font-size:1.5rem;">${esc(tr.admin.title)}</h1>
          <p class="card-sub">${esc(tr.admin.subtitle)}</p>
        </div>
        <span class="pill pill-gold">${esc(state.profile.role.toUpperCase())}</span>
      </div>

      <div class="grid-4" style="margin-bottom:20px;">
        <div class="card"><div style="font-size:0.78rem;color:var(--text-secondary);">${esc(tr.admin.kpiUsers)}</div><div class="kpi-value">${users.length}</div></div>
        <div class="card"><div style="font-size:0.78rem;color:var(--text-secondary);">${esc(tr.admin.kpiPremium)}</div><div class="kpi-value" style="color:var(--gold-400);">${convRate}%</div></div>
        <div class="card"><div style="font-size:0.78rem;color:var(--text-secondary);">${esc(tr.admin.kpiCompletion)}</div><div class="kpi-value" style="color:var(--cyan-400);">${state.adminData.totalCompletions}</div></div>
        <div class="card"><div style="font-size:0.78rem;color:var(--text-secondary);">${esc(tr.admin.kpiSimTrades)}</div><div class="kpi-value">${state.adminData.totalTrades}</div></div>
      </div>

      <div class="tabs-row">
        <button class="tab-btn ${state.adminTab === "users" ? "active" : ""}" data-admin-tab="users">${esc(tr.admin.tabUsers)}</button>
        <button class="tab-btn ${state.adminTab === "content" ? "active" : ""}" data-admin-tab="content">${esc(tr.admin.tabContent)}</button>
        <button class="tab-btn ${state.adminTab === "sessions" ? "active" : ""}" data-admin-tab="sessions">${esc(tr.admin.tabSessions)}</button>
        <button class="tab-btn ${state.adminTab === "supabase" ? "active" : ""}" data-admin-tab="supabase">${esc(tr.admin.tabSupabase)}</button>
      </div>

      ${
        state.adminTab === "users"
          ? `<div class="card">
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Plan</th></tr></thead>
                  <tbody>
                    ${users
                      .map(
                        (u) => `
                      <tr>
                        <td>${esc(u.full_name || "—")}</td>
                        <td class="mono">${esc(u.email)}</td>
                        <td>
                          <select class="select" style="width:auto;padding:4px 8px;" data-admin-role="${esc(u.id)}">
                            <option value="student" ${u.role === "student" ? "selected" : ""}>student</option>
                            <option value="instructor" ${u.role === "instructor" ? "selected" : ""}>instructor</option>
                            <option value="admin" ${u.role === "admin" ? "selected" : ""}>admin</option>
                          </select>
                        </td>
                        <td>
                          <select class="select" style="width:auto;padding:4px 8px;" data-admin-plan="${esc(u.id)}">
                            <option value="free" ${u.plan === "free" ? "selected" : ""}>free</option>
                            <option value="premium" ${u.plan === "premium" ? "selected" : ""}>premium</option>
                            <option value="community" ${u.plan === "community" ? "selected" : ""}>community</option>
                          </select>
                        </td>
                      </tr>`
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            </div>`
          : state.adminTab === "content"
          ? `<div class="card">
              <form id="admin-lesson-form">
                <div class="grid-2">
                  <div class="form-group"><label>Level</label>
                    <select class="select" id="adm-l-level"><option value="beginner">beginner</option><option value="intermediate">intermediate</option><option value="advanced">advanced</option></select>
                  </div>
                  <div class="form-group"><label>Duration (min)</label><input class="input" type="number" id="adm-l-dur" value="12" /></div>
                  <div class="form-group"><label>Title (ES)</label><input class="input" id="adm-l-tes" required /></div>
                  <div class="form-group"><label>Title (EN)</label><input class="input" id="adm-l-ten" required /></div>
                  <div class="form-group"><label>Summary (ES)</label><input class="input" id="adm-l-ses" required /></div>
                  <div class="form-group"><label>Summary (EN)</label><input class="input" id="adm-l-sen" required /></div>
                </div>
                <div class="form-group"><label>Body (ES)</label><textarea class="textarea" rows="3" id="adm-l-bes" required></textarea></div>
                <div class="form-group"><label>Body (EN)</label><textarea class="textarea" rows="3" id="adm-l-ben" required></textarea></div>
                <button type="submit" class="btn btn-primary btn-sm">Publish Lesson</button>
              </form>
            </div>`
          : state.adminTab === "sessions"
          ? `<div class="card">
              <form id="admin-session-form">
                <div class="grid-2">
                  <div class="form-group"><label>Title (ES)</label><input class="input" id="adm-s-tes" required /></div>
                  <div class="form-group"><label>Title (EN)</label><input class="input" id="adm-s-ten" required /></div>
                  <div class="form-group"><label>Instructor</label><input class="input" id="adm-s-inst" value="${esc(state.profile.full_name || "Instructor")}" required /></div>
                  <div class="form-group"><label>Level</label><select class="select" id="adm-s-lvl"><option value="beginner">beginner</option><option value="intermediate">intermediate</option><option value="advanced">advanced</option></select></div>
                  <div class="form-group"><label>Date & Time</label><input class="input" type="datetime-local" id="adm-s-dt" required /></div>
                  <div class="form-group"><label>Tier</label><select class="select" id="adm-s-tier"><option value="free">free</option><option value="premium">premium</option><option value="community">community</option></select></div>
                </div>
                <button type="submit" class="btn btn-primary btn-sm">Schedule Class</button>
              </form>
            </div>`
          : `<div class="card">
              <p class="card-sub" style="margin-bottom:12px;">Configura la URL y la clave pública Anon de Supabase (ver <code>supabase/schema.sql</code>).</p>
              <button class="btn btn-primary btn-sm" id="adm-open-supa-btn">${esc(tr.connectSupabase)}</button>
            </div>`
      }
    `;
  }

  // ==================== MODALS ====================
  function openSupabaseModal() {
    const cfg = OA.Backend.getSavedConfig();
    const modalRoot = document.getElementById("modal-root");
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="supa-modal-bg">
        <div class="modal-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Supabase Configuration</h2>
              <p class="card-sub">Paste your Supabase Project URL and public <code>anon</code> key (stored locally in your browser). Run <code>supabase/schema.sql</code> in Supabase SQL Editor first.</p>
            </div>
            <button class="btn btn-sm" id="close-supa-modal">✕</button>
          </div>
          <form id="supa-cfg-form">
            <div class="form-group">
              <label>SUPABASE_URL</label>
              <input class="input mono" type="url" id="supa-url-inp" value="${esc(cfg.url)}" placeholder="https://xyzcompany.supabase.co" required />
            </div>
            <div class="form-group">
              <label>SUPABASE_ANON_KEY</label>
              <textarea class="textarea mono" rows="3" id="supa-key-inp" placeholder="eyJhbGciOi..." required>${esc(cfg.anonKey)}</textarea>
            </div>
            <div style="display:flex;gap:8px;justify-content:flex-end;">
              <button type="button" class="btn btn-sm btn-danger" id="clear-supa-btn">Use Local Demo Mode</button>
              <button type="submit" class="btn btn-sm btn-primary">Save & Connect</button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById("close-supa-modal").onclick = () => (modalRoot.innerHTML = "");
    document.getElementById("supa-modal-bg").onclick = (e) => {
      if (e.target.id === "supa-modal-bg") modalRoot.innerHTML = "";
    };
    document.getElementById("clear-supa-btn").onclick = () => {
      OA.Backend.clearConfig();
      OA.Backend.initClient();
      modalRoot.innerHTML = "";
      state.authenticated = false;
      toast("Switched to Local Demo Mode");
      render();
    };
    document.getElementById("supa-cfg-form").onsubmit = async (e) => {
      e.preventDefault();
      const url = document.getElementById("supa-url-inp").value.trim();
      const key = document.getElementById("supa-key-inp").value.trim();
      OA.Backend.saveConfig(url, key);
      OA.Backend.initClient();
      modalRoot.innerHTML = "";
      state.authenticated = false;
      toast("Supabase config saved! Sign in or create an account.");
      render();
    };
  }

  function openCertificateModal(code, level) {
    const tr = t();
    const modalRoot = document.getElementById("modal-root");
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="cert-modal-bg">
        <div class="modal-card" style="max-width:640px;">
          <div class="certificate-box">
            <div style="font-size:0.78rem;letter-spacing:0.15em;color:var(--gold-400);font-weight:700;">OPTIONS ACADEMY · PRIVATE TRAINING</div>
            <h2 style="margin:12px 0 6px;font-size:1.7rem;">Certificate of Completion</h2>
            <p style="margin:0 0 18px;color:#cbd5e1;font-size:0.9rem;">This internal record certifies that</p>
            <div style="font-size:1.5rem;font-weight:800;color:var(--cyan-400);margin-bottom:14px;">${esc(state.profile.full_name || state.profile.email)}</div>
            <p style="margin:0 0 18px;color:#cbd5e1;">has successfully passed the <strong style="text-transform:uppercase;">${esc(level)}</strong> level internal assessment.</p>
            <div class="mono" style="font-size:0.82rem;color:var(--gold-400);margin-bottom:14px;">ID: ${esc(code)} · ${new Date().toLocaleDateString()}</div>
            <p style="font-size:0.72rem;color:#94a3b8;margin:0;">${esc(tr.assessments.disclaimer)}</p>
          </div>
          <div class="no-print" style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px;">
            <button class="btn btn-sm" id="close-cert-modal">Close</button>
            <button class="btn btn-sm btn-primary" onclick="window.print()">${esc(tr.assessments.printCert)}</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById("close-cert-modal").onclick = () => (modalRoot.innerHTML = "");
    document.getElementById("cert-modal-bg").onclick = (e) => {
      if (e.target.id === "cert-modal-bg") modalRoot.innerHTML = "";
    };
  }

  // ==================== EVENT BINDINGS ====================
  function bindShellEvents() {
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.route = btn.getAttribute("data-nav");
        state.sidebarOpen = false;
        render();
      });
    });

    const toggleBtn = document.getElementById("menu-toggle-btn");
    toggleBtn &&
      toggleBtn.addEventListener("click", () => {
        state.sidebarOpen = !state.sidebarOpen;
        render();
      });
    const backdrop = document.getElementById("sidebar-backdrop");
    backdrop &&
      backdrop.addEventListener("click", () => {
        state.sidebarOpen = false;
        render();
      });

    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        state.lang = btn.getAttribute("data-set-lang");
        if (state.profile) {
          state.profile.preferred_lang = state.lang;
          try {
            await OA.Backend.updateProfile(state.profile.id, { preferred_lang: state.lang });
          } catch (_) {}
        }
        render();
      });
    });

    const themeBtn = document.getElementById("theme-toggle-btn");
    themeBtn &&
      themeBtn.addEventListener("click", async () => {
        state.theme = state.theme === "dark" ? "light" : "dark";
        if (state.profile) {
          state.profile.preferred_theme = state.theme;
          try {
            await OA.Backend.updateProfile(state.profile.id, { preferred_theme: state.theme });
          } catch (_) {}
        }
        render();
      });

    const supaBtn = document.getElementById("sidebar-supa-btn");
    supaBtn && supaBtn.addEventListener("click", openSupabaseModal);

    const logoutBtn = document.getElementById("logout-btn");
    logoutBtn &&
      logoutBtn.addEventListener("click", async () => {
        await OA.Backend.signOut();
        state.authenticated = false;
        state.profile = null;
        render();
      });
  }

  function bindModuleEvents() {
    // Open lesson shortcuts
    document.querySelectorAll("[data-open-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeLessonId = btn.getAttribute("data-open-lesson");
        state.route = "learning";
        state.learningTab = "lessons";
        state.quizSelected = null;
        state.quizFeedback = null;
        render();
      });
    });

    // Practice lesson example in Simulator or Strategy Lab
    document.querySelectorAll("[data-practice-sim]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lid = btn.getAttribute("data-practice-sim");
        state.sim.symbol = "AAPL";
        state.sim.spot = 200;
        state.sim.side = "BUY";
        state.sim.contracts = 1;
        if (lid === "b-04" || lid === "b-05") {
          state.sim.optionType = "PUT";
          state.sim.strike = 195;
          state.sim.premium = 4.2;
          state.sim.whatIfSpot = 185;
        } else {
          state.sim.optionType = "CALL";
          state.sim.strike = 200;
          state.sim.premium = 5.0;
          state.sim.whatIfSpot = 210;
        }
        state.route = "simulator";
        render();
      });
    });
    document.querySelectorAll("[data-practice-lab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lid = btn.getAttribute("data-practice-lab");
        const map = { "i-01": "covered_call", "i-02": "bull_call_spread", "a-01": "iron_condor", "a-02": "long_straddle" };
        const preset = map[lid] || "bull_call_spread";
        state.lab.preset = preset;
        state.lab.spot = 200;
        state.lab.legs = OA.Math.STRATEGY_PRESETS[preset].buildLegs(200);
        state.route = "strategyLab";
        render();
      });
    });

    // Academy filters
    document.querySelectorAll("[data-acad-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.academyLevel = btn.getAttribute("data-acad-level");
        render();
      });
    });
    document.querySelectorAll("[data-go-exam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.exam.level = btn.getAttribute("data-go-exam");
        state.route = "assessments";
        render();
      });
    });

    // Learning Center
    document.querySelectorAll("[data-learn-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.learningTab = btn.getAttribute("data-learn-tab");
        render();
      });
    });
    document.querySelectorAll("[data-select-lesson]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeLessonId = btn.getAttribute("data-select-lesson");
        state.quizSelected = null;
        state.quizFeedback = null;
        render();
      });
    });

    const gSearch = document.getElementById("glossary-search");
    if (gSearch) {
      gSearch.addEventListener("input", (e) => {
        state.glossaryQuery = e.target.value;
        render();
        const el = document.getElementById("glossary-search");
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    }

    const toggleLessonBtn = document.getElementById("toggle-lesson-btn");
    if (toggleLessonBtn) {
      toggleLessonBtn.addEventListener("click", async () => {
        const done = !state.completedLessons.includes(state.activeLessonId);
        state.completedLessons = await OA.Backend.toggleLessonComplete(
          state.profile.id,
          state.activeLessonId,
          done
        );
        render();
      });
    }

    const dlBtn = document.getElementById("download-lesson-btn");
    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        const ls = allLessons().find((l) => l.id === state.activeLessonId);
        if (!ls) return;
        const isEs = state.lang === "es";
        const md = `# ${isEs ? ls.title_es : ls.title_en}\n\n${isEs ? ls.summary_es : ls.summary_en}\n\n${(isEs ? ls.body_es : ls.body_en).join("\n\n")}\n\n> ${isEs ? ls.example_es : ls.example_en}\n`;
        const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${ls.id}-${state.lang}.md`;
        a.click();
      });
    }

    document.querySelectorAll('input[name="lesson-quiz"]').forEach((r) => {
      r.addEventListener("change", (e) => {
        state.quizSelected = Number(e.target.value);
      });
    });
    const checkQuizBtn = document.getElementById("check-lesson-quiz-btn");
    if (checkQuizBtn) {
      checkQuizBtn.addEventListener("click", () => {
        const ls = allLessons().find((l) => l.id === state.activeLessonId);
        if (!ls || !ls.quiz || state.quizSelected === null) return;
        const ok = state.quizSelected === ls.quiz.correctIndex;
        state.quizFeedback = {
          ok,
          text: state.lang === "es" ? ls.quiz.explain_es : ls.quiz.explain_en
        };
        render();
      });
    }

    // Simulator events
    const simBind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", (e) => { fn(e.target.value); render(); });
    };
    simBind("sim-symbol", (v) => {
      state.sim.symbol = v;
      state.sim.spot = DEFAULT_REF_PRICES[v] || 200;
      state.sim.strike = state.sim.spot;
      state.sim.whatIfSpot = state.sim.spot + 10;
    });
    simBind("sim-spot", (v) => (state.sim.spot = Math.max(1, Number(v) || 1)));
    simBind("sim-type", (v) => (state.sim.optionType = v));
    simBind("sim-side", (v) => (state.sim.side = v));
    simBind("sim-strike", (v) => (state.sim.strike = Math.max(1, Number(v) || 1)));
    simBind("sim-premium", (v) => (state.sim.premium = Math.max(0.05, Number(v) || 0.05)));
    simBind("sim-contracts", (v) => (state.sim.contracts = Math.max(1, parseInt(v, 10) || 1)));
    simBind("sim-expiry", (v) => (state.sim.expiry = v));

    const whatIfSlider = document.getElementById("sim-whatif");
    if (whatIfSlider) {
      whatIfSlider.addEventListener("input", (e) => {
        state.sim.whatIfSpot = Number(e.target.value);
        render();
      });
    }

    const simPlaceBtn = document.getElementById("sim-place-btn");
    if (simPlaceBtn) {
      simPlaceBtn.addEventListener("click", async () => {
        const s = state.sim;
        const cashImpact = s.premium * 100 * s.contracts * (s.side === "BUY" ? -1 : 1);
        const newBal = +(Number(state.profile.virtual_balance) + cashImpact).toFixed(2);
        if (newBal < 0) {
          toast(state.lang === "es" ? "Capital virtual insuficiente." : "Insufficient virtual balance.");
          return;
        }
        try {
          const row = await OA.Backend.createTrade(
            state.profile.id,
            {
              symbol: s.symbol,
              option_type: s.optionType,
              side: s.side,
              strike: s.strike,
              expiry_date: s.expiry,
              premium: s.premium,
              contracts: s.contracts,
              entry_spot: s.spot
            },
            newBal
          );
          state.trades.unshift(row);
          state.profile.virtual_balance = newBal;
          toast(state.lang === "es" ? "Operación demo registrada." : "Simulated trade recorded.");
          render();
        } catch (err) {
          toast(err.message || "Error");
        }
      });
    }

    const simToggleChain = document.getElementById("sim-toggle-chain-btn");
    if (simToggleChain) {
      simToggleChain.addEventListener("click", () => {
        state.sim.showChain = !state.sim.showChain;
        render();
      });
    }
    document.querySelectorAll("[data-pick-chain]").forEach((cell) => {
      cell.addEventListener("click", () => {
        state.sim.optionType = cell.getAttribute("data-pick-chain");
        state.sim.strike = Number(cell.getAttribute("data-pick-strike"));
        state.sim.premium = Number(cell.getAttribute("data-pick-prem"));
        state.sim.whatIfSpot = state.sim.optionType === "CALL" ? Math.round(state.sim.strike * 1.05) : Math.round(state.sim.strike * 0.95);
        render();
      });
    });

    const simChartBox = document.getElementById("sim-chart-box");
    if (simChartBox) {
      const s = state.sim;
      const simPts = OA.Math.analyzeStrategy(
        [{ kind: "OPTION", type: s.optionType, side: s.side, strike: s.strike, premium: s.premium, contracts: s.contracts }],
        s.spot,
        { dte: s.dte, iv: s.iv / 100 }
      ).points;
      OA.Charts.attachInteractivity(simChartBox, { points: simPts, lang: state.lang });
    }

    const simResetBtn = document.getElementById("sim-reset-btn");
    if (simResetBtn) {
      simResetBtn.addEventListener("click", async () => {
        await OA.Backend.updateProfile(state.profile.id, { virtual_balance: 10000 });
        state.profile.virtual_balance = 10000;
        toast("$10,000 demo balance restored.");
        render();
      });
    }

    document.querySelectorAll("[data-close-trade]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const tid = btn.getAttribute("data-close-trade");
        const trd = state.trades.find((x) => x.id === tid);
        if (!trd) return;
        const exitSpot = state.sim.whatIfSpot;
        const intrinsic =
          trd.option_type === "CALL"
            ? Math.max(0, exitSpot - trd.strike)
            : Math.max(0, trd.strike - exitSpot);
        const closeCash = intrinsic * 100 * trd.contracts * (trd.side === "BUY" ? 1 : -1);
        const pnl = OA.Math.singleLegExpirationPnl({
          type: trd.option_type,
          side: trd.side,
          strike: Number(trd.strike),
          premium: Number(trd.premium),
          contracts: Number(trd.contracts),
          spotAtExpiry: exitSpot
        });
        const newBal = +(Number(state.profile.virtual_balance) + closeCash).toFixed(2);
        const updated = await OA.Backend.closeTrade(state.profile.id, tid, exitSpot, +pnl.toFixed(2), newBal);
        state.trades = state.trades.map((x) => (x.id === tid ? updated : x));
        state.profile.virtual_balance = newBal;
        render();
      });
    });

    // Strategy Lab
    const labPreset = document.getElementById("lab-preset");
    if (labPreset) {
      labPreset.addEventListener("change", (e) => {
        state.lab.preset = e.target.value;
        state.lab.legs = OA.Math.STRATEGY_PRESETS[state.lab.preset].buildLegs(state.lab.spot);
        render();
      });
    }
    const labComp = document.getElementById("lab-compare");
    if (labComp) {
      labComp.addEventListener("change", (e) => {
        state.lab.comparePreset = e.target.value;
        render();
      });
    }
    const labSpot = document.getElementById("lab-spot");
    if (labSpot) {
      labSpot.addEventListener("input", (e) => {
        state.lab.spot = Number(e.target.value);
        state.lab.legs = OA.Math.STRATEGY_PRESETS[state.lab.preset].buildLegs(state.lab.spot);
        render();
      });
    }
    const labDte = document.getElementById("lab-dte");
    if (labDte) {
      labDte.addEventListener("input", (e) => {
        state.lab.dte = Number(e.target.value);
        render();
      });
    }
    const labIv = document.getElementById("lab-iv");
    if (labIv) {
      labIv.addEventListener("input", (e) => {
        state.lab.iv = Number(e.target.value);
        render();
      });
    }
    document.querySelectorAll("[data-leg-side]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const idx = Number(sel.getAttribute("data-leg-side"));
        state.lab.legs[idx].side = e.target.value;
        render();
      });
    });
    document.querySelectorAll("[data-leg-type]").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const idx = Number(sel.getAttribute("data-leg-type"));
        state.lab.legs[idx].type = e.target.value;
        render();
      });
    });
    document.querySelectorAll("[data-leg-strike]").forEach((inp) => {
      inp.addEventListener("change", (e) => {
        const idx = Number(inp.getAttribute("data-leg-strike"));
        state.lab.legs[idx].strike = Math.max(1, Number(e.target.value) || 1);
        render();
      });
    });
    document.querySelectorAll("[data-leg-prem]").forEach((inp) => {
      inp.addEventListener("change", (e) => {
        const idx = Number(inp.getAttribute("data-leg-prem"));
        state.lab.legs[idx].premium = Math.max(0.05, Number(e.target.value) || 0.05);
        render();
      });
    });
    document.querySelectorAll("[data-del-leg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-del-leg"));
        if (state.lab.legs.length > 1) {
          state.lab.legs.splice(idx, 1);
          render();
        }
      });
    });
    const addLegBtn = document.getElementById("lab-add-leg-btn");
    if (addLegBtn) {
      addLegBtn.addEventListener("click", () => {
        const k = Math.round(state.lab.spot);
        const theo = +OA.Math.bsPrice({ spot: state.lab.spot, strike: k, dte: state.lab.dte, iv: state.lab.iv / 100, type: "CALL" }).toFixed(2);
        state.lab.legs.push({ kind: "OPTION", type: "CALL", side: "BUY", strike: k, premium: Math.max(0.1, theo), contracts: 1 });
        render();
      });
    }
    document.querySelectorAll("[data-quick-dte]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (decayTimer) { clearInterval(decayTimer); decayTimer = null; }
        state.lab.dte = Number(btn.getAttribute("data-quick-dte"));
        render();
      });
    });
    const replayBtn = document.getElementById("lab-replay-btn");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        if (decayTimer) { clearInterval(decayTimer); decayTimer = null; return; }
        state.lab.dte = 45;
        render();
        decayTimer = setInterval(() => {
          if (state.route !== "strategyLab" || state.lab.dte <= 1) {
            clearInterval(decayTimer);
            decayTimer = null;
            return;
          }
          state.lab.dte = Math.max(1, state.lab.dte - 2);
          render();
        }, 160);
      });
    }

    const labChartBox = document.getElementById("lab-chart-box");
    if (labChartBox) {
      const lab = state.lab;
      const labPts = OA.Math.analyzeStrategy(lab.legs, lab.spot, { dte: lab.dte, iv: lab.iv / 100 }).points;
      let cmpPts = null;
      if (lab.comparePreset && lab.comparePreset !== "none" && OA.Math.STRATEGY_PRESETS[lab.comparePreset]) {
        cmpPts = OA.Math.analyzeStrategy(
          OA.Math.STRATEGY_PRESETS[lab.comparePreset].buildLegs(lab.spot),
          lab.spot,
          { dte: lab.dte, iv: lab.iv / 100 }
        ).points;
      }
      OA.Charts.attachInteractivity(labChartBox, { points: labPts, comparePoints: cmpPts, lang: state.lang });
    }

    // Assessments
    document.querySelectorAll("[data-exam-level]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.exam.level = btn.getAttribute("data-exam-level");
        render();
      });
    });
    const examForm = document.getElementById("exam-form");
    if (examForm) {
      examForm.querySelectorAll('input[type="radio"]').forEach((r) => {
        r.addEventListener("change", (e) => {
          const qid = e.target.name.replace("exam-q-", "");
          state.exam.answers[qid] = Number(e.target.value);
        });
      });
      examForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const qs = OA.ASSESSMENTS[state.exam.level] || [];
        let score = 0;
        for (const q of qs) {
          if (state.exam.answers[q.id] === q.correct) score++;
        }
        const passed = score / qs.length >= 0.7;
        const certCode = passed
          ? `OA-${state.exam.level.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`
          : null;
        const saved = await OA.Backend.recordAssessment(state.profile.id, {
          level: state.exam.level,
          score,
          total_questions: qs.length,
          passed,
          certificate_code: certCode
        });
        state.exam.lastResult = saved;
        state.attempts.unshift(saved);
        render();
      });
    }
    document.querySelectorAll("[data-open-cert]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openCertificateModal(btn.getAttribute("data-open-cert"), btn.getAttribute("data-cert-level"));
      });
    });

    // Community
    const commFilter = document.getElementById("comm-group-filter");
    if (commFilter) {
      commFilter.addEventListener("change", (e) => {
        state.commGroup = e.target.value;
        render();
      });
    }
    const postForm = document.getElementById("comm-post-form");
    if (postForm) {
      postForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = document.getElementById("post-title").value.trim();
        const body = document.getElementById("post-body").value.trim();
        const grp = document.getElementById("post-group").value;
        const post = await OA.Backend.createCommunityPost(
          state.profile.id,
          state.profile.full_name || state.profile.email,
          grp,
          title,
          body
        );
        state.posts.unshift(post);
        toast(state.lang === "es" ? "Publicación añadida" : "Post published");
        render();
      });
    }
    const unlockBtn = document.getElementById("invite-unlock-btn");
    if (unlockBtn) {
      unlockBtn.addEventListener("click", () => {
        const val = document.getElementById("invite-code-input").value.trim().toUpperCase();
        state.inviteInput = val;
        if (val === "PRO-2026" || val === "OPTIONS2026") {
          state.unlockedPrivateGroup = true;
          toast("Private group unlocked!");
        } else {
          toast("Try code: PRO-2026");
        }
        render();
      });
    }

    // Account
    const accForm = document.getElementById("account-profile-form");
    if (accForm) {
      accForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const full_name = document.getElementById("acc-name").value.trim();
        const preferred_lang = document.getElementById("acc-lang").value;
        const level = document.getElementById("acc-level").value;
        state.profile = await OA.Backend.updateProfile(state.profile.id, {
          full_name,
          preferred_lang,
          level
        });
        state.lang = preferred_lang;
        toast(state.lang === "es" ? "Perfil actualizado" : "Profile updated");
        render();
      });
    }
    const copyRefBtn = document.getElementById("copy-ref-btn");
    if (copyRefBtn) {
      copyRefBtn.addEventListener("click", () => {
        const val = document.getElementById("ref-link-input").value;
        navigator.clipboard && navigator.clipboard.writeText(val);
        toast(state.lang === "es" ? "Enlace copiado" : "Referral link copied");
      });
    }

    // Admin panel
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.adminTab = btn.getAttribute("data-admin-tab");
        render();
      });
    });
    document.querySelectorAll("[data-admin-role]").forEach((sel) => {
      sel.addEventListener("change", async (e) => {
        const uid = sel.getAttribute("data-admin-role");
        await OA.Backend.adminUpdateUser(uid, { role: e.target.value });
        state.adminData = await OA.Backend.fetchAdminMetrics();
        toast("Role updated");
        render();
      });
    });
    document.querySelectorAll("[data-admin-plan]").forEach((sel) => {
      sel.addEventListener("change", async (e) => {
        const uid = sel.getAttribute("data-admin-plan");
        await OA.Backend.adminUpdateUser(uid, { plan: e.target.value });
        state.adminData = await OA.Backend.fetchAdminMetrics();
        toast("Membership plan updated");
        render();
      });
    });
    const admLessonForm = document.getElementById("admin-lesson-form");
    if (admLessonForm) {
      admLessonForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const lesson = {
          id: "c-" + Date.now(),
          level: document.getElementById("adm-l-level").value,
          order_index: 100 + state.customLessons.length,
          duration_min: Number(document.getElementById("adm-l-dur").value) || 12,
          title_es: document.getElementById("adm-l-tes").value.trim(),
          title_en: document.getElementById("adm-l-ten").value.trim(),
          summary_es: document.getElementById("adm-l-ses").value.trim(),
          summary_en: document.getElementById("adm-l-sen").value.trim(),
          body_es: document.getElementById("adm-l-bes").value.trim(),
          body_en: document.getElementById("adm-l-ben").value.trim()
        };
        const saved = await OA.Backend.publishCustomLesson(lesson, state.profile.id);
        state.customLessons.push(saved);
        toast("Custom lesson published!");
        render();
      });
    }
    const admSessForm = document.getElementById("admin-session-form");
    if (admSessForm) {
      admSessForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const row = await OA.Backend.createLiveSession({
          title_es: document.getElementById("adm-s-tes").value.trim(),
          title_en: document.getElementById("adm-s-ten").value.trim(),
          instructor_name: document.getElementById("adm-s-inst").value.trim(),
          level: document.getElementById("adm-s-lvl").value,
          scheduled_at: new Date(document.getElementById("adm-s-dt").value).toISOString(),
          tier_required: document.getElementById("adm-s-tier").value
        });
        state.sessions.push(row);
        toast("Live session scheduled!");
        render();
      });
    }
    const admSupaBtn = document.getElementById("adm-open-supa-btn");
    if (admSupaBtn) admSupaBtn.addEventListener("click", openSupabaseModal);
  }

  // ==================== BOOTSTRAP ====================
  async function init() {
    applyTheme();
    applyLang();
    if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
    OA.Backend.initClient();
    if (OA.Backend.getMode() === "supabase") {
      try {
        const session = await OA.Backend.getSession();
        if (session && session.user) {
          await loadAuthenticatedSession(session.user.id);
        }
      } catch (err) {
        console.warn("Supabase session restore failed:", err);
      }
    }
    render();
  }

  window.addEventListener("DOMContentLoaded", init);
})();
