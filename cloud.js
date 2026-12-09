/* Ascension Pal — optional Supabase email login and cloud save.
   Dormant unless supabase-config.js supplies both a project URL and anon key.
   When dormant this file makes no requests and never touches the DOM. */
(() => {
  'use strict';

  const CFG = window.ASCENSION_SUPABASE || {};
  const PROJECT_URL = String(CFG.url || '').trim();
  const ANON_KEY = String(CFG.anonKey || '').trim();
  if (!PROJECT_URL || !ANON_KEY) return;

  const KEY = 'ascensionPal.demo.v1';
  const TABLE = 'ascension_state';
  const SDK_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  const DISMISS_KEY = 'ascensionPal.cloudDemoDismissed';
  const SAVED_AT_KEY = 'ascensionPal.cloudSavedAt';
  const MAX_RETRIES = 5;
  const RETRY_MS = 5000;

  const nativeSetItem = Storage.prototype.setItem;
  const nativeGetItem = Storage.prototype.getItem;
  const nativeRemoveItem = Storage.prototype.removeItem;

  let client = null;
  let currentUser = null;
  let syncTimer = null;
  let retryTimer = null;
  let retryCount = 0;
  let pendingSnapshot = null;
  let syncing = false;
  let busy = false;
  let dismissed = false;

  const one = (sel) => document.querySelector(sel);

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function setGateError(message) {
    const el = one('#auth-error');
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.textContent = message;
    el.hidden = false;
  }

  function cloudNotice(message) {
    const toast = one('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    setTimeout(() => { toast.hidden = true; }, 4200);
  }

  function buildGate() {
    if (one('#auth-gate')) return;
    const gate = document.createElement('div');
    gate.id = 'auth-gate';
    gate.className = 'auth-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'auth-title');
    gate.hidden = true;
    gate.innerHTML = `
      <div class="auth-panel">
        <p class="kicker">Ascension Pal</p>
        <h1 id="auth-title">Save your plan online</h1>
        <p class="lede">Sign in with email to keep this plan across devices. No account needed for the demo.</p>
        <form id="auth-form" novalidate>
          <label class="field">
            <span class="field-label">Email</span>
            <input id="auth-email" name="email" type="email" autocomplete="email" inputmode="email" spellcheck="false" required>
          </label>
          <label class="field">
            <span class="field-label">Password</span>
            <input id="auth-password" name="password" type="password" autocomplete="current-password" minlength="6" required>
          </label>
          <p class="field-error" id="auth-error" role="alert" hidden></p>
          <button class="btn btn-primary btn-block" id="auth-signin" type="submit">Sign in</button>
        </form>
        <div class="auth-actions">
          <button class="btn btn-secondary btn-block" id="auth-signup" type="button">Create account</button>
          <button class="btn btn-text btn-block" id="auth-demo" type="button">Continue as demo</button>
        </div>
        <p class="fineprint">Demo mode stores everything in this browser. Signing in saves a copy to your own Supabase project.</p>
      </div>`;
    document.body.appendChild(gate);
  }

  function showGate() {
    const gate = one('#auth-gate');
    if (!gate) return;
    gate.hidden = false;
    document.documentElement.style.overflow = 'hidden';
  }

  function hideGate() {
    const gate = one('#auth-gate');
    if (gate) gate.hidden = true;
    document.documentElement.style.overflow = '';
  }

  function chooseDemo() {
    dismissed = true;
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (e) { /* no-op */ }
    hideGate();
  }

  function setBusy(value) {
    const signin = one('#auth-signin');
    const signup = one('#auth-signup');
    if (signin) {
      signin.disabled = value;
      signin.textContent = value ? 'Working…' : 'Sign in';
    }
    if (signup) signup.disabled = value;
  }

  function bindGate() {
    const form = one('#auth-form');
    if (form) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        submitAuth('signin');
      });
    }
    const signup = one('#auth-signup');
    if (signup) signup.addEventListener('click', () => submitAuth('signup'));
    const demo = one('#auth-demo');
    if (demo) demo.addEventListener('click', chooseDemo);
  }

  function loadSdk() {
    return new Promise((resolve, reject) => {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = SDK_URL;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Could not load the sign-in library.'));
      document.head.appendChild(script);
    });
  }

  function renderBadge(user) {
    let badge = one('#account-badge');
    if (!badge) {
      const header = one('.app-header');
      const settings = one('#settings-btn');
      if (!header) return;
      badge = document.createElement('div');
      badge.id = 'account-badge';
      badge.className = 'account-badge';
      header.insertBefore(badge, settings);
    }
    badge.innerHTML = `<span class="account-email">${esc(user.email || 'Signed in')}</span>` +
      '<button class="account-out" id="account-signout" type="button">Sign out</button>';
    const out = one('#account-signout');
    if (out) out.addEventListener('click', signOut);
    const strip = one('#demo-strip');
    if (strip) strip.innerHTML = '<strong>DEMO</strong> · sample data · signed in';
  }

  function readLocal() {
    try { return nativeGetItem.call(localStorage, KEY); } catch (e) { return null; }
  }

  function readSavedAt() {
    try { return Date.parse(nativeGetItem.call(localStorage, SAVED_AT_KEY) || '') || 0; }
    catch (e) { return 0; }
  }

  function rememberSavedAt(stamp) {
    if (!stamp) return;
    try { nativeSetItem.call(localStorage, SAVED_AT_KEY, stamp); } catch (e) { /* no-op */ }
  }

  function scheduleRetry() {
    if (retryTimer || retryCount >= MAX_RETRIES) return;
    retryCount += 1;
    retryTimer = setTimeout(flush, RETRY_MS);
  }

  async function upsertState(user, data) {
    const stamp = new Date().toISOString();
    const { error } = await client.from(TABLE).upsert({
      user_id: user.id,
      data,
      updated_at: stamp,
    }, { onConflict: 'user_id' });
    if (error) throw error;
    return stamp;
  }

  async function uploadSnapshot(user) {
    const raw = readLocal();
    let data = {};
    if (raw) {
      try { data = JSON.parse(raw); } catch (e) { data = {}; }
    }
    try {
      rememberSavedAt(await upsertState(user, data));
      retryCount = 0;
    } catch (e) {
      // Keep the snapshot so a later write, reconnect or timer can land it.
      pendingSnapshot = raw || '{}';
      scheduleRetry();
      throw e;
    }
  }

  async function activate(user) {
    currentUser = user;
    hideGate();
    renderBadge(user);
    try {
      const { data: row, error } = await client.from(TABLE)
        .select('data, updated_at').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      const localRaw = readLocal();
      const hasRow = Boolean(row && row.data && typeof row.data === 'object');
      if (!hasRow) {
        await uploadSnapshot(user);
        return;
      }
      const cloudAt = Date.parse(row.updated_at || '') || 0;
      const localAt = readSavedAt();
      if (!localRaw || cloudAt > localAt) {
        nativeSetItem.call(localStorage, KEY, JSON.stringify(row.data));
        if (row.updated_at) rememberSavedAt(row.updated_at);
        location.reload();
        return;
      }
      if (localAt > cloudAt) {
        await uploadSnapshot(user);
      }
      // Equal timestamps: the two copies already agree, nothing to sync.
    } catch (e) {
      cloudNotice('Signed in, but cloud save is unavailable. The app will keep working locally.');
    }
  }

  async function submitAuth(mode) {
    if (busy) return;
    if (!client) {
      setGateError('Sign-in is still loading. Try again in a moment, or continue as demo.');
      return;
    }
    const emailEl = one('#auth-email');
    const passEl = one('#auth-password');
    const email = emailEl ? emailEl.value.trim() : '';
    const password = passEl ? passEl.value : '';
    if (!email || !password) {
      setGateError('Enter an email and a password.');
      return;
    }
    busy = true;
    setBusy(true);
    setGateError('');
    try {
      const result = mode === 'signup'
        ? await client.auth.signUp({ email, password })
        : await client.auth.signInWithPassword({ email, password });
      if (result.error) {
        setGateError(result.error.message || 'Sign-in failed.');
        return;
      }
      const session = result.data && result.data.session;
      if (session && session.user) {
        await activate(session.user);
      } else if (mode === 'signup' && result.data && result.data.user) {
        setGateError('Account created. Check your email to confirm, then sign in.');
      } else {
        setGateError('Sign-in did not return a session.');
      }
    } catch (e) {
      setGateError(e && e.message ? e.message : 'Sign-in failed.');
    } finally {
      busy = false;
      setBusy(false);
    }
  }

  async function signOut() {
    if (busy) return;
    busy = true;
    clearTimeout(syncTimer);
    syncTimer = null;
    clearTimeout(retryTimer);
    retryTimer = null;
    retryCount = 0;
    pendingSnapshot = null;
    try {
      if (client) await client.auth.signOut();
    } catch (e) { /* the local copy is still removed */ }
    currentUser = null;
    try { nativeRemoveItem.call(localStorage, KEY); } catch (e) { /* no-op */ }
    location.reload();
  }

  function scheduleSync(key, value) {
    if (!currentUser || key !== KEY) return;
    pendingSnapshot = value;
    retryCount = 0;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(flush, 1500);
  }

  async function flush() {
    syncTimer = null;
    clearTimeout(retryTimer);
    retryTimer = null;
    if (!client || !currentUser || !pendingSnapshot || syncing) return;
    const snapshot = pendingSnapshot;
    let data;
    try { data = JSON.parse(snapshot); } catch (e) { pendingSnapshot = null; return; }
    syncing = true;
    try {
      const stamp = await upsertState(currentUser, data);
      if (pendingSnapshot === snapshot) {
        pendingSnapshot = null;
        rememberSavedAt(stamp);
      }
      retryCount = 0;
    } catch (e) {
      // Never drop the pending snapshot on failure: the next write, the
      // online event or the bounded timer retries it.
      cloudNotice('Cloud save did not complete. Your data is still saved in this browser.');
      scheduleRetry();
    } finally {
      syncing = false;
    }
  }

  // Capture the app's own saves; every other storage key passes straight through.
  Storage.prototype.setItem = function (key, value) {
    nativeSetItem.call(this, key, value);
    if (this === window.localStorage && typeof key === 'string' && key.indexOf('ascensionPal.') === 0) {
      if (key === KEY) rememberSavedAt(new Date().toISOString());
      scheduleSync(key, value);
    }
  };

  // Delete-all removes the snapshot; signed in, push an empty state so a
  // reload cannot resurrect the deleted cloud row.
  Storage.prototype.removeItem = function (key) {
    nativeRemoveItem.call(this, key);
    if (this === window.localStorage && key === KEY && currentUser) {
      pendingSnapshot = '{}';
      retryCount = 0;
      clearTimeout(syncTimer);
      syncTimer = null;
      flush();
    }
  };

  function init() {
    try { dismissed = sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { dismissed = false; }
    buildGate();
    bindGate();
    if (!dismissed) showGate();
    window.addEventListener('online', () => { if (pendingSnapshot) flush(); });
    loadSdk()
      .then(() => {
        client = window.supabase.createClient(PROJECT_URL, ANON_KEY);
        return client.auth.getSession();
      })
      .then((result) => {
        const session = result && result.data && result.data.session;
        if (session && session.user && !dismissed) activate(session.user);
      })
      .catch(() => {
        setGateError('Sign-in is unavailable right now. You can still use the demo.');
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
