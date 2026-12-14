---
theme: debezium
_class: lead
paginate: true
footer: _
---

<!-- _class: lead -->

```episode
number: 003
date: December 2026
day: 15
youtube: Ze7PquO4-xA
light: vagarwal | The dormant connector that took down our database — and the Heartbeat that would've saved it.
regular: rramphe | From Mainframe to Event-Driven: Modernizing UniGroup with CDC, Debezium and Kafka
```

---

```intro
```

---

```agenda
```

---

```speaker light
```

---

```speaker regular
```

---

<!-- _class: ug ug-cover -->

<style>
/* UniGroup CDC talk slides (scoped to section.ug so episode/intro/agenda/speaker slides stay untouched) */
section.ug {
  --ug-line: #3A5B66;
  --ug-good: #91D443;
  --ug-info: #48BFE0;
  --ug-warn: #F0A828;
  --ug-bad: #F07A8A;
  --ug-purple: #A98BF5;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  padding: 56px 72px 54px;
}
section.ug .ug-eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 10px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--dbz-accent-strong);
}
section.ug .ug-eyebrow::before {
  content: '';
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: linear-gradient(135deg, var(--dbz-brand), var(--dbz-accent));
  flex-shrink: 0;
}
section.ug h2 {
  margin: 0;
  padding: 0;
  border: 0;
  max-width: 930px;
  font-size: 42px;
  line-height: 1.1;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: var(--dbz-text);
}
section.ug h2 em,
section.ug h1 em {
  font-style: normal;
  color: transparent;
  background: linear-gradient(90deg, var(--dbz-brand), var(--dbz-accent));
  -webkit-background-clip: text;
  background-clip: text;
}
section.ug .ug-lede {
  margin: 10px 0 0;
  max-width: 68ch;
  font-size: 20px;
  line-height: 1.4;
  color: var(--dbz-muted);
}
section.ug .ug-lede b {
  color: var(--dbz-text);
  font-weight: 600;
}
section.ug .ug-body {
  flex: 1;
  min-height: 0;
  margin-top: 22px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
}
section.ug .ug-label {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--dbz-muted);
}
section.ug .ug-mono {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}

/* Cover slide */
section.ug-cover {
  justify-content: center;
  padding-top: 48px;
}
section.ug-cover .ug-cover-grid {
  display: grid;
  grid-template-columns: 1.28fr 1fr;
  gap: 38px;
  align-items: center;
}
section.ug-cover h1 {
  margin: 0;
  font-size: 56px;
  line-height: 1.04;
  font-weight: 800;
  letter-spacing: -0.035em;
}
section.ug-cover .ug-sub {
  margin: 16px 0 0;
  font-size: 23px;
  line-height: 1.38;
  color: var(--dbz-muted);
}
section.ug-cover .ug-speaker-box {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-top: 34px;
  padding: 16px 20px;
  border-radius: 14px;
  background: var(--dbz-surface);
  border: 1px solid var(--dbz-border-strong);
}
section.ug-cover .ug-initials {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 22px;
  color: var(--dbz-on-fill);
  background: linear-gradient(135deg, var(--dbz-brand), var(--dbz-accent));
  flex-shrink: 0;
}
section.ug-cover .ug-who b {
  display: block;
  font-size: 24px;
  color: var(--dbz-text);
}
section.ug-cover .ug-who span {
  display: block;
  margin-top: 2px;
  font-size: 16px;
  color: var(--dbz-muted);
}
section.ug-cover .ug-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px;
  border-radius: 16px;
  background: var(--dbz-bg-deep);
  border: 1px solid var(--dbz-border-strong);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}
section.ug-cover .ug-step {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 16px;
  border-radius: 10px;
  background: var(--dbz-surface);
  border: 1px solid var(--dbz-border);
}
section.ug-cover .ug-step b {
  font-size: 18px;
  color: var(--dbz-text);
}
section.ug-cover .ug-step small {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 12px;
  color: var(--dbz-accent-strong);
}
section.ug-cover .ug-step.hl {
  border-color: rgba(145, 212, 67, 0.55);
  background: rgba(145, 212, 67, 0.08);
}
section.ug-cover .ug-step.hl small {
  color: var(--dbz-brand-strong);
}
section.ug-cover .ug-arrow-down {
  text-align: center;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 12px;
  color: var(--dbz-muted);
}

