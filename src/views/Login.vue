<template>
  <div class="governance-shell min-h-screen text-slate-200">
    <div class="governance-grid" aria-hidden="true" />

    <div class="relative z-10 flex min-h-screen flex-col">
      <!-- Security & telemetry ribbon -->
      <header class="telemetry-ribbon">
        <p class="telemetry-brand">
          PHARMEXCEL GLOBAL <span class="text-amber-500">//</span> BACK-OFFICE OPERATIONS &amp; NDA GOVERNANCE CONSOLE
        </p>
        <div class="telemetry-meta">
          <span><span class="status-dot status-dot-emerald" /> CORE API: ONLINE</span>
          <span class="hidden sm:inline">REGION: EAST AFRICA (UG)</span>
          <span class="hidden md:inline">AUDIT LOGGING: ENFORCED</span>
        </div>
      </header>

      <main class="flex flex-1 items-center justify-center px-4 py-10">
        <div class="w-full max-w-[440px]">
          <section class="governance-card" aria-labelledby="governance-title">
            <div class="card-hairline" aria-hidden="true" />

            <div class="text-center">
              <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center">
                <svg viewBox="0 0 64 64" class="h-16 w-16" aria-hidden="true">
                  <defs>
                    <linearGradient id="gov-accent" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stop-color="#F59E0B" />
                      <stop offset="1" stop-color="#10B981" />
                    </linearGradient>
                  </defs>
                  <path d="M32 3 57 17v24L32 61 7 41V17Z" fill="#0B1120" stroke="url(#gov-accent)" stroke-width="1.8" />
                  <path d="M32 15 46 23v15L32 46 18 38V23Z" fill="none" stroke="#F59E0B" stroke-opacity=".55" stroke-width="1.2" />
                  <path d="M32 22v13M25.5 28.5h13" stroke="#10B981" stroke-width="2" stroke-linecap="round" />
                </svg>
              </div>

              <p class="text-[10px] font-bold uppercase tracking-[0.24em] text-amber-400">
                Restricted access
              </p>
              <h1 id="governance-title" class="mt-2 text-xl font-bold tracking-tight text-white">
                Back-Office Administration Portal
              </h1>
              <p class="mx-auto mt-2 max-w-sm text-[11px] leading-5 text-slate-400">
                Restricted Access — Platform Operations, Finance, Pharmacist Governance &amp; NDA
                Regulatory Personnel Only.
              </p>
            </div>

            <ul class="mt-5 flex flex-wrap justify-center gap-1.5" aria-label="Authorized back-office roles">
              <li v-for="role in clearanceRoles" :key="role.label" :class="['clearance-pill', role.tone]">
                {{ role.label }}
              </li>
            </ul>

            <form class="mt-6 space-y-4" @submit.prevent="handleSubmit">
              <div>
                <label for="admin-email" class="field-label">Staff / regulatory email</label>
                <div class="relative">
                  <span class="input-leading-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </span>
                  <input
                    id="admin-email"
                    v-model.trim="form.email"
                    type="email"
                    autocomplete="username"
                    class="console-input pl-10 pr-10"
                    :class="emailStateClass"
                    placeholder="admin@pharmexcel.global"
                    required
                    @blur="emailTouched = true"
                  />
                  <button
                    v-if="form.email"
                    type="button"
                    class="input-trailing-button"
                    aria-label="Clear email address"
                    @click="form.email = ''"
                  >
                    ✕
                  </button>
                </div>
                <p v-if="emailTouched && !emailValid" class="field-hint text-rose-400">
                  Enter a valid staff or regulatory email address.
                </p>
              </div>

              <div>
                <label for="admin-password" class="field-label">Password</label>
                <div class="relative">
                  <input
                    id="admin-password"
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    autocomplete="current-password"
                    class="console-input pr-16"
                    placeholder="Enter your password"
                    required
                    @keydown="updateCapsLock"
                    @keyup="updateCapsLock"
                  />
                  <button
                    type="button"
                    class="input-trailing-button text-[10px] font-bold uppercase tracking-wide"
                    :aria-label="showPassword ? 'Hide password' : 'Show password'"
                    @click="showPassword = !showPassword"
                  >
                    {{ showPassword ? 'Hide' : 'Show' }}
                  </button>
                </div>
                <p v-if="capsLock" class="field-hint flex items-center gap-1 text-amber-400">
                  <span aria-hidden="true">⚠</span> Caps Lock is ON
                </p>
              </div>

              <div v-if="displayError" role="alert" class="error-banner">
                <span class="mt-0.5 shrink-0 text-rose-400" aria-hidden="true">◆</span>
                <span>{{ displayError }}</span>
              </div>

              <button type="submit" class="console-submit w-full" :disabled="isLoading">
                <span v-if="isLoading" class="submit-spinner" aria-hidden="true" />
                <span>{{ isLoading ? 'Authenticating…' : 'Authenticate to Operations Console' }}</span>
                <span v-if="!isLoading" aria-hidden="true">→</span>
              </button>
            </form>

            <div class="mt-5 border-t border-slate-800 pt-4 text-center">
              <a :href="webPortalUrl" class="text-[11px] font-medium text-slate-400 transition hover:text-amber-300">
                Looking for Student, Instructor, or Institution Portal?
                <span class="font-bold text-amber-400">Go to PharmExcel Web →</span>
              </a>
            </div>
          </section>

          <p class="mt-4 text-center text-[10px] leading-4 text-slate-500">
            Authorized PharmExcel staff and NDA regulatory personnel only. Credential use is monitored.
          </p>
        </div>
      </main>

      <footer class="compliance-footer">
        <div class="space-y-0.5">
          <p class="font-bold uppercase tracking-[0.12em] text-slate-400">
            <span class="text-amber-500">◆</span> Uganda National Drug Authority (NDA) Registry Governance
          </p>
          <p>All back-office authentication and catalog actions are cryptographically audit-logged.</p>
        </div>
        <RouterLink to="/uganda-dpa-2021" class="font-semibold text-emerald-400 underline-offset-2 hover:text-emerald-300 hover:underline">
          Uganda Data Protection and Privacy Act (2021) →
        </RouterLink>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { BACKOFFICE_ACCESS_DENIED_MESSAGE, isBackOfficeRole } from '@/utils/backOffice';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const isLoading = ref(false);
