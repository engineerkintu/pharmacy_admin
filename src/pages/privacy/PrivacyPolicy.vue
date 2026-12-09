<template>
  <div class="min-h-screen bg-slate-50">
    <header class="border-b border-slate-200 bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 text-white">
      <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <RouterLink to="/" class="flex items-center gap-2.5 text-sm font-bold tracking-tight">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-sm font-bold">PX</span>
            PharmExcel Global
          </RouterLink>
          <div class="flex flex-wrap gap-2">
            <RouterLink to="/" class="rounded-lg border border-white/25 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10">
              Back to sign in
            </RouterLink>
            <RouterLink to="/privacy-policy" class="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-teal-900 transition hover:bg-teal-50">
              Privacy Policy
            </RouterLink>
            <RouterLink to="/uganda-dpa-2021" class="rounded-lg border border-white/25 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10">
              Uganda DPA 2021
            </RouterLink>
          </div>
        </div>
        <p class="mt-10 text-xs font-semibold uppercase tracking-[0.22em] text-teal-200">
          Uganda Data Protection and Privacy Act (2021)
        </p>
        <h1 class="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          Privacy, academic records, and institutional data protection
        </h1>
        <p class="mt-4 max-w-3xl text-sm leading-7 text-teal-50 sm:text-base">
          This notice explains the academic and institutional data PharmExcel Global
          processes, who can see it, how long it is retained, and how institutions
          can export the records they own under the Uganda Data Protection and
          Privacy Act, 2021.
        </p>
        <dl class="mt-8 grid gap-3 text-xs sm:grid-cols-3">
          <div class="rounded-xl border border-white/15 bg-white/5 px-4 py-3">
            <dt class="font-semibold uppercase tracking-wider text-teal-200">Effective</dt>
            <dd class="mt-1 text-sm font-medium">9 December 2026</dd>
          </div>
          <div class="rounded-xl border border-white/15 bg-white/5 px-4 py-3">
            <dt class="font-semibold uppercase tracking-wider text-teal-200">Notice version</dt>
            <dd class="mt-1 font-mono text-sm font-medium">{{ NOTICE_VERSION }}</dd>
          </div>
          <div class="rounded-xl border border-white/15 bg-white/5 px-4 py-3">
            <dt class="font-semibold uppercase tracking-wider text-teal-200">Jurisdiction</dt>
            <dd class="mt-1 text-sm font-medium">Republic of Uganda</dd>
          </div>
        </dl>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div class="space-y-5">
          <section
            v-for="section in sections"
            :id="section.id"
            :key="section.id"
            class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2 class="text-lg font-bold text-slate-900 sm:text-xl">{{ section.title }}</h2>
            <div class="mt-3 space-y-3 text-sm leading-6 text-slate-700">
              <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
              <ul v-if="section.items" class="list-disc space-y-2 pl-5">
                <li v-for="item in section.items" :key="item">{{ item }}</li>
              </ul>
              <div v-if="section.cards" class="grid gap-3 sm:grid-cols-2">
                <div v-for="card in section.cards" :key="card.title" class="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 class="font-semibold text-slate-900">{{ card.title }}</h3>
                  <p class="mt-1 text-slate-700">{{ card.body }}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside class="lg:sticky lg:top-6 lg:h-fit">
          <nav class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-label="On this page">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-slate-500">On this page</h2>
            <ol class="mt-3 space-y-1.5 text-sm">
              <li v-for="(section, index) in sections" :key="section.id">
                <a :href="`#${section.id}`" class="block rounded-lg px-2 py-1.5 text-slate-600 transition hover:bg-teal-50 hover:text-teal-800">
                  {{ index + 1 }}. {{ section.label }}
                </a>
              </li>
            </ol>
            <div class="mt-4 rounded-xl border border-teal-100 bg-teal-50 p-3 text-xs leading-5 text-teal-900">
              Institution administrators can export their own institution’s academic
              records from the institution lifecycle drawer.
            </div>
          </nav>
        </aside>
      </div>
    </main>
  </div>
</template>

<script setup>
const NOTICE_VERSION = 'UG-DPA-2021-v1';