/* Grids and cards */
section.ug .ug-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}
section.ug .ug-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}
section.ug .ug-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
section.ug .ug-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 20px;
  border-radius: 14px;
  background: var(--dbz-surface);
  border: 1px solid var(--dbz-border);
}
section.ug .ug-card.brand { border-top: 4px solid var(--dbz-brand); }
section.ug .ug-card.accent { border-top: 4px solid var(--dbz-accent); }
section.ug .ug-card.warn { border-top: 4px solid var(--dbz-warn); }
section.ug .ug-card.bad { border-top: 4px solid var(--ug-bad); }
section.ug .ug-card.purple { border-top: 4px solid var(--ug-purple); }
section.ug .ug-card h3 {
  margin: 0;
  font-size: 20px;
  line-height: 1.25;
  color: var(--dbz-text);
}
section.ug .ug-card p {
  margin: 0;
  font-size: 16px;
  line-height: 1.45;
  color: var(--dbz-muted);
}
section.ug .ug-card ul {
  margin: 4px 0 0;
  padding-left: 18px;
}
section.ug .ug-card li {
  margin: 4px 0;
  font-size: 15.5px;
  line-height: 1.38;
  color: var(--dbz-muted);
}
section.ug .ug-card li b {
  color: var(--dbz-text);
}

/* Flow nodes and connectors */
section.ug .ug-flow {
  display: flex;
  align-items: center;
  gap: 10px;
}
section.ug .ug-node {
  flex-shrink: 0;
  padding: 12px 16px;
  border-radius: 10px;
  text-align: center;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.25;
  color: var(--dbz-text);
  background: var(--dbz-surface-2);
  border: 1px solid var(--dbz-border-strong);
}
section.ug .ug-node small {
  display: block;
  margin-top: 3px;
  font-size: 13px;
  font-weight: 400;
  color: var(--dbz-muted);
}
section.ug .ug-node.brand {
  border-color: rgba(145, 212, 67, 0.65);
  background: rgba(145, 212, 67, 0.12);
}
section.ug .ug-node.accent {
  border-color: rgba(72, 191, 224, 0.65);
  background: rgba(72, 191, 224, 0.12);
}
section.ug .ug-node.warn {
  border-color: rgba(240, 168, 40, 0.65);
  background: rgba(240, 168, 40, 0.10);
}
section.ug .ug-node.bad {
  border-color: rgba(240, 122, 138, 0.65);
  background: rgba(240, 122, 138, 0.10);
}
section.ug .ug-node.hero {
  color: var(--dbz-on-fill);
  background: linear-gradient(135deg, var(--dbz-brand), var(--dbz-accent));
  border: 0;
}
section.ug .ug-node.hero small {
  color: rgba(7, 15, 22, 0.78);
  font-weight: 600;
}
section.ug .ug-edge {
  flex: 1;
  min-width: 36px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 12px;
  color: var(--dbz-muted);
  white-space: nowrap;
}
section.ug .ug-edge i {
  position: relative;
  display: block;
  width: 100%;
  height: 2px;
  background: var(--ug-line);
}
section.ug .ug-edge i::after {
  content: '';
  position: absolute;
  right: -1px;
  top: -5px;
  border-left: 9px solid var(--ug-line);
  border-top: 6px solid transparent;
  border-bottom: 6px solid transparent;
}

/* Lane container */
section.ug .ug-lane {
  position: relative;
  padding: 26px 18px 16px;
  border-radius: 14px;
  border: 1px dashed var(--dbz-border-strong);
  background: rgba(15, 25, 39, 0.45);
}
section.ug .ug-lane > .ug-label {
  position: absolute;
  top: 7px;
  left: 16px;
  font-size: 11px;
}
section.ug .ug-lane.brand {
  border-color: rgba(145, 212, 67, 0.55);
  background: rgba(145, 212, 67, 0.04);
}
section.ug .ug-lane.brand > .ug-label { color: var(--dbz-brand-strong); }
section.ug .ug-lane.accent {
  border-color: rgba(72, 191, 224, 0.55);
  background: rgba(72, 191, 224, 0.04);
}
section.ug .ug-lane.accent > .ug-label { color: var(--dbz-accent-strong); }