const error = ref(null);
const form = ref({ email: '', password: '' });
const showPassword = ref(false);
const capsLock = ref(false);
const emailTouched = ref(false);

const clearanceRoles = [
  { label: 'Super Admin', tone: 'clearance-pill-amber' },
  { label: 'Admin', tone: 'clearance-pill-emerald' },
  { label: 'NDA Reviewer', tone: 'clearance-pill-amber' },
];

const portalNotice = computed(() =>
  route.query.error === 'unauthorized_portal' ? BACKOFFICE_ACCESS_DENIED_MESSAGE : null,
);
const displayError = computed(() => error.value || portalNotice.value);

const emailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email.trim()));
const emailStateClass = computed(() => {
  if (!emailTouched.value) return '';
  return emailValid.value ? 'is-valid' : 'is-invalid';
});

const webPortalUrl =
  import.meta.env.VITE_WEB_URL ||
  (typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'http://localhost:5173'
    : 'https://pharmexcel.global');

function updateCapsLock(event) {
  capsLock.value =
    typeof event.getModifierState === 'function' && event.getModifierState('CapsLock');
}

function landingPath(role) {
  if (['nda_officer', 'nda_reviewer', 'pharmacist'].includes(role)) return '/admin/drug-catalog';
  if (role === 'accounts_manager') return '/admin/personal-subscriptions';
  if (role === 'university_staff') return '/admin/telemetry';
  if (role === 'instructor') return '/admin/assessment';
  return '/admin/dashboard';
}

function friendlyError(message) {
  const raw = message && typeof message === 'object' ? message.message : message;
  const text = String(raw || 'Authentication failed.');
  if (/institution subdomain/i.test(text)) {
    return `${text} This is the back-office console; institutional accounts must use their campus subdomain.`;
  }
  if (/personal subscription/i.test(text)) {
    return `${text} Personal subscription accounts should use the PharmExcel Web portal.`;
  }
  return text;
}

async function handleSubmit() {
  isLoading.value = true;
  error.value = null;
  try {
    const result = await authStore.login(form.value);
    const role = result?.user?.role ?? authStore.user?.role;
    if (!isBackOfficeRole(role)) {
      await authStore.logout();
      error.value =
        'Access Denied: This console is restricted to PharmExcel Global back-office staff. Use PharmExcel Web for Student, Instructor, Institution, or Personal accounts.';
      return;
    }
    const requested =
      typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
        ? route.query.redirect
        : null;
    router.push(requested || landingPath(role));
  } catch (err) {
    error.value = friendlyError(authStore.error || 'Authentication failed.');
  } finally {
    isLoading.value = false;
  }
}
</script>

<style scoped>
.governance-shell {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 18% 0%, #111827 0%, #090d16 46%, #070a12 100%);
}