const sections = [
  {
    id: 'who-we-are',
    label: 'Who we are and scope',
    title: '1. Who we are and scope',
    paragraphs: [
      'PharmExcel Global provides a virtual pharmacy, compounding, and clinical simulation learning platform to universities, colleges, and other institutions. Each institution receives an isolated tenant on a *.pharmexcel.global subdomain and remains the data controller for its academic records.',
      'This notice applies to learners, instructors, university staff, institution administrators, and platform operators who use the service. It covers academic and institutional records only.',
    ],
  },
  {
    id: 'data-we-collect',
    label: 'Academic and institutional data',
    title: '2. Academic and institutional data we collect',
    paragraphs: ['We process only the records needed to run teaching, assessment, and institutional administration.'],
    cards: [
      { title: 'Identity and roster', body: 'Name, institutional email, registration number, role, class, semester, academic year, enrollment and account status.' },
      { title: 'Learning and assessment', body: 'Exercises, practicals, tests, examinations, attempts, scores, grades, scorecards, feedback, and simulation activity needed to explain a result.' },
      { title: 'Institutional administration', body: 'Class and instructor assignments, academic term configuration, account status and access administration.' },
      { title: 'Security and audit', body: 'Login and access events, consent acknowledgement version and time, and immutable export evidence with checksums.' },
    ],
  },
  {
    id: 'lawful-basis',
    label: 'Lawful basis and consent',
    title: '3. Lawful basis and consent',
    paragraphs: [
      'Institutions process academic records to deliver education, assess learners, safeguard patients in simulations, and administer enrolment. PharmExcel Global processes those records on the institution’s instructions and for platform security, support, and legal compliance.',
      `On first login, learners must acknowledge this notice. We store the acknowledgement timestamp and notice version (${NOTICE_VERSION}) so that we can show an updated notice if the processing changes.`,
    ],
  },
  {
    id: 'visibility',
    label: 'Who can see your records',
    title: '4. Who can see your records',
    paragraphs: ['Classmates cannot view your grades, scorecards, or private academic records. Platform staff cannot browse another institution’s academic records outside an authorised support or compliance process.'],
    items: [
      'Student — own classes, activities, results, and scorecards.',
      'Instructor — students, activities, results, and simulation evidence for the classes they teach.',
      'Institution administrator / university staff — institution-wide roster, classes, results, and academic reports for their own tenant only.',
      'PharmExcel platform staff — only the access needed for support, security, and catalogue operations under confidentiality obligations.',
    ],
  },
  {
    id: 'synthetic-patients',
    label: '100% synthetic patient guarantee',
    title: '5. 100% synthetic patient guarantee',
    paragraphs: [
      'Every patient profile used in PharmExcel simulations is 100% synthetic. Simulated patients are fictional training constructs. They are not derived from real patient records, hospital admissions, prescriptions, or identifiable individuals.',
      'Exercise and practical records therefore describe learner performance against a fictional scenario. They are not clinical records and must not be treated as a source of real-world patient information.',
    ],
  },
  {
    id: 'tenant-isolation',
    label: 'Multi-tenant isolation',
    title: '6. Multi-tenant isolation',
    paragraphs: ['Each institution operates in a separate tenant addressed through its *.pharmexcel.global subdomain. Tenant resolution, role checks, and database queries scope academic data to the authenticated user’s institution.'],
    items: [
      'Institution administrators and university staff can act only within their own institution.',
      'Exports contain no records from another institution or tenant.',
      'National catalogue content and platform intellectual property are not part of an institution’s academic dataset.',
      'Cross-tenant access attempts are rejected and audited.',
    ],
  },
  {
    id: 'exports',
    label: 'Institutional data export',
    title: '7. Institutional data export',
    paragraphs: [
      'An institution administrator, authorised university staff member, or a PharmExcel super administrator can download the institution’s academic records as a ZIP package. Each export creates an immutable compliance audit entry recording the exporting user, institution, record counts, checksum, and timestamp.',
    ],
    items: [
      'students_and_instructors_roster.csv — name, registration number, role, class, semester, academic year, and status.',
      'exercises_and_practicals_results.csv — practical and simulation results and scorecards.',
      'tests_and_exams_results.csv — test and examination definitions and recorded results.',
      'full_academic_records_export.json — a structured copy of the same academic records with metadata.',
      'uganda_dpa_2021_export_certificate.txt — timestamp, record counts, scope attestation, and SHA-256 checksum.',
    ],
    cards: [
      { title: 'Included', body: 'Roster identifiers, classes, semesters, academic years, exercises, practicals, tests, exams, results, scorecards, and interpreting metadata.' },
      { title: 'Never included', body: 'The 500-drug NDA catalogue and media, simulation engine logic, scenario blueprints, platform staff records, and other tenants’ data.' },
    ],
  },
  {
    id: 'retention',
    label: 'Retention and deletion',
    title: '8. Retention and deletion',
    paragraphs: [
      'When an institution subscription expires, its academic records remain available for six months to allow renewal, export, or lawful retention. After that period the institution is archived and its records become eligible for deletion.',
      'Personal learner subscriptions are wiped two months after expiry. Learners should export or download any records they need before that period ends.',
      'We may retain limited security, audit, or billing evidence for longer where required by law, dispute resolution, or regulatory obligation.',
    ],
  },
  {
    id: 'security',
    label: 'Security and NDA standards',
    title: '9. Security and confidentiality standards',
    items: [
      'Role-based access control and tenant-scoped queries.',
      'Encrypted transport, hashed passwords, and mandatory password rotation for temporary accounts.',
      'Immutable compliance audit logs for exports and sensitive administrative actions.',
      'Confidentiality and non-disclosure obligations for staff and contractors who access platform data.',
      'Separation of academic records from platform intellectual property and national catalogue media.',
      'Incident response, access review, and least-privilege administration.',
    ],
    paragraphs: ['Staff and contractors receive access only after confidentiality undertakings that meet non-disclosure agreement standards, and only for the period and purpose required by their role.'],
  },
  {
    id: 'rights',
    label: 'Your rights',
    title: '10. Your rights',
    paragraphs: ['Subject to applicable law, you may request access, correction, portability, restriction, or objection, and may withdraw consent where processing relies on consent. You may also complain to Uganda’s Personal Data Protection Office (PDPO).'],
    items: [
      'Contact your institution administrator first for academic corrections, because the institution controls the roster and results.',
      'PharmExcel Global will support the institution’s response to access, correction, and export requests.',
      'Complaints about platform-level processing can be sent to privacy@pharmexcelglobal.com.',
    ],
  },
  {
    id: 'contact',
    label: 'Contact and complaints',
    title: '11. Contact and complaints',
    paragraphs: [
      'PharmExcel Global privacy contact: privacy@pharmexcelglobal.com. For platform-level privacy requests, export support, or security reports, contact this address.',
      'You may lodge a complaint with the Uganda Personal Data Protection Office if you believe your data protection rights have been infringed.',
      `Notice version ${NOTICE_VERSION}. Last updated 9 December 2026. Material changes will be announced in the platform and, where required, presented for fresh acknowledgement.`,
    ],
  },
];
</script>