/* Badges & banners */
section.ug .ug-pill {
  display: inline-block;
  align-self: flex-start;
  padding: 3px 10px;
  border-radius: 999px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 12px;
  font-weight: 600;
  color: var(--dbz-accent-strong);
  background: rgba(72, 191, 224, 0.12);
  border: 1px solid rgba(72, 191, 224, 0.35);
}
section.ug .ug-pill.brand {
  color: var(--dbz-brand-strong);
  background: rgba(145, 212, 67, 0.12);
  border-color: rgba(145, 212, 67, 0.4);
}
section.ug .ug-pill.warn {
  color: var(--dbz-warn);
  background: rgba(240, 168, 40, 0.12);
  border-color: rgba(240, 168, 40, 0.4);
}
section.ug .ug-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 14px 20px;
  border-radius: 12px;
  background: var(--dbz-bg-deep);
  border: 1px solid var(--dbz-border-strong);
  font-size: 17px;
  color: var(--dbz-text);
}
section.ug .ug-banner b { color: var(--dbz-brand-strong); }

/* Code / terminal window */
section.ug .ug-term {
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--dbz-border-strong);
  background: var(--dbz-bg-deep);
}
section.ug .ug-term .ug-tbar {
  display: flex;
  justify-content: space-between;
  padding: 8px 14px;
  background: var(--dbz-surface-2);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dbz-muted);
}
section.ug .ug-term pre {
  margin: 0;
  padding: 12px 16px;
  border: 0;
  border-radius: 0;
  background: transparent;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 14px;
  line-height: 1.5;
  color: var(--dbz-text);
  white-space: pre;
}
section.ug .ug-term .k { color: var(--dbz-accent-strong); }
section.ug .ug-term .g { color: var(--dbz-brand-strong); }
section.ug .ug-term .w { color: var(--dbz-warn); }
section.ug .ug-term .m { color: var(--dbz-muted); }

/* Sequence steps */
section.ug .ug-steps {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
}
section.ug .ug-step-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 14px 16px;
  border-radius: 12px;
  background: var(--dbz-surface);
  border: 1px solid var(--dbz-border);
}
section.ug .ug-step-card .num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 14px;
  font-weight: 700;
  color: var(--dbz-on-fill);
  background: var(--dbz-accent);
}
section.ug .ug-step-card.key {
  border-color: rgba(145, 212, 67, 0.55);
  background: rgba(145, 212, 67, 0.07);
}
section.ug .ug-step-card.key .num {
  background: var(--dbz-brand);
}
section.ug .ug-step-card b {
  font-size: 17px;
  line-height: 1.25;
  color: var(--dbz-text);
}
section.ug .ug-step-card p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.4;
  color: var(--dbz-muted);
}

/* Closing slide */
section.ug-qna {
  justify-content: center;
}
</style>

<div class="ug-cover-grid">
<div>
<div class="ug-eyebrow">Debezium Community Showcase · Episode #003</div>
<h1>From Mainframe<br>to <em>Event-Driven</em></h1>
<p class="ug-sub">Modernizing UniGroup with CDC, Debezium and Kafka</p>
<div class="ug-speaker-box">
<div class="ug-initials">RR</div>
<div class="ug-who">
<b>Ravinder Ramphe</b>
<span>Staff Software Engineer · UniGroup Inc.</span>
</div>
</div>
</div>
<div class="ug-stack">
<div class="ug-label">Modernization Arc</div>
<div class="ug-step"><b>Mainframe (DB2)</b><small>Core Business Apps</small></div>
<div class="ug-arrow-down">↓ IBM InfoSphere · Strangler Fig</div>
<div class="ug-step hl"><b>Apache Kafka</b><small>Multi-Purpose Event Backbone</small></div>
<div class="ug-arrow-down">↕ Embedded Debezium · CDC-Streamer</div>
<div class="ug-step"><b>Microservices &amp; Snowflake</b><small>Real-Time Ops &amp; Analytics</small></div>
</div>
</div>

---

<!-- _class: ug -->

<div class="ug-eyebrow">01 · The Product Challenge</div>
<h2>Breaking the monolith <em>without</em> disrupting the mainframe</h2>
<p class="ug-lede">UniGroup's core business runs on a <b>mainframe (DB2)</b>. We needed to modernize incrementally while keeping mission-critical operations untouched.</p>

