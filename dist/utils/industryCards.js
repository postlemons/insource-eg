"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSectorFeatureConfig = exports.sectorFeatureMap = void 0;
exports.getSectorFeature = getSectorFeature;
exports.sectorFeatureMap = {
    'telecom-contact-centers': {
        bgGrad: 'from-[#d5e3f7] via-[#c5d8f3] to-[#e1ecfb]',
        lightGrad: 'linear-gradient(180deg, #d5e3f7 0%, #c5d8f3 55%, #e1ecfb 100%)',
        darkGlow: 'rgba(56, 189, 248, 0.22)',
        darkAccent: '#7dd3fc',
        darkBorder: 'rgba(56, 189, 248, 0.26)',
        badge: 'VOICE & QUEUE OPS',
        nodeLabel: 'Multi-Channel Router',
        iconSvg: '<path d="M3 18v-6a9 9 0 0 1 18 0v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Active Voice Queue & QA Pill -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 font-bold tracking-tight text-slate-800 text-[8.5px]">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#0ea5e9;"></span>
            <span class="uppercase">ACTIVE VOICE QUEUE</span>
          </div>
          <div class="industry-pill-accent flex items-center gap-1 bg-sky-50 text-sky-700 border border-sky-200/80 font-mono text-[7.5px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
            <span>QA Logged</span>
          </div>
        </div>

        <!-- Clean Channel Spectrum Illustration -->
        <div class="industry-widget-well bg-slate-50/90 rounded-lg p-1.5 border border-slate-200/80 flex flex-col justify-between h-[64px]">
          <div class="flex items-center justify-between text-[6.5px] font-mono text-slate-500 font-semibold">
            <span>AR / EN SUPPORT ROUTING</span>
            <span class="industry-pill-accent text-sky-700 font-extrabold bg-sky-100/80 px-1.5 py-0.5 rounded border border-sky-200/80">Live Desk</span>
          </div>
          <div class="flex items-end justify-between gap-[2px] h-8 px-0.5">
            <span class="w-[3px] h-[30%] bg-slate-300/80 rounded-full"></span>
            <span class="w-[3px] h-[55%] rounded-full" style="background-color:#38bdf8;"></span>
            <span class="w-[3px] h-[85%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[100%] rounded-full" style="background-color:#0ea5e9;"></span>
            <span class="w-[3px] h-[70%] rounded-full" style="background-color:#38bdf8;"></span>
            <span class="w-[3px] h-[40%] bg-slate-300/80 rounded-full"></span>
            <span class="w-[3px] h-[65%] rounded-full" style="background-color:#38bdf8;"></span>
            <span class="w-[3px] h-[95%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[80%] rounded-full" style="background-color:#0ea5e9;"></span>
            <span class="w-[3px] h-[45%] bg-slate-300/80 rounded-full"></span>
            <span class="w-[3px] h-[90%] rounded-full" style="background-color:#0ea5e9;"></span>
            <span class="w-[3px] h-[100%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[60%] rounded-full" style="background-color:#38bdf8;"></span>
            <span class="w-[3px] h-[85%] rounded-full" style="background-color:#38bdf8;"></span>
            <span class="w-[3px] h-[100%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[90%] rounded-full" style="background-color:#0ea5e9;"></span>
            <span class="w-[3px] h-[50%] bg-slate-300/80 rounded-full"></span>
            <span class="w-[3px] h-[75%] rounded-full" style="background-color:#38bdf8;"></span>
            <span class="w-[3px] h-[95%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[65%] bg-slate-300/80 rounded-full"></span>
            <span class="w-[3px] h-[40%] bg-slate-300/80 rounded-full"></span>
            <span class="w-[3px] h-[80%] rounded-full" style="background-color:#0ea5e9;"></span>
            <span class="w-[3px] h-[100%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[55%] rounded-full" style="background-color:#38bdf8;"></span>
          </div>
        </div>

        <!-- Workflow Footer Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Voice · Chat · Escalation</span>
          <span class="industry-accent-text text-sky-700 font-bold">QA Scorecard Active</span>
        </div>
      </div>
    `,
    },
    'ai-cloud-services': {
        bgGrad: 'from-[#dcd7f8] via-[#cfc8f4] to-[#e5e1fa]',
        lightGrad: 'linear-gradient(180deg, #dcd7f8 0%, #cfc8f4 55%, #e5e1fa 100%)',
        darkGlow: 'rgba(167, 139, 250, 0.22)',
        darkAccent: '#c4b5fd',
        darkBorder: 'rgba(167, 139, 250, 0.26)',
        badge: 'CLOUD & TECHNICAL OPS',
        nodeLabel: 'Cloud Ops Desk',
        iconSvg: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 font-mono flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Cloud Ops Desk + Harmonized Pill -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 text-[8.5px] font-bold text-slate-800 uppercase tracking-tight">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#8b5cf6;"></span>
            <span>CLOUD OPS DESK</span>
          </div>
          <span class="industry-pill-accent text-[7.5px] font-bold text-violet-800 bg-violet-100/90 px-1.5 py-0.5 rounded border border-violet-200/90 shrink-0">
            Tiered Routing
          </span>
        </div>

        <!-- Dual Queue Workflow Lanes -->
        <div class="space-y-1">
          <div class="industry-widget-well flex items-center justify-between gap-1 bg-slate-50/90 px-2 py-1 rounded border border-slate-200/80 text-[7px]">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background-color:#a78bfa;"></span>
              <span class="text-slate-900 font-bold truncate">TIER 1 TRIAGE</span>
            </div>
            <span class="industry-pill-neutral text-slate-700 font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/80 shrink-0">Intake &amp; Docs</span>
            <span class="text-slate-600 shrink-0">Logged</span>
          </div>
          <div class="industry-widget-well flex items-center justify-between gap-1 bg-slate-50/90 px-2 py-1 rounded border border-slate-200/80 text-[7px]">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background-color:#8b5cf6;"></span>
              <span class="text-slate-900 font-bold truncate">TIER 2 ESCALATION</span>
            </div>
            <span class="industry-pill-accent text-violet-700 font-bold bg-violet-50 px-1.5 py-0.5 rounded border border-violet-200/80 shrink-0">Eng Handoff</span>
            <span class="text-slate-600 shrink-0">Synced</span>
          </div>
        </div>

        <!-- Footer Strip -->
        <div class="flex items-center justify-between text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span class="flex items-center gap-1"><span class="industry-accent-text text-violet-600 font-bold">●─●─●</span> Queue Sync</span>
          <span class="text-slate-900 font-bold">SLA Monitoring</span>
        </div>
      </div>
    `,
    },
    'cybersecurity-agencies': {
        bgGrad: 'from-[#cce8de] via-[#bce0d3] to-[#d9f0e8]',
        lightGrad: 'linear-gradient(180deg, #cce8de 0%, #bce0d3 55%, #d9f0e8 100%)',
        darkGlow: 'rgba(45, 212, 191, 0.21)',
        darkAccent: '#5eead4',
        darkBorder: 'rgba(45, 212, 191, 0.26)',
        badge: 'ACCESS-CONTROLLED GTM & OPS',
        nodeLabel: 'Security Triage Desk',
        iconSvg: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Security Triage + NDA-First Badge -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 text-[8.5px] font-bold text-slate-800 uppercase tracking-tight">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#14b8a6;"></span>
            <span>SECURITY TRIAGE DESK</span>
          </div>
          <span class="industry-pill-accent text-[7px] font-mono font-bold bg-teal-50 text-teal-800 px-1.5 py-0.5 rounded-full border border-teal-200/80 shrink-0">
            NDA-First
          </span>
        </div>

        <!-- Center Workflow Shield & Escalation Steps -->
        <div class="flex items-center justify-between gap-2.5 min-w-0">
          <div class="relative w-12 h-12 rounded-full border border-teal-200 bg-teal-50/70 flex items-center justify-center shrink-0 industry-widget-well">
            <div class="w-8 h-8 rounded-full border border-teal-300/80 flex items-center justify-center">
              <svg class="w-4 h-4 text-teal-700 industry-accent-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
            </div>
          </div>

          <div class="flex-1 min-w-0 space-y-1 font-mono text-[6.5px]">
            <div class="industry-widget-well flex items-center justify-between gap-1 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200/80">
              <span class="text-slate-600 truncate">Access Policy</span>
              <span class="industry-accent-text text-teal-700 font-bold shrink-0">Role-Scoped</span>
            </div>
            <div class="industry-widget-well flex items-center justify-between gap-1 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200/80">
              <span class="text-slate-600 truncate">Alert Routing</span>
              <span class="text-slate-900 font-bold shrink-0">Escalation Playbook</span>
            </div>
            <div class="industry-widget-well flex items-center justify-between gap-1 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200/80">
              <span class="text-slate-600 truncate">Outbound ICP</span>
              <span class="text-slate-900 font-bold shrink-0">CISO &amp; SecOps</span>
            </div>
          </div>
        </div>

        <!-- Grounded Process Footer -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Audit-Ready Controls</span>
          <span class="industry-accent-text text-teal-700 font-bold">Structured Handoff</span>
        </div>
      </div>
    `,
    },
    'it-consulting': {
        bgGrad: 'from-[#d7defa] via-[#c7d1f7] to-[#e4e9fc]',
        lightGrad: 'linear-gradient(180deg, #d7defa 0%, #c7d1f7 55%, #e4e9fc 100%)',
        darkGlow: 'rgba(129, 140, 248, 0.22)',
        darkAccent: '#a5b4fc',
        darkBorder: 'rgba(129, 140, 248, 0.26)',
        badge: 'ACCOUNT & DELIVERY SUPPORT',
        nodeLabel: 'Delivery Pod',
        iconSvg: '<path d="M12 2L2 7l10 5 10-5-10-5z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M2 17l10 5 10-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M2 12l10 5 10-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Delivery Roadmap + Active Stage -->
        <div class="flex items-center justify-between gap-2">
          <span class="text-[8.5px] font-bold tracking-tight text-slate-800 uppercase truncate">DELIVERY ROADMAP</span>
          <span class="industry-pill-neutral text-[7px] font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200/80 shrink-0">
            Milestone Review
          </span>
        </div>

        <!-- 3-Track Milestone Bars -->
        <div class="space-y-1.5 font-mono text-[6.5px]">
          <div>
            <div class="flex justify-between text-slate-600 mb-0.5">
              <span class="font-bold text-slate-800">01. Discovery &amp; Scope</span>
              <span class="industry-accent-text text-indigo-700 font-bold">Aligned</span>
            </div>
            <div class="industry-track-bg w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full rounded-full" style="width:100%;background-color:#6366f1;"></div>
            </div>
          </div>

          <div>
            <div class="flex justify-between text-slate-600 mb-0.5">
              <span class="font-bold text-slate-800">02. Playbook &amp; CRM Sync</span>
              <span class="text-slate-700 font-bold">In Progress</span>
            </div>
            <div class="industry-track-bg w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
              <div class="h-full rounded-full" style="width:68%;background-color:#818cf8;"></div>
            </div>
          </div>

          <div>
            <div class="flex justify-between text-slate-600 mb-0.5">
              <span class="font-bold text-slate-800">03. Executive Handoff</span>
              <span class="text-slate-500">Scheduled</span>
            </div>
            <div class="industry-track-bg w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full rounded-full" style="width:34%;margin-left:28%;background-color:#94a3b8;"></div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Dedicated Ops Pod</span>
          <span class="industry-accent-text text-indigo-700 font-bold">CRM Synced</span>
        </div>
      </div>
    `,
    },
    fintech: {
        bgGrad: 'from-[#f4e8ce] via-[#ede0c0] to-[#f8f0dc]',
        lightGrad: 'linear-gradient(180deg, #f4e8ce 0%, #ede0c0 55%, #f8f0dc 100%)',
        darkGlow: 'rgba(251, 191, 36, 0.19)',
        darkAccent: '#fcd34d',
        darkBorder: 'rgba(251, 191, 36, 0.24)',
        badge: 'CLIENT ONBOARDING & CARE',
        nodeLabel: 'Client Support Desk',
        iconSvg: '<path d="M2 10h20M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M6 14h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Onboarding Queue -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 text-[8.5px] font-bold tracking-tight text-slate-800 uppercase">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#f59e0b;"></span>
            <span>ONBOARDING QUEUE</span>
          </div>
          <span class="industry-pill-accent text-[7px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200/80 px-1.5 py-0.5 rounded shrink-0">
            Active Desk
          </span>
        </div>

        <!-- Structured Verification Workflow -->
        <div class="industry-widget-well bg-slate-50/90 rounded-lg p-2 border border-slate-200/80 flex items-center justify-between">
          <div>
            <div class="text-[6.5px] font-mono text-slate-500 uppercase">Verification Queue</div>
            <div class="text-[11px] font-display font-extrabold text-slate-900 tracking-tight leading-tight">
              KYC &amp; Account Care
            </div>
          </div>
          <div class="text-right font-mono">
            <div class="text-[7px] font-bold text-amber-700 industry-accent-text">Structured QA</div>
            <div class="text-[6.5px] text-slate-500">AR / EN Support</div>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Document &amp; Ticket Review</span>
          <span class="text-slate-800 font-bold">Escalation Active</span>
        </div>
      </div>
    `,
    },
    'logistics-technology': {
        bgGrad: 'from-[#cde9f0] via-[#bce0e9] to-[#dcf1f6]',
        lightGrad: 'linear-gradient(180deg, #cde9f0 0%, #bce0e9 55%, #dcf1f6 100%)',
        darkGlow: 'rgba(34, 211, 238, 0.21)',
        darkAccent: '#67e8f9',
        darkBorder: 'rgba(34, 211, 238, 0.25)',
        badge: 'DISPATCH & CARRIER SUPPORT',
        nodeLabel: 'Dispatch Support',
        iconSvg: '<path d="M1 3h15v13H1z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M16 8h4l3 3v5h-7V8z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><circle cx="5.5" cy="18.5" r="2.5" stroke="currentColor" stroke-width="2.2" /><circle cx="18.5" cy="18.5" r="2.5" stroke="currentColor" stroke-width="2.2" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 font-mono flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Dispatch Queue -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 text-[8.5px] font-bold text-slate-800 uppercase">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#06b6d4;"></span>
            <span>DISPATCH COORDINATION</span>
          </div>
          <span class="industry-pill-neutral text-[7px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/80 shrink-0">
            Status Logged
          </span>
        </div>

        <!-- Route Coordination Vector Visual -->
        <div class="industry-widget-well relative bg-slate-50/90 rounded-lg px-2.5 py-2 border border-slate-200/80 flex items-center justify-between">
          <div class="flex flex-col items-start z-10">
            <span class="w-2.5 h-2.5 rounded-full bg-slate-900 border-2 border-white shadow-xs"></span>
            <span class="text-[7px] font-bold text-slate-900 mt-0.5">ORIGIN</span>
            <span class="text-[6px] text-slate-500">Intake</span>
          </div>

          <div class="flex-1 mx-2 relative flex items-center">
            <div class="w-full h-[2px] border-b-2 border-dashed border-slate-300"></div>
            <div class="absolute left-0 top-1/2 -translate-y-1/2 h-[2.5px] rounded-full" style="width:62%;background-color:#06b6d4;"></div>
            <div class="absolute -translate-x-1/2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full text-slate-950 flex items-center justify-center shadow-xs border border-white/80" style="left:62%;background-color:#06b6d4;">
              <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </div>
          </div>

          <div class="flex flex-col items-end z-10">
            <span class="w-2.5 h-2.5 rounded-full border-2 border-white shadow-xs" style="background-color:#06b6d4;"></span>
            <span class="text-[7px] font-bold text-slate-900 mt-0.5">HUB</span>
            <span class="text-[6px] text-slate-500">Confirmed</span>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Carrier &amp; Order Follow-Up</span>
          <span class="industry-accent-text text-cyan-700 font-bold">Route Inquiry Active</span>
        </div>
      </div>
    `,
    },
    'software-development': {
        bgGrad: 'from-[#e5daf7] via-[#d9cbf3] to-[#eee6fa]',
        lightGrad: 'linear-gradient(180deg, #e5daf7 0%, #d9cbf3 55%, #eee6fa 100%)',
        darkGlow: 'rgba(192, 132, 252, 0.21)',
        darkAccent: '#d8b4fe',
        darkBorder: 'rgba(192, 132, 252, 0.25)',
        badge: 'PRODUCT & QA SUPPORT',
        nodeLabel: 'Release Support',
        iconSvg: '<polyline points="16 18 22 12 16 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><polyline points="8 6 2 12 8 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 font-mono flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Triage Pipeline -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 text-[8px] font-bold text-slate-800">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#a855f7;"></span>
            <span>BUG TRIAGE · TIER 1–2</span>
          </div>
          <span class="industry-pill-neutral text-[7px] text-slate-700 font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/80 shrink-0">
            Jira Synced
          </span>
        </div>

        <!-- Clean 3-Stage Triage Flow -->
        <div class="industry-widget-well bg-slate-50/90 rounded-lg px-2 py-2 border border-slate-200/80 flex items-center justify-between gap-1 text-[7px]">
          <div class="flex flex-col items-center gap-0.5 flex-1">
            <span class="w-4 h-4 rounded-full text-white flex items-center justify-center font-extrabold text-[8px]" style="background-color:#a855f7;">✓</span>
            <span class="font-bold text-slate-800">Reproduce</span>
            <span class="text-[6px] text-slate-500">Logged</span>
          </div>

          <span class="w-4 h-[2px]" style="background-color:#d8b4fe;"></span>

          <div class="flex flex-col items-center gap-0.5 flex-1">
            <span class="w-4 h-4 rounded-full text-white flex items-center justify-center font-extrabold text-[8px]" style="background-color:#a855f7;">✓</span>
            <span class="font-bold text-slate-800">Classify</span>
            <span class="text-[6px] text-slate-500">Priority</span>
          </div>

          <span class="w-4 h-[2px]" style="background-color:#d8b4fe;"></span>

          <div class="flex flex-col items-center gap-0.5 flex-1">
            <span class="w-4 h-4 rounded-full bg-slate-900 text-purple-300 flex items-center justify-center font-extrabold text-[8px]">→</span>
            <span class="font-bold text-slate-900">Escalate</span>
            <span class="text-[6px] text-purple-700 industry-accent-text font-bold">Core Eng</span>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Helpdesk ↔ Issue Tracker</span>
          <span class="industry-accent-text text-purple-700 font-bold">Handoff Ready</span>
        </div>
      </div>
    `,
    },
    'healthcare-medical-aesthetics': {
        bgGrad: 'from-[#f4d7dc] via-[#edc8cf] to-[#f8e4e8]',
        lightGrad: 'linear-gradient(180deg, #f4d7dc 0%, #edc8cf 55%, #f8e4e8 100%)',
        darkGlow: 'rgba(251, 113, 133, 0.20)',
        darkAccent: '#fda4af',
        darkBorder: 'rgba(251, 113, 133, 0.24)',
        badge: 'PATIENT BOOKING & CARE',
        nodeLabel: 'Patient Care Desk',
        iconSvg: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Clinic Booking Queue -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 text-[8.5px] font-bold tracking-tight text-slate-800 uppercase">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#f43f5e;"></span>
            <span>CLINIC BOOKING DESK</span>
          </div>
          <span class="industry-pill-accent text-[7px] font-mono font-bold bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded border border-rose-200/80 shrink-0">
            Calendar Synced
          </span>
        </div>

        <!-- Appointment Coordination Rows -->
        <div class="space-y-1 font-mono text-[6.5px]">
          <div class="industry-widget-well flex items-center justify-between bg-slate-50/90 px-2 py-1 rounded border border-slate-200/80">
            <span class="text-slate-500 font-bold">STEP 01</span>
            <span class="text-slate-900 font-semibold truncate mx-1">Patient Inquiry &amp; Intake</span>
            <span class="industry-accent-text text-rose-700 font-bold">Logged</span>
          </div>
          <div class="industry-widget-well flex items-center justify-between bg-slate-50/90 px-2 py-1 rounded border border-slate-200/80">
            <span class="text-slate-500 font-bold">STEP 02</span>
            <span class="text-slate-900 font-semibold truncate mx-1">Booking &amp; Reminders</span>
            <span class="industry-accent-text text-rose-700 font-bold">Confirmed</span>
          </div>
        </div>

        <!-- Grounded Footer -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Confidential Intake</span>
          <span class="text-slate-800 font-bold">Follow-Up Cadence</span>
        </div>
      </div>
    `,
    },
    'medtech-digital-health': {
        bgGrad: 'from-[#d2e4f8] via-[#c1daf4] to-[#e0eefb]',
        lightGrad: 'linear-gradient(180deg, #d2e4f8 0%, #c1daf4 55%, #e0eefb 100%)',
        darkGlow: 'rgba(96, 165, 250, 0.22)',
        darkAccent: '#93c5fd',
        darkBorder: 'rgba(96, 165, 250, 0.26)',
        badge: 'PATIENT DEVICE SUPPORT',
        nodeLabel: 'Device Helpdesk',
        iconSvg: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Patient Device Onboarding -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 text-[8.5px] font-bold tracking-tight text-slate-800 uppercase">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#3b82f6;"></span>
            <span>PATIENT DEVICE SUPPORT</span>
          </div>
          <span class="industry-pill-accent text-[7px] font-mono font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-200/80 shrink-0">
            AR / EN Desk
          </span>
        </div>

        <!-- Clean Signal Line Illustration -->
        <div class="industry-widget-well bg-slate-50/90 rounded-lg px-2 py-1.5 border border-slate-200/80 flex items-center justify-between gap-2 h-[60px]">
          <svg class="flex-1 h-10 overflow-visible" viewBox="0 0 120 32" fill="none">
            <path d="M0 18 L18 18 L24 12 L29 22 L35 4 L41 28 L46 18 L68 18 L74 13 L79 21 L85 6 L91 26 L96 18 L120 18" stroke="#3b82f6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="96" cy="18" r="2.2" fill="#95eb4b" stroke="#0b120e" stroke-width="0.8" />
          </svg>
          <div class="text-right font-mono shrink-0">
            <div class="text-[7px] text-slate-500 uppercase">Support Scope</div>
            <div class="text-[8.5px] font-bold text-slate-900">Onboarding</div>
            <div class="text-[6.5px] font-bold text-blue-700 industry-accent-text">Guided Setup</div>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Escalation Protocol</span>
          <span class="industry-accent-text text-blue-700 font-bold">Clinical Handoff</span>
        </div>
      </div>
    `,
    },
    'b2b-tech-software': {
        bgGrad: 'from-[#d9edc9] via-[#cce6b8] to-[#e6f4db]',
        lightGrad: 'linear-gradient(180deg, #d9edc9 0%, #cce6b8 55%, #e6f4db 100%)',
        darkGlow: 'rgba(149, 235, 75, 0.20)',
        darkAccent: '#95eb4b',
        darkBorder: 'rgba(149, 235, 75, 0.26)',
        badge: 'QUALIFIED OUTBOUND PIPELINE',
        nodeLabel: 'Outbound Pipeline',
        iconSvg: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" stroke="currentColor" stroke-width="2.2" /><line x1="12" y1="22.08" x2="12" y2="12" stroke="currentColor" stroke-width="2.2" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Outbound Pipeline -->
        <div class="flex items-center justify-between gap-2">
          <span class="text-[8.5px] font-bold tracking-tight text-slate-800 uppercase">OUTBOUND PIPELINE</span>
          <span class="industry-pill-neutral text-[7px] font-mono font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/80 shrink-0">
            CRM Synced
          </span>
        </div>

        <!-- 3-Column Qualification Stage Board -->
        <div class="grid grid-cols-3 gap-1.5 font-mono text-[6.5px]">
          <div class="industry-widget-well bg-slate-50/90 rounded p-1.5 border border-slate-200/80 space-y-1">
            <div class="text-slate-500 font-bold uppercase text-[6px]">Research</div>
            <div class="industry-sub-pill bg-white px-1 py-0.5 rounded border border-slate-200/80 text-slate-800 font-semibold truncate">ICP Accounts</div>
            <div class="industry-sub-pill bg-white px-1 py-0.5 rounded border border-slate-200/80 text-slate-600 truncate">Decision Makers</div>
          </div>

          <div class="industry-widget-well bg-slate-50/90 rounded p-1.5 border border-slate-200/80 space-y-1">
            <div class="text-slate-500 font-bold uppercase text-[6px]">Qualified</div>
            <div class="industry-sub-pill bg-white px-1 py-0.5 rounded border border-slate-200/80 text-slate-800 font-semibold truncate">Result Standard</div>
            <div class="industry-sub-pill bg-white px-1 py-0.5 rounded border border-slate-200/80 text-slate-600 truncate">Multi-Channel</div>
          </div>

          <div class="industry-pill-accent bg-[#95eb4b]/18 rounded p-1.5 border border-[#7ec73f]/40 space-y-1">
            <div class="text-[#233927] industry-accent-text font-extrabold uppercase text-[6px]">Booked</div>
            <div class="industry-sub-pill bg-white px-1 py-0.5 rounded border border-[#7ec73f]/40 text-slate-900 font-bold truncate">AE Calendar ✓</div>
            <div class="text-[6px] text-[#233927] industry-accent-text font-bold truncate">Pre-Call Brief</div>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Dedicated SDR Pod</span>
          <span class="industry-accent-text text-emerald-700 font-bold">Meeting Scheduled</span>
        </div>
      </div>
    `,
    },
    saas: {
        bgGrad: 'from-[#d2eedb] via-[#c2e7cf] to-[#e2f5e8]',
        lightGrad: 'linear-gradient(180deg, #d2eedb 0%, #c2e7cf 55%, #e2f5e8 100%)',
        darkGlow: 'rgba(52, 211, 153, 0.22)',
        darkAccent: '#6ee7b7',
        darkBorder: 'rgba(52, 211, 153, 0.26)',
        badge: 'GROWTH & RETENTION OPS',
        nodeLabel: 'Lifecycle Ops',
        iconSvg: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: Growth & Retention Ops -->
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 text-[8.5px] font-bold tracking-tight text-slate-800 uppercase">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#10b981;"></span>
            <span>GROWTH &amp; RETENTION</span>
          </div>
          <span class="industry-pill-accent text-[7px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.5 rounded shrink-0">
            Account Health
          </span>
        </div>

        <!-- Clean Lifecycle Trend SVG (Top-left pill, bounded endpoint — ZERO clipping or overlap) -->
        <div class="industry-widget-well relative h-[62px] w-full bg-slate-50/90 rounded-lg border border-slate-200/80 overflow-hidden px-2 pt-2 pb-1">
          <div class="industry-sub-pill absolute left-2 top-1.5 z-10 inline-flex items-center gap-1 text-[6.5px] font-mono font-bold bg-white/95 text-slate-800 border border-slate-200/90 px-1.5 py-0.5 rounded shadow-2xs">
            <span class="w-1.5 h-1.5 rounded-full" style="background-color:#10b981;"></span>
            <span>Lifecycle Stage</span>
          </div>
          <svg class="w-full h-full" viewBox="0 0 100 44" preserveAspectRatio="none" fill="none">
            <defs>
              <linearGradient id="saasAreaGradClean" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#34d399" stop-opacity="0.34" />
                <stop offset="100%" stop-color="#34d399" stop-opacity="0.0" />
              </linearGradient>
            </defs>
            <path d="M0 40 C 18 39, 28 34, 42 30 C 56 26, 68 18, 92 10 L 92 44 L 0 44 Z" fill="url(#saasAreaGradClean)" />
            <path d="M0 40 C 18 39, 28 34, 42 30 C 56 26, 68 18, 92 10" stroke="#10b981" stroke-width="2" stroke-linecap="round" />
            <circle cx="92" cy="10" r="2.6" fill="#95eb4b" stroke="#0b120e" stroke-width="1" />
          </svg>
        </div>

        <!-- Grounded Footer -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Onboarding → Renewal</span>
          <span class="industry-accent-text text-emerald-700 font-bold">Playbook Active</span>
        </div>
      </div>
    `,
    },
    'erp-systems': {
        bgGrad: 'from-[#d9e1ec] via-[#cad5e4] to-[#e6ecf3]',
        lightGrad: 'linear-gradient(180deg, #d9e1ec 0%, #cad5e4 55%, #e6ecf3 100%)',
        darkGlow: 'rgba(148, 163, 184, 0.22)',
        darkAccent: '#cbd5e1',
        darkBorder: 'rgba(148, 163, 184, 0.28)',
        badge: 'CRM ↔ ERP WORKFLOW OPS',
        nodeLabel: 'ERP Support & Ops',
        iconSvg: '<ellipse cx="12" cy="5" rx="9" ry="3" stroke="currentColor" stroke-width="2.2" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" stroke="currentColor" stroke-width="2.2" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" stroke="currentColor" stroke-width="2.2" />',
        illustrationHtml: `
      <div class="industry-widget-card w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 font-mono flex flex-col justify-between h-[126px] overflow-hidden">
        <!-- Header: ERP Sync + Readable Dark-Mode Badge -->
        <div class="flex items-center justify-between gap-2">
          <span class="text-[8.5px] font-bold tracking-tight text-slate-800 uppercase">CRM ↔ ERP WORKFLOW</span>
          <span class="industry-pill-neutral text-[7px] font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded border border-slate-200/80 shrink-0">
            Bi-Directional
          </span>
        </div>

        <!-- Bidirectional Data Bridge -->
        <div class="flex items-center justify-between gap-2">
          <div class="industry-widget-well flex-1 bg-slate-50/90 border border-slate-200/80 rounded-lg p-1.5 text-center">
            <div class="text-[7px] font-extrabold text-slate-900">CRM Stack</div>
            <div class="text-[6px] text-slate-500">Accounts &amp; Deals</div>
          </div>

          <div class="flex flex-col items-center gap-0.5 shrink-0">
            <span class="industry-pill-accent text-[8px] font-extrabold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded-full border border-slate-200/80">⇄</span>
            <span class="text-[6px] font-bold text-slate-500">Audited</span>
          </div>

          <div class="industry-widget-well flex-1 bg-slate-50/90 border border-slate-200/80 rounded-lg p-1.5 text-center">
            <div class="text-[7px] font-extrabold text-slate-900">ERP Core</div>
            <div class="text-[6px] text-slate-500">Orders &amp; Ops</div>
          </div>
        </div>

        <!-- Grounded Footer -->
        <div class="flex items-center justify-between text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Ticket &amp; Data Hygiene</span>
          <span class="industry-accent-text text-slate-700 font-bold">QA Verified</span>
        </div>
      </div>
    `,
    },
};
const sectorFeatureList = Object.values(exports.sectorFeatureMap);
const defaultSectorFeature = exports.sectorFeatureMap['telecom-contact-centers'];
function getSectorFeature(slug, fallbackIndex = 0) {
    const exact = exports.sectorFeatureMap[slug];
    if (exact)
        return exact;
    if (sectorFeatureList.length > 0) {
        const safeIdx = ((fallbackIndex % sectorFeatureList.length) + sectorFeatureList.length) % sectorFeatureList.length;
        return sectorFeatureList[safeIdx] ?? defaultSectorFeature;
    }
    return defaultSectorFeature;
}
exports.getSectorFeatureConfig = getSectorFeature;
//# sourceMappingURL=industryCards.js.map