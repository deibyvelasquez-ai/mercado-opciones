window.OA = window.OA || {};

(function (OA) {
  const CFG_KEY = "oa_supabase_cfg";
  const DEMO_KEY = "oa_demo_store_v1";

  const DEFAULT_SESSIONS = [
    {
      id: "ls-1",
      title_es: "Fundamentos: Cómo leer una cadena de opciones CALL y PUT",
      title_en: "Fundamentals: How to read a CALL & PUT options chain",
      instructor_name: "Elena Vance (Edu)",
      level: "beginner",
      scheduled_at: new Date(Date.now() + 2 * 86400000).toISOString(),
      tier_required: "free"
    },
    {
      id: "ls-2",
      title_es: "Taller práctico: Covered Calls paso a paso en mercado lateral",
      title_en: "Hands-on Workshop: Step-by-step Covered Calls in sideways markets",
      instructor_name: "Carlos Méndez",
      level: "intermediate",
      scheduled_at: new Date(Date.now() + 5 * 86400000).toISOString(),
      tier_required: "premium"
    },
    {
      id: "ls-3",
      title_es: "Gestión de riesgo en Iron Condor y volatilidad implícita",
      title_en: "Risk Management in Iron Condors & Implied Volatility",
      instructor_name: "Elena Vance (Edu)",
      level: "advanced",
      scheduled_at: new Date(Date.now() + 8 * 86400000).toISOString(),
      tier_required: "community"
    }
  ];

  const DEFAULT_POSTS = [
    {
      id: "cp-1",
      author_name: "Lucía R. (Student)",
      group_slug: "beginners",
      title: "¿Cómo calcular rápido el punto de equilibrio de una CALL?",
      body: "Estaba practicando en el simulador con AAPL Strike $200 y prima $5. Al sumar Strike + Prima obtengo $205, ¿siempre funciona así para Long Call?",
      created_at: new Date(Date.now() - 3600 * 1000 * 5).toISOString()
    },
    {
      id: "cp-2",
      author_name: "Carlos M. (Instructor)",
      group_slug: "advanced",
      title: "Comparativa pre-vencimiento vs vencimiento en Strategy Lab",
      body: "Recuerden mover el control de IV% en Strategy Lab cuando analicen spreads: antes del vencimiento la curva dorada muestra el impacto del valor temporal.",
      created_at: new Date(Date.now() - 3600 * 1000 * 14).toISOString()
    }
  ];

  function getSavedConfig() {
    const globalCfg = window.OPTIONS_ACADEMY_CONFIG || {};
    let localCfg = {};
    try {
      localCfg = JSON.parse(localStorage.getItem(CFG_KEY) || "{}");
    } catch (_) {}
    const url = (localCfg.SUPABASE_URL || globalCfg.SUPABASE_URL || "").trim();
    const anonKey = (localCfg.SUPABASE_ANON_KEY || globalCfg.SUPABASE_ANON_KEY || "").trim();
    return { url, anonKey };
  }

  function saveConfig(url, anonKey) {
    localStorage.setItem(
      CFG_KEY,
      JSON.stringify({ SUPABASE_URL: url.trim(), SUPABASE_ANON_KEY: anonKey.trim() })
    );
  }

  function clearConfig() {
    localStorage.removeItem(CFG_KEY);
  }

  function loadDemoStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(DEMO_KEY) || "null");
      if (raw) return raw;
    } catch (_) {}
    const initial = {
      profile: {
        id: "demo-student-01",
        email: "demo@optionsacademy.edu",
        full_name: "Alex Rivera (Demo)",
        role: "student",
        preferred_lang: "es",
        preferred_theme: "dark",
        level: "beginner",
        plan: "free",
        virtual_balance: 10000,
        referral_code: "OA2026DEMO"
      },
      completedLessons: ["b-01", "b-02", "b-03", "b-04"],
      customLessons: [],
      attempts: [],
      trades: [
        {
          id: "demo-tr-1",
          symbol: "AAPL",
          option_type: "CALL",
          side: "BUY",
          strike: 200,
          expiry_date: new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 10),
          premium: 5.0,
          contracts: 1,
          entry_spot: 198,
          exit_spot: null,
          pnl_demo: 0,
          status: "open",
          created_at: new Date().toISOString()
        }
      ],
      posts: DEFAULT_POSTS,
      sessions: DEFAULT_SESSIONS,
      demoUsersDirectory: [
        { id: "demo-student-01", email: "alex@optionsacademy.edu", full_name: "Alex Rivera", role: "student", plan: "free", level: "beginner" },
        { id: "demo-student-02", email: "sofia@optionsacademy.edu", full_name: "Sofía Navarro", role: "student", plan: "premium", level: "intermediate" },
        { id: "demo-inst-01", email: "carlos@optionsacademy.edu", full_name: "Carlos Méndez", role: "instructor", plan: "community", level: "advanced" }
      ]
    };
    localStorage.setItem(DEMO_KEY, JSON.stringify(initial));
    return initial;
  }

  function saveDemoStore(store) {
    localStorage.setItem(DEMO_KEY, JSON.stringify(store));
  }

  let client = null;
  let mode = "demo"; // 'supabase' | 'demo'

  function initClient() {
    const { url, anonKey } = getSavedConfig();
    if (url && anonKey && window.supabase && typeof window.supabase.createClient === "function") {
      client = window.supabase.createClient(url, anonKey);
      mode = "supabase";
    } else {
      client = null;
      mode = "demo";
    }
    return { mode, isConfigured: mode === "supabase" };
  }

  async function getSession() {
    if (mode !== "supabase" || !client) return null;
    const { data } = await client.auth.getSession();
    return data ? data.session : null;
  }

  async function signIn(email, password) {
    if (mode !== "supabase" || !client) throw new Error("Supabase not configured");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }

  async function signUp({ email, password, fullName, preferredLang, referredBy }) {
    if (mode !== "supabase" || !client) throw new Error("Supabase not configured");
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          preferred_lang: preferredLang,
          referred_by: referredBy || null
        }
      }
    });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    if (mode === "supabase" && client) {
      await client.auth.signOut();
    }
  }

  async function fetchUserData(userId) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      return {
        profile: store.profile,
        completedLessons: store.completedLessons,
        customLessons: store.customLessons,
        attempts: store.attempts,
        trades: store.trades,
        posts: store.posts,
        sessions: store.sessions
      };
    }

    const [profRes, progRes, customRes, attRes, trRes, postRes, sessRes] = await Promise.all([
      client.from("profiles").select("*").eq("id", userId).single(),
      client.from("lesson_progress").select("lesson_id").eq("user_id", userId).eq("completed", true),
      client.from("custom_lessons").select("*").order("order_index", { ascending: true }),
      client.from("assessment_attempts").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      client.from("simulator_trades").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      client.from("community_posts").select("*").order("created_at", { ascending: false }).limit(30),
      client.from("live_sessions").select("*").order("scheduled_at", { ascending: true })
    ]);

    if (profRes.error) throw profRes.error;

    return {
      profile: profRes.data,
      completedLessons: (progRes.data || []).map((r) => r.lesson_id),
      customLessons: customRes.data || [],
      attempts: attRes.data || [],
      trades: trRes.data || [],
      posts: postRes.data && postRes.data.length ? postRes.data : DEFAULT_POSTS,
      sessions: sessRes.data && sessRes.data.length ? sessRes.data : DEFAULT_SESSIONS
    };
  }

  async function updateProfile(userId, patch) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      store.profile = { ...store.profile, ...patch };
      saveDemoStore(store);
      return store.profile;
    }
    const { data, error } = await client.from("profiles").update(patch).eq("id", userId).select().single();
    if (error) throw error;
    return data;
  }

  async function toggleLessonComplete(userId, lessonId, completed) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      const set = new Set(store.completedLessons);
      if (completed) set.add(lessonId);
      else set.delete(lessonId);
      store.completedLessons = Array.from(set);
      saveDemoStore(store);
      return store.completedLessons;
    }
    if (completed) {
      const { error } = await client
        .from("lesson_progress")
        .upsert({ user_id: userId, lesson_id: lessonId, completed: true }, { onConflict: "user_id,lesson_id" });
      if (error) throw error;
    } else {
      const { error } = await client.from("lesson_progress").delete().eq("user_id", userId).eq("lesson_id", lessonId);
      if (error) throw error;
    }
    const { data } = await client.from("lesson_progress").select("lesson_id").eq("user_id", userId).eq("completed", true);
    return (data || []).map((r) => r.lesson_id);
  }

  async function recordAssessment(userId, attempt) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      const row = { id: "att-" + Date.now(), ...attempt, created_at: new Date().toISOString() };
      store.attempts.unshift(row);
      saveDemoStore(store);
      return row;
    }
    const { data, error } = await client
      .from("assessment_attempts")
      .insert({ user_id: userId, ...attempt })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async function createTrade(userId, trade, newBalance) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      const row = { id: "tr-" + Date.now(), ...trade, status: "open", pnl_demo: 0, created_at: new Date().toISOString() };
      store.trades.unshift(row);
      store.profile.virtual_balance = newBalance;
      saveDemoStore(store);
      return row;
    }
    const { data, error } = await client
      .from("simulator_trades")
      .insert({ user_id: userId, ...trade, status: "open" })
      .select()
      .single();
    if (error) throw error;
    await client.from("profiles").update({ virtual_balance: newBalance }).eq("id", userId);
    return data;
  }

  async function closeTrade(userId, tradeId, exitSpot, pnlDemo, newBalance) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      store.trades = store.trades.map((t) =>
        t.id === tradeId ? { ...t, status: "closed", exit_spot: exitSpot, pnl_demo: pnlDemo, closed_at: new Date().toISOString() } : t
      );
      store.profile.virtual_balance = newBalance;
      saveDemoStore(store);
      return store.trades.find((t) => t.id === tradeId);
    }
    const { data, error } = await client
      .from("simulator_trades")
      .update({ status: "closed", exit_spot: exitSpot, pnl_demo: pnlDemo, closed_at: new Date().toISOString() })
      .eq("id", tradeId)
      .select()
      .single();
    if (error) throw error;
    await client.from("profiles").update({ virtual_balance: newBalance }).eq("id", userId);
    return data;
  }

  async function createCommunityPost(userId, authorName, groupSlug, title, body) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      const row = { id: "cp-" + Date.now(), author_name: authorName, group_slug: groupSlug, title, body, created_at: new Date().toISOString() };
      store.posts.unshift(row);
      saveDemoStore(store);
      return row;
    }
    const { data, error } = await client
      .from("community_posts")
      .insert({ user_id: userId, author_name: authorName, group_slug: groupSlug, title, body })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  // Admin / Instructor functions
  async function fetchAdminMetrics() {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      return {
        users: store.demoUsersDirectory,
        totalCompletions: store.completedLessons.length,
        totalTrades: store.trades.length
      };
    }
    const [usersRes, progRes, trRes] = await Promise.all([
      client.from("profiles").select("id, email, full_name, role, plan, level, created_at").order("created_at", { ascending: false }),
      client.from("lesson_progress").select("id", { count: "exact", head: true }),
      client.from("simulator_trades").select("id", { count: "exact", head: true })
    ]);
    return {
      users: usersRes.data || [],
      totalCompletions: progRes.count || 0,
      totalTrades: trRes.count || 0
    };
  }

  async function adminUpdateUser(targetId, patch) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      store.demoUsersDirectory = store.demoUsersDirectory.map((u) => (u.id === targetId ? { ...u, ...patch } : u));
      if (store.profile.id === targetId) store.profile = { ...store.profile, ...patch };
      saveDemoStore(store);
      return;
    }
    const { error } = await client.from("profiles").update(patch).eq("id", targetId);
    if (error) throw error;
  }

  async function publishCustomLesson(lesson, authorId) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      store.customLessons.push({ ...lesson, author_id: authorId, published: true });
      saveDemoStore(store);
      return lesson;
    }
    const { data, error } = await client
      .from("custom_lessons")
      .insert({ ...lesson, author_id: authorId, published: true })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async function createLiveSession(session) {
    if (mode !== "supabase" || !client) {
      const store = loadDemoStore();
      const row = { id: "ls-" + Date.now(), ...session };
      store.sessions.push(row);
      saveDemoStore(store);
      return row;
    }
    const { data, error } = await client.from("live_sessions").insert(session).select().single();
    if (error) throw error;
    return data;
  }

  OA.Backend = {
    getMode: () => mode,
    getSavedConfig,
    saveConfig,
    clearConfig,
    initClient,
    getSession,
    signIn,
    signUp,
    signOut,
    fetchUserData,
    updateProfile,
    toggleLessonComplete,
    recordAssessment,
    createTrade,
    closeTrade,
    createCommunityPost,
    fetchAdminMetrics,
    adminUpdateUser,
    publishCustomLesson,
    createLiveSession
  };
})(window.OA);