<div class="ug-body">
<div class="ug-grid-2">
<div class="ug-card warn">
<span class="ug-pill warn">Legacy Core</span>
<h3>Core Application on Mainframe</h3>
<p>Mission-critical business logic and source-of-truth data live in mainframe DB2—a big-bang rewrite was out of the question.</p>
</div>
<div class="ug-card accent">
<span class="ug-pill">Zero Disruption</span>
<h3>Incremental Microservices</h3>
<p>Extract capabilities into independent microservices safely while existing mainframe workflows continue running side by side.</p>
</div>
<div class="ug-card bad">
<span class="ug-pill warn">Batch Bottleneck</span>
<h3>Deprecate Nightly ETL Pipelines</h3>
<p>Legacy overnight batch jobs meant stale reporting data, tight coupling, and heavy mainframe batch windows.</p>
</div>
<div class="ug-card brand">
<span class="ug-pill brand">Event-Driven</span>
<h3>Reusable Event Capabilities</h3>
<p>Capture changes once and stream them to Kafka so multiple services and analytics consumers can react in near real time.</p>
</div>
</div>
</div>

---

<!-- _class: ug -->

<div class="ug-eyebrow">02 · Phase 1 · Strangler Fig Pattern</div>
<h2>Streaming <em>DB2 → Kafka</em> to peel off features safely</h2>
<p class="ug-lede">We applied the <b>Strangler Fig pattern</b>: stream mainframe changes into Kafka with IBM InfoSphere, then build consumers to populate new microservices.</p>

<div class="ug-body">
<div class="ug-lane accent">
<span class="ug-label">Inbound Mainframe CDC Pipeline</span>
<div class="ug-flow">
<div class="ug-node warn">Mainframe<small>DB2 Source</small></div>
<div class="ug-edge">capture logs<i></i></div>
<div class="ug-node accent">IBM InfoSphere<small>DB2 CDC</small></div>
<div class="ug-edge">publish events<i></i></div>
<div class="ug-node hero">Apache Kafka<small>Event Backbone</small></div>
<div class="ug-edge">fan-out<i></i></div>
<div class="ug-node brand">Microservices<small>Kafka Consumers</small></div>
</div>
</div>
<div class="ug-grid-3">
<div class="ug-card accent">
<h3>No Big-Bang Cutover</h3>
<p>Features move one bounded context at a time while DB2 stays the active system of record during transition.</p>
</div>
<div class="ug-card brand">
<h3>Not Just for Reporting</h3>
<p>Streaming DB2 data into Kafka unlocks operational consumers, domain services, and downstream analytics from one feed.</p>
</div>
<div class="ug-card">
<h3>Decoupled Ingestion</h3>
<p>New microservice consumers hydrate and sync their own databases independently without adding query load to DB2.</p>
</div>
</div>
</div>

---

<!-- _class: ug -->

<div class="ug-eyebrow">03 · The Reverse Sync Challenge</div>
<h2>Microservices still have to <em>write back</em> to DB2</h2>
<p class="ug-lede">During a Strangler Fig migration, coexistence is bidirectional: updates made in new microservices must flow back to <b>mainframe DB2</b> and onward to <b>Snowflake</b>.</p>

<div class="ug-body">
<div class="ug-grid-2">
<div class="ug-card bad">
<span class="ug-pill warn">Why Not Dual Writes?</span>
<h3>Dual-Writing Breaks Consistency</h3>
<ul>
<li>Writing to the <b>service DB + Kafka + DB2</b> in one request risks partial failures and silent drift.</li>
<li>Mainframe downtime or schema mismatches would block microservice API latency.</li>
<li>Every new service would reinvent retry, ordering, and serialization logic.</li>
</ul>
</div>
<div class="ug-card brand">
<span class="ug-pill brand">The Debezium Solution</span>
<h3>CDC-Streamer + Outbox Pattern</h3>
<ul>
<li>Microservices write once to their own database (domain tables + <b>Outbox table</b>).</li>
<li><b>CDC-Streamer</b> embeds <b>Debezium</b> to capture both raw row changes and enriched outbox events.</li>
<li>Kafka consumers reliably replicate back to <b>DB2</b> and load <b>Snowflake</b>.</li>
</ul>
</div>
</div>
<div class="ug-banner">
<span><b>Key Shift:</b> Turn every microservice database commit into a durable, ordered event stream—zero dual-writes in application code.</span>
<span class="ug-pill brand">Single Source of Truth per Commit</span>
</div>
</div>

---

<!-- _class: ug -->

