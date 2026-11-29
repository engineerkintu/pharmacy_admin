<template>
  <article class="max-w-5xl mx-auto space-y-6">
    <header>
      <p class="text-xs font-semibold uppercase tracking-wider text-admin-primary">PharmExcel Global platform staff</p>
      <h1 class="text-3xl font-bold text-slate-900 mt-1">Privacy & Data Protection</h1>
      <p class="text-slate-600 mt-2">Operational policy under the Uganda Data Protection and Privacy Act (2021).</p>
    </header>
    <section v-for="section in sections" :key="section.title" class="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h2 class="text-xl font-bold text-slate-900 mb-3">{{ section.title }}</h2>
      <p class="text-slate-700 leading-7">{{ section.body }}</p>
      <ul v-if="section.items" class="list-disc pl-6 mt-3 space-y-2 text-slate-700">
        <li v-for="item in section.items" :key="item">{{ item }}</li>
      </ul>
    </section>
  </article>
</template>

<script setup>
const sections = [
  { title: 'Scope and accountability', body: 'PharmExcel Global back-office staff manage platform accounts, institution lifecycle, auditability and the national drug catalogue. Institution administrators manage only their own institution users and learning records. Access is role-limited and audited.' },
  { title: 'Learner visibility', body: 'Instructors may view enrolled classes, submitted exercises, tests and exams, marks, feedback, attempts, participation signals and relevant timestamps. They cannot view passwords, private billing data or unrelated institution records. Simulated patient profiles are synthetic and are not derived from real patient data.' },
  { title: 'Institution exports and retention', body: 'An authorised institution administrator may request a structured export containing only students, instructors, classes, tests, exams, exercises and results. Password hashes, PharmExcel staff, national catalogue data and other institutions are excluded. Expired institution data is retained for up to six months for renewal or export, then archived and deleted from the live database.', items: ['Requests require identity and institution-authority verification.', 'Records of the request and delivery are retained for audit.'] },
  { title: 'Rights and complaints', body: 'Data subjects may request access, correction, portability, deletion, restriction or objection where legally applicable, and may withdraw consent where consent is the legal basis. Requests are verified and handled under the Uganda Data Protection and Privacy Act and may be escalated to Uganda’s Personal Data Protection Office.' },
  { title: 'Clinical content and media governance', body: 'Clinical rules are versioned and effective only after pharmacist-admin approval. Historical assessments retain the rule version used. Drug shortages and recalls are manually curated by authorised operations staff. Uploaded drug packaging photos and videos require pharmacist-admin licensing before publication.' },
];
</script>