.governance-grid {
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(rgba(148, 163, 184, 0.16) 1px, transparent 1px),
    linear-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.08) 1px, transparent 1px);
  background-size: 24px 24px, 96px 96px, 96px 96px;
  mask-image: radial-gradient(ellipse at center, black 18%, transparent 76%);
  -webkit-mask-image: radial-gradient(ellipse at center, black 18%, transparent 76%);
}

.telemetry-ribbon {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 18px;
  border-bottom: 1px solid #1e293b;
  background: rgba(9, 13, 22, 0.92);
  padding: 8px 16px;
  color: #94a3b8;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  backdrop-filter: blur(10px);
}

.telemetry-brand {
  min-width: 0;
  color: #cbd5e1;
}

.telemetry-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}

.status-dot {
  display: inline-block;
  height: 6px;
  width: 6px;
  margin-right: 5px;
  border-radius: 999px;
  vertical-align: middle;
}

.status-dot-emerald {
  background: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.14);
}

.governance-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #1e293b;
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(17, 24, 39, 0.96), rgba(15, 23, 42, 0.92));
  padding: 28px;
  box-shadow:
    0 28px 90px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(18px);
}

.card-hairline {
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(245, 158, 11, 0.7), rgba(16, 185, 129, 0.7), transparent);
}

.clearance-pill {
  border-radius: 999px;
  border: 1px solid;
  padding: 3px 8px;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.clearance-pill-amber {
  border-color: rgba(245, 158, 11, 0.24);
  background: rgba(245, 158, 11, 0.07);
  color: #fcd34d;
}

.clearance-pill-emerald {
  border-color: rgba(16, 185, 129, 0.24);
  background: rgba(16, 185, 129, 0.07);
  color: #6ee7b7;
}

.field-label {
  display: block;
  margin-bottom: 6px;
  color: #cbd5e1;
  font-size: 11px;
  font-weight: 600;
}

.field-hint {
  margin-top: 5px;
  font-size: 10px;
  line-height: 1.4;
}

.console-input {
  width: 100%;
  border: 1px solid #1e293b;
  border-radius: 8px;
  background: #0b1120;
  padding: 10px 12px;
  color: #e2e8f0;
  font-size: 13px;
  transition: border-color 140ms ease, box-shadow 140ms ease, background 140ms ease;
}

.console-input::placeholder {
  color: #475569;
}

.console-input:hover {
  border-color: #334155;
}

.console-input:focus {
  outline: none;
  border-color: #f59e0b;
  background: #0a0f1c;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.16);
}

.console-input.is-invalid {
  border-color: #7f1d1d;
}

.console-input.is-valid {
  border-color: rgba(16, 185, 129, 0.5);
}

.input-leading-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  height: 16px;
  width: 16px;
  transform: translateY(-50%);
  color: #64748b;
}

.input-leading-icon svg {
  height: 16px;
  width: 16px;
}

.input-trailing-button {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  border: 0;
  border-radius: 5px;
  background: transparent;
  padding: 4px 6px;
  color: #94a3b8;
}

.input-trailing-button:hover {
  background: #1e293b;
  color: #e2e8f0;
}

.console-submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 8px;
  border: 1px solid rgba(245, 158, 11, 0.55);
  background: linear-gradient(180deg, #f59e0b, #d97706);
  padding: 11px 14px;
  color: #0b1120;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.01em;
  transition: filter 140ms ease, transform 140ms ease;
}

.console-submit:hover:not(:disabled) {
  filter: brightness(1.08);
}

.console-submit:active:not(:disabled) {
  transform: translateY(1px);
}

.console-submit:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.submit-spinner {
  height: 14px;
  width: 14px;
  animation: spin 0.8s linear infinite;
  border: 2px solid rgba(11, 17, 32, 0.3);
  border-top-color: #0b1120;
  border-radius: 999px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  border: 1px solid rgba(244, 63, 94, 0.28);
  border-radius: 8px;
  background: rgba(127, 29, 29, 0.18);
  padding: 9px 10px;
  color: #fecdd3;
  font-size: 11px;
  line-height: 1.5;
}

.compliance-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 20px;
  border-top: 1px solid #1e293b;
  background: rgba(9, 13, 22, 0.9);
  padding: 12px 16px;
  color: #64748b;
  font-size: 9.5px;
  line-height: 1.5;
  backdrop-filter: blur(10px);
}

@media (max-width: 640px) {
  .governance-card {
    padding: 22px 18px;
  }

  .telemetry-ribbon {
    padding: 8px 12px;
  }

  .compliance-footer {
    padding: 12px;
  }
}
</style>