<div class="ug-eyebrow">04 · End-to-End Architecture</div>
<h2>Bidirectional CDC across <em>DB2, Microservices &amp; Snowflake</em></h2>
<p class="ug-lede">InfoSphere feeds the strangler inbound path; <b>Debezium-powered CDC-Streamer</b> drives outbound replication back to DB2 and near real-time analytics.</p>

<div class="ug-body">
<div class="ug-lane accent">
<span class="ug-label">Inbound · Mainframe → Microservices</span>
<div class="ug-flow">
<div class="ug-node warn">Mainframe DB2<small>Core Tables</small></div>
<div class="ug-edge">CDC<i></i></div>
<div class="ug-node accent">IBM InfoSphere<small>Change Capture</small></div>
<div class="ug-edge">topics<i></i></div>
<div class="ug-node hero">Kafka<small>Inbound Stream</small></div>
<div class="ug-edge">sync<i></i></div>
<div class="ug-node brand">Microservices<small>Service DB</small></div>
</div>
</div>
<div class="ug-lane brand">
<span class="ug-label">Outbound · Postgres Microservices → Debezium → DB2 &amp; Snowflake</span>
<div class="ug-flow">
<div class="ug-node brand">Postgres DB<small>Raw Tables + Outbox</small></div>
<div class="ug-edge">Debezium<i></i></div>
<div class="ug-node hero">CDC-Streamer<small>In-House · Spring Boot</small></div>
<div class="ug-edge">publish<i></i></div>
<div class="ug-node accent">Kafka<small>Raw + Materialized</small></div>
<div class="ug-edge">consumers<i></i></div>
<div style="display:flex;flex-direction:column;gap:8px;flex-shrink:0;">
<div class="ug-node warn" style="padding:8px 14px;font-size:15px;">DB2 Replicator → Mainframe</div>
<div class="ug-node accent" style="padding:8px 14px;font-size:15px;">Micro-Batch Sink → Snowflake (~5–10m)</div>
</div>
</div>
</div>
</div>

---

<!-- _class: ug -->

<div class="ug-eyebrow">05 · In-House Product · CDC-Streamer</div>
<h2>Building an in-house <em>CDC-Streamer</em> with Embedded Debezium</h2>
<p class="ug-lede">Instead of maintaining brittle scripts or expensive ETL tools, we built <b>CDC-Streamer</b>—an internal product powering <b>30+ microservice databases</b>.</p>

<div class="ug-body">
<div class="ug-grid-3">
<div class="ug-card brand">
<span class="ug-pill brand">01 · Streaming</span>
<h3>Postgres → Kafka</h3>
<p>Captures database changes continuously using <b>Embedded Debezium</b> with zero external Connect cluster overhead.</p>
</div>
<div class="ug-card accent">
<span class="ug-pill">02 · Onboarding</span>
<h3>One-Time Snapshot Loads</h3>
<p>Bootstraps initial <b>Postgres → Snowflake</b> historical loads with built-in schema conversion out of the box.</p>
</div>
<div class="ug-card purple">
<span class="ug-pill">03 · Integration</span>
<h3>Near Real-Time to Kafka</h3>
<p>Publishes low-latency domain and outbox events to Kafka for downstream <b>application integrations</b>.</p>
</div>
<div class="ug-card warn">
<span class="ug-pill warn">04 · Correctness</span>
<h3>Built-In Deduplication</h3>
<p>Automatically deduplicates records during <b>Snowflake</b> replication so retries and replays stay idempotent.</p>
</div>
<div class="ug-card accent">
<span class="ug-pill">05 · Delivery</span>
<h3>Scheduled Micro-Batches</h3>
<p>Moves data from Kafka to Snowflake on configurable intervals (<b>~5 min, ~10 min</b>) to optimize cost and latency.</p>
</div>
<div class="ug-card brand">
<span class="ug-pill brand">06 · Operations</span>
<h3>Built-In Schema Evolution</h3>
<p>Automatically detects new columns or new tables in Postgres and creates them on the <b>Snowflake target</b>.</p>
</div>
</div>
</div>

---

<!-- _class: ug -->

<div class="ug-eyebrow">06 · Inside CDC-Streamer</div>
<h2>Embedded <em>Debezium + Spring Boot</em> with Raw &amp; Outbox Events</h2>
<p class="ug-lede">We embedded the Debezium engine inside a <b>Spring Boot</b> service to capture two complementary event streams from every Postgres microservice database.</p>

<div class="ug-body">
<div class="ug-grid-2">
<div class="ug-card accent">
<span class="ug-pill">Runtime Architecture</span>
<h3>Embedded Debezium Engine</h3>
<ul>
<li>Runs directly inside Spring Boot via <b>DebeziumEngine</b>—no separate Kafka Connect cluster required per team.</li>
<li>Standard Spring lifecycle, health probes, metrics, and Kubernetes pod scaling out of the box.</li>
<li>Connects directly to the Postgres WAL to emit ordered change events to Kafka.</li>
</ul>
<div class="ug-term" style="margin-top:6px;">
<div class="ug-tbar"><span>cdc-streamer</span><span>Spring Boot + Debezium</span></div>
<pre><span class="k">DebeziumEngine</span>.create(ChangeEventFormat.of(...))
  .<span class="g">using</span>(debeziumConfig)
  .<span class="g">notifying</span>(batch -> publishAndAck(batch))
  .<span class="g">build</span>();</pre>
</div>
</div>
<div style="display:flex;flex-direction:column;gap:14px;">
<div class="ug-card brand" style="flex:1;">
<span class="ug-pill brand">Stream 1 · Raw CDC Events</span>
<h3>Table-Level Change Capture</h3>
<p>Captures exact insert, update, and delete row changes straight from Postgres tables—ideal for faithful <b>DB2 replication</b> and raw Snowflake ingestion.</p>
</div>
<div class="ug-card purple" style="flex:1;">
<span class="ug-pill">Stream 2 · Outbox Table</span>
<h3>Enriched Materialized Events</h3>
<p>Business services write domain-enriched payloads into an <b>Outbox table</b> in the same ACID transaction—clean contracts for downstream event-driven consumers.</p>
</div>
</div>
</div>
</div>

---

<!-- _class: ug -->

<div class="ug-eyebrow">07 · Engineering Deep Dive · Reliability</div>
<h2>Graceful shutdown: <em>zero event loss</em> on pod restarts</h2>
<p class="ug-lede">With embedded Debezium, a Kubernetes rolling restart can drop buffered Kafka messages unless shutdown drains in-flight records before committing offsets.</p>

<div class="ug-body">
<div class="ug-steps">
<div class="ug-step-card">
<div class="num">1</div>
<b>Pod Receives SIGTERM</b>
<p>Spring Boot graceful shutdown hook intercepts container termination before the pod is killed.</p>
</div>
<div class="ug-step-card">
<div class="num">2</div>
<b>Stop Debezium Engine</b>
<p>Call <code>engine.close()</code> so Debezium stops polling new WAL/log records cleanly.</p>
</div>
<div class="ug-step-card key">
<div class="num">3</div>
<b>Flush Kafka Buffers</b>
<p>Drain in-flight async producer batches with <code>producer.flush()</code> and wait for broker acks.</p>
</div>
<div class="ug-step-card key">
<div class="num">4</div>
<b>Commit Safe Offsets</b>
<p>Mark Debezium offsets processed <em>only after</em> Kafka confirms delivery to disk.</p>
</div>
<div class="ug-step-card">
<div class="num">5</div>
<b>Clean Restart</b>
<p>Replacement pod resumes from the exact last acknowledged offset—no gaps, no lost events.</p>
</div>
</div>
<div class="ug-grid-2">
<div class="ug-card bad">
<h3>Without Buffer Flush</h3>
<p>Buffered Kafka producer records vanish when the JVM exits—or offsets advance ahead of what actually reached Kafka brokers.</p>
</div>
<div class="ug-card brand">
<h3>Flush-Then-Commit Guarantee</h3>
<p>Deterministic ordering: <b>stop capture → flush Kafka buffers → commit Debezium offset</b> guarantees at-least-once delivery across restarts.</p>
</div>
</div>
</div>

---

<!-- _class: ug -->

<div class="ug-eyebrow">08 · Engineering Deep Dive · Schema Evolution</div>
<h2>Custom <em>schema evolution</em> from Postgres to Snowflake</h2>
<p class="ug-lede">Microservices evolve rapidly. We built schema conversion and evolution into CDC-Streamer so new Postgres tables and columns appear on <b>Snowflake</b> automatically.</p>

<div class="ug-body">
<div class="ug-lane brand">
<span class="ug-label">Automated DDL Propagation Flow</span>
<div class="ug-flow">
<div class="ug-node brand">Postgres DDL Change<small>New table or column</small></div>
<div class="ug-edge">inspect schema<i></i></div>
<div class="ug-node hero">CDC-Streamer<small>Type &amp; Diff Converter</small></div>
<div class="ug-edge">auto-DDL<i></i></div>
<div class="ug-node accent">Snowflake Target<small>Auto-Created / Altered</small></div>
<div class="ug-edge">resume stream<i></i></div>
<div class="ug-node brand">Zero Downtime<small>Events Keep Flowing</small></div>
</div>
</div>
<div class="ug-grid-3">
<div class="ug-card accent">
<h3>Snapshot Schema Conversion</h3>
<p>One-time initial loads automatically translate Postgres types and create matching target tables in Snowflake.</p>
</div>
<div class="ug-card brand">
<h3>Auto-Create Tables &amp; Columns</h3>
<p>Detects new tables or added columns in Debezium schema metadata and evolves Snowflake targets automatically.</p>
</div>
<div class="ug-card warn">
<h3>No Broken Pipelines</h3>
<p>Eliminates manual DBA coordination bottlenecks between microservice teams and downstream analytics.</p>
</div>
</div>
</div>

---

<!-- _class: ug -->

<div class="ug-eyebrow">09 · Engineering Deep Dive · Snowflake Delivery</div>
<h2>Scheduled <em>micro-batching</em> &amp; deduplication to Snowflake</h2>
<p class="ug-lede">Streaming every row individually is expensive; nightly batch ETL is too slow. <b>Configured micro-batches (~5–10 min)</b> with built-in deduplication hit the sweet spot.</p>

<div class="ug-body">
<div class="ug-flow">
<div class="ug-node hero">Kafka Topics<small>Raw + Outbox Events</small></div>
<div class="ug-edge">~5m / ~10m schedule<i></i></div>
<div class="ug-node accent">Micro-Batch Consumer<small>Dedup + Buffer</small></div>
<div class="ug-edge">bulk merge<i></i></div>
<div class="ug-node brand">Snowflake<small>Clean Near Real-Time Tables</small></div>
</div>
<div class="ug-grid-3">
<div class="ug-card brand">
<h3>Configurable Schedules</h3>
<p>Runs scheduled micro-batches (e.g., <b>~5 min</b> or <b>~10 min</b>) to balance domain freshness SLAs with warehouse compute cost.</p>
</div>
<div class="ug-card warn">
<h3>Built-In Deduplication</h3>
<p>Deduplicates change events before/during Snowflake merge so pod restarts or CDC replays never create duplicate rows.</p>
</div>
<div class="ug-card accent">
<h3>Predictable Warehouse Spend</h3>
<p>Batching records into scheduled loads maximizes Snowflake efficiency—replacing costly always-on ETL pipelines.</p>
</div>
</div>
</div>

---

<!-- _class: ug ug-qna -->

<div class="ug-eyebrow">10 · Results &amp; Scale at UniGroup</div>
<h2>Modernization outcomes across <em>30+ databases</em></h2>
<p class="ug-lede">Pairing the Strangler Fig pattern with our in-house <b>Debezium CDC-Streamer</b> transformed both operational agility and analytics delivery.</p>

<div class="ug-body">
<div class="ug-grid-3">
<div class="ug-card brand">
<span class="ug-pill brand">30+ Microservice DBs</span>
<h3>Production Scale</h3>
<p>Deployed streamers across <b>30+ Postgres microservice databases</b>—streaming near real-time events to Kafka and Snowflake with bidirectional DB2 sync.</p>
</div>
<div class="ug-card accent">
<span class="ug-pill">Cost &amp; Ops Win</span>
<h3>Deprecated Expensive ETL</h3>
<p>Eliminated costly third-party ETL tools and brittle <b>nightly batch job maintenance</b> in favor of ~5–10 min Snowflake micro-batches.</p>
</div>
<div class="ug-card purple">
<span class="ug-pill">Event-Driven Platform</span>
<h3>Built-In Reliability &amp; Agility</h3>
<p>One-time snapshots, graceful buffer-flushed restarts, deduplication, and automatic schema evolution power both app integrations and analytics.</p>
</div>
</div>
<div class="ug-banner" style="margin-top:8px;">
<span><b>Thank you!</b> Questions &amp; discussion — <b>Ravinder Ramphe</b>, Staff Software Engineer · UniGroup Inc.</span>
<span class="ug-pill brand">Debezium Community Showcase #003</span>
</div>
</div>
