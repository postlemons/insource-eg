export interface SectorFeatureConfig {
  bgGrad: string;
  badge: string;
  nodeLabel: string;
  iconSvg: string;
  illustrationHtml: string;
}

export const sectorFeatureMap: Record<string, SectorFeatureConfig> = {
  'telecom-contact-centers': {
    bgGrad: 'from-[#d5e3f7] via-[#c5d8f3] to-[#e1ecfb]',
    badge: 'OMNICHANNEL SURGE ROUTING',
    nodeLabel: 'Omnichannel Router',
    iconSvg: '<path d="M3 18v-6a9 9 0 0 1 18 0v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px]">
        <!-- Header: Live Audio Channel & REC Pill -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5 font-bold tracking-tight text-slate-800 text-[8.5px]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="uppercase">VOICE CHANNEL #04</span>
          </div>
          <div class="flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200/80 font-mono text-[7.5px] font-bold px-1.5 py-0.5 rounded-full">
            <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
            <span>03:42 REC</span>
          </div>
        </div>

        <!-- Dynamic Audio Equalizer Waveform (Clean Light Container with Crisp Multicolored Frequency Bars) -->
        <div class="bg-slate-50/90 rounded-lg p-1.5 border border-slate-200/80 flex flex-col justify-between h-[64px]">
          <div class="flex items-center justify-between text-[6.5px] font-mono text-slate-500 font-semibold">
            <span>STEREO SPECTRUM • 48kHz</span>
            <span class="text-emerald-700 font-extrabold bg-[#95eb4b]/30 px-1 py-0.2 rounded border border-[#7ec73f]/40">Opus HD</span>
          </div>
          <div class="flex items-end justify-between gap-[2px] h-8 px-0.5">
            <span class="w-[3px] h-[30%] bg-slate-300 rounded-full"></span>
            <span class="w-[3px] h-[55%] bg-sky-400 rounded-full"></span>
            <span class="w-[3px] h-[85%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[100%] bg-emerald-500 rounded-full"></span>
            <span class="w-[3px] h-[70%] bg-sky-400 rounded-full"></span>
            <span class="w-[3px] h-[40%] bg-slate-300 rounded-full"></span>
            <span class="w-[3px] h-[65%] bg-sky-400 rounded-full"></span>
            <span class="w-[3px] h-[95%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[80%] bg-emerald-500 rounded-full"></span>
            <span class="w-[3px] h-[45%] bg-slate-300 rounded-full"></span>
            <span class="w-[3px] h-[90%] bg-emerald-500 rounded-full"></span>
            <span class="w-[3px] h-[100%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[60%] bg-sky-400 rounded-full"></span>
            <span class="w-[3px] h-[85%] bg-sky-400 rounded-full"></span>
            <span class="w-[3px] h-[100%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[90%] bg-emerald-500 rounded-full"></span>
            <span class="w-[3px] h-[50%] bg-slate-300 rounded-full"></span>
            <span class="w-[3px] h-[75%] bg-sky-400 rounded-full"></span>
            <span class="w-[3px] h-[95%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[65%] bg-slate-300 rounded-full"></span>
            <span class="w-[3px] h-[40%] bg-slate-300 rounded-full"></span>
            <span class="w-[3px] h-[80%] bg-emerald-500 rounded-full"></span>
            <span class="w-[3px] h-[100%] bg-[#95eb4b] rounded-full"></span>
            <span class="w-[3px] h-[55%] bg-sky-400 rounded-full"></span>
          </div>
        </div>

        <!-- Telemetry Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Queue: 0s • 18 Agents</span>
          <span class="text-emerald-700 font-bold">CSAT 4.95/5.0</span>
        </div>
      </div>
    `,
  },
  'ai-cloud-services': {
    bgGrad: 'from-[#dcd7f8] via-[#cfc8f4] to-[#e5e1fa]',
    badge: 'HIGH-GROWTH INFRASTRUCTURE',
    nodeLabel: 'Cognitive Cloud Ops',
    iconSvg: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 font-mono flex flex-col justify-between h-[126px]">
        <!-- Header: Blade Chassis + Latency Badge -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5 text-[8.5px] font-bold text-slate-800 uppercase tracking-tight">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>GPU BLADE H100 SXM5</span>
          </div>
          <span class="text-[7.5px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-200">
            Latency: 12ms
          </span>
        </div>

        <!-- Dual Blade Chassis with Status Tags -->
        <div class="space-y-1">
          <div class="flex items-center justify-between bg-slate-50/90 px-2 py-1 rounded border border-slate-200/80 text-[7px]">
            <div class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-[#95eb4b] border border-[#7ec73f]"></span>
              <span class="text-slate-900 font-bold">NODE 01-A</span>
            </div>
            <span class="text-emerald-700 font-extrabold bg-[#95eb4b]/30 px-1 py-0.2 rounded border border-[#7ec73f]/40">94% VRAM</span>
            <span class="text-slate-600">4.8k tok/s</span>
          </div>
          <div class="flex items-center justify-between bg-slate-50/90 px-2 py-1 rounded border border-slate-200/80 text-[7px]">
            <div class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-[#95eb4b] border border-[#7ec73f]"></span>
              <span class="text-slate-900 font-bold">NODE 01-B</span>
            </div>
            <span class="text-emerald-700 font-extrabold bg-[#95eb4b]/30 px-1 py-0.2 rounded border border-[#7ec73f]/40">89% VRAM</span>
            <span class="text-slate-600">4.2k tok/s</span>
          </div>
        </div>

        <!-- Neural Mesh Telemetry -->
        <div class="flex items-center justify-between text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span class="flex items-center gap-1"><span class="text-emerald-600 font-bold">●─●─●</span> Mesh Interconnect</span>
          <span class="text-slate-900 font-bold">InfiniBand 800G</span>
        </div>
      </div>
    `,
  },
  'cybersecurity-agencies': {
    bgGrad: 'from-[#cce8de] via-[#bce0d3] to-[#d9f0e8]',
    badge: 'ZERO-TRUST GTM PIPELINE',
    nodeLabel: 'Threat Guard SLA',
    iconSvg: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px]">
        <!-- Header: Zero-Trust SOC + Status Pill -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5 font-bold tracking-tight text-slate-800 text-[8.5px]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="uppercase">ZERO-TRUST SOC</span>
          </div>
          <span class="font-mono text-[7.5px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-200">
            Perimeter Secure
          </span>
        </div>

        <!-- Circular Radar Screen HUD + Firewall Metrics -->
        <div class="grid grid-cols-5 gap-2 items-center">
          <!-- Circular Radar Screen -->
          <div class="col-span-2 flex items-center justify-center">
            <div class="w-13 h-13 rounded-full bg-slate-50 p-1 flex items-center justify-center relative overflow-hidden border border-slate-200 shadow-inner">
              <!-- Concentric Radar Rings -->
              <div class="absolute inset-1 rounded-full border border-emerald-500/25"></div>
              <div class="absolute inset-2.5 rounded-full border border-emerald-500/35"></div>
              <!-- Crosshairs -->
              <div class="absolute w-full h-[0.5px] bg-slate-300"></div>
              <div class="absolute h-full w-[0.5px] bg-slate-300"></div>
              <!-- Sweep Cone -->
              <div class="absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-[#95eb4b]/40 rounded-full animate-spin [animation-duration:3s]"></div>
              <!-- Central Defensive Shield SVG -->
              <svg class="w-4 h-4 text-emerald-700 relative z-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              <!-- Threat Blip -->
              <span class="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-rose-500 shadow-2xs"></span>
            </div>
          </div>
          <!-- Firewall Filter & Perimeter Gauge -->
          <div class="col-span-3 space-y-1">
            <div class="p-1 rounded bg-slate-50 border border-slate-200 font-mono text-[7px]">
              <div class="flex justify-between text-slate-700 font-semibold">
                <span>Firewall Filter</span>
                <span class="font-extrabold text-slate-900">1.4M req/s</span>
              </div>
              <div class="w-full h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
                <div class="w-full h-full bg-[#95eb4b]"></div>
              </div>
            </div>
            <div class="flex items-center justify-between font-mono text-[6.5px]">
              <span class="text-rose-600 font-bold">SYN-Flood Blocked</span>
              <span class="text-emerald-700 font-bold">0 Breaches</span>
            </div>
          </div>
        </div>

        <!-- Telemetry Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>SOC2 Type II Verified</span>
          <span class="text-emerald-700 font-bold">MTTR: 1.2m</span>
        </div>
      </div>
    `,
  },
  'it-consulting': {
    bgGrad: 'from-[#d5e3f7] via-[#c5d8f3] to-[#e1ecfb]',
    badge: 'ADVISORY DEALS & RFPS',
    nodeLabel: 'Advisory & Modernization',
    iconSvg: '<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2.2" /><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px]">
        <!-- Header: Schedule Title + Date Range -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5 font-bold tracking-tight text-slate-800 text-[8.5px]">
            <span class="w-1.5 h-1.5 rounded-full bg-[#95eb4b] animate-pulse"></span>
            <span class="uppercase">RESOURCE PLANNING</span>
          </div>
          <span class="font-mono text-[7.5px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-black/5">
            May W18 – W22
          </span>
        </div>

        <!-- Gantt Schedule Grid with Colored Day Blocks -->
        <div class="space-y-1 text-[7.5px]">
          <!-- Day Columns Header -->
          <div class="grid grid-cols-6 gap-1 font-mono text-[7px] font-bold text-slate-400 text-center pb-0.5 border-b border-slate-100">
            <span class="text-left font-sans text-slate-600">TRACK</span>
            <span>M 18</span><span>T 19</span><span>W 20</span><span>T 21</span><span>F 22</span>
          </div>
          <!-- Task 1: Pink Task Bar -->
          <div class="grid grid-cols-6 gap-1 items-center">
            <span class="font-semibold text-slate-700 truncate text-[7px]">Cloud Pod</span>
            <div class="col-span-5 relative h-3.5 bg-slate-100/80 rounded flex items-center p-0.5">
              <div class="w-[65%] h-full rounded bg-rose-200 border border-rose-300 text-rose-900 font-extrabold text-[6.5px] px-1 flex items-center justify-between shadow-2xs">
                <span>Sprint 14</span><span class="opacity-75">W18</span>
              </div>
            </div>
          </div>
          <!-- Task 2: Electric Lime Task Bar -->
          <div class="grid grid-cols-6 gap-1 items-center">
            <span class="font-semibold text-slate-700 truncate text-[7px]">API Mesh</span>
            <div class="col-span-5 relative h-3.5 bg-slate-100/80 rounded flex items-center p-0.5">
              <div class="ml-[20%] w-[75%] h-full rounded bg-[#95eb4b] border border-[#7ec73f] text-[#0b120e] font-extrabold text-[6.5px] px-1 flex items-center justify-between shadow-2xs">
                <span>Modernization</span><span class="opacity-75">W19-22</span>
              </div>
            </div>
          </div>
          <!-- Task 3: Purple Task Bar -->
          <div class="grid grid-cols-6 gap-1 items-center">
            <span class="font-semibold text-slate-700 truncate text-[7px]">Audit SLA</span>
            <div class="col-span-5 relative h-3.5 bg-slate-100/80 rounded flex items-center p-0.5">
              <div class="ml-[45%] w-[50%] h-full rounded bg-purple-200 border border-purple-300 text-purple-900 font-extrabold text-[6.5px] px-1 flex items-center justify-between shadow-2xs">
                <span>Signed Off ✓</span><span class="opacity-75">W21</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Telemetry Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>⚡ 18 Engs Allocated</span>
          <span class="text-emerald-700 font-bold">100% On-Track</span>
        </div>
      </div>
    `,
  },
  'fintech': {
    bgGrad: 'from-[#d2ebd8] via-[#c1e3c9] to-[#e0f3e4]',
    badge: 'COMPLIANCE & KYC OPERATIONS',
    nodeLabel: 'Ledger & Compliance',
    iconSvg: '<line x1="3" y1="21" x2="21" y2="21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /><line x1="4" y1="10" x2="20" y2="10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /><polygon points="12 3 2 10 22 10 12 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /><line x1="6" y1="10" x2="6" y2="21" stroke="currentColor" stroke-width="2.2" /><line x1="10" y1="10" x2="10" y2="21" stroke="currentColor" stroke-width="2.2" /><line x1="14" y1="10" x2="14" y2="21" stroke="currentColor" stroke-width="2.2" /><line x1="18" y1="10" x2="18" y2="21" stroke="currentColor" stroke-width="2.2" />',
    illustrationHtml: `
      <div dir="ltr" class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex items-center gap-2.5 h-[126px]">
        <!-- Left: Metallic Dark Titanium EMV Corporate Card Graphic -->
        <div class="w-32 sm:w-36 h-[106px] rounded-xl bg-gradient-to-br from-slate-900 via-slate-800 to-black p-2 text-white shadow-md border border-slate-700/60 flex flex-col justify-between shrink-0 relative overflow-hidden">
          <div class="flex items-center justify-between">
            <!-- Golden EMV Microchip -->
            <div class="w-4 h-3 rounded bg-gradient-to-tr from-amber-400 via-amber-200 to-amber-500 border border-amber-600/70 p-[1px] flex flex-col justify-around">
              <div class="w-full h-[0.5px] bg-amber-700"></div>
              <div class="w-full h-[0.5px] bg-amber-700"></div>
            </div>
            <!-- Contactless Wave Icon SVG -->
            <svg class="w-3 h-3 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M8.5 16.5a5 5 0 0 1 0-7M12 20a10 10 0 0 0 0-14M15.5 23.5a15 15 0 0 0 0-21" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <div class="font-mono text-[7px] tracking-widest text-slate-300">•••• 8921</div>
            <div class="flex items-center justify-between font-mono text-[6px] text-slate-400 mt-0.5">
              <span>INSOURCE</span>
              <span class="text-[#95eb4b] font-bold">CORP</span>
            </div>
          </div>
        </div>

        <!-- Right: Ascending Balance Stream & Sparkline -->
        <div class="flex-1 min-w-0 flex flex-col justify-between h-[106px] py-0.5">
          <div>
            <div class="text-[7px] uppercase tracking-wider text-slate-500 font-bold">Settled Volume</div>
            <div class="font-mono font-extrabold text-slate-900 text-[11px] leading-tight">+$248,500.00</div>
          </div>
          <!-- Mini Ascending Sparkline SVG -->
          <div class="flex items-center gap-1.5">
            <svg class="w-16 h-3.5 text-emerald-600" viewBox="0 0 70 16" fill="none">
              <path d="M0 13 L12 11 L24 12 L36 8 L48 9 L60 3 L70 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M0 13 L12 11 L24 12 L36 8 L48 9 L60 3 L70 2 V16 H0 Z" fill="currentColor" fill-opacity="0.18"/>
            </svg>
            <span class="font-mono text-[7px] font-extrabold text-emerald-800 bg-emerald-100 px-1 py-0.5 rounded">+18.4%</span>
          </div>
          <div class="font-mono text-[6.5px] text-slate-500 border-t border-slate-100 pt-1">
            Instant ACH • Latency: 0.8s
          </div>
        </div>
      </div>
    `,
  },
  'logistics-technology': {
    bgGrad: 'from-[#f2e2ce] via-[#ead4b9] to-[#f7ecde]',
    badge: 'CONTROL TOWER & DISPATCH',
    nodeLabel: 'Freight Telemetry Pod',
    iconSvg: '<rect x="1" y="3" width="15" height="13" rx="1" stroke="currentColor" stroke-width="2.2" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /><circle cx="5.5" cy="18.5" r="2.5" stroke="currentColor" stroke-width="2.2" /><circle cx="18.5" cy="18.5" r="2.5" stroke="currentColor" stroke-width="2.2" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px]">
        <!-- Header: Control Tower + Status -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5 font-bold tracking-tight text-slate-800 text-[8.5px]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="uppercase">CONTROL TOWER DISPATCH</span>
          </div>
          <span class="font-mono text-[7.5px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-black/5">
            TRK #118 • ON-TIME
          </span>
        </div>

        <!-- Route Dispatch Map Line Graphic (LAX ➔ PHX) -->
        <div class="bg-slate-50 p-1.5 rounded-lg border border-slate-200/80">
          <div class="flex items-center justify-between">
            <!-- Origin LAX -->
            <div class="flex flex-col items-center shrink-0">
              <span class="w-2.5 h-2.5 rounded-full bg-slate-800 border-2 border-white shadow-2xs"></span>
              <span class="font-mono font-extrabold text-[7.5px] text-slate-900 mt-0.5">LAX</span>
            </div>
            <!-- Dotted Route Path Line + Transit Semi-Truck Badge -->
            <div class="flex-1 px-2 relative flex items-center justify-center">
              <div class="w-full border-t-2 border-dashed border-slate-300"></div>
              <div class="absolute -top-2 px-1.5 py-0.5 rounded-full bg-[#95eb4b] text-[#0b120e] shadow-2xs flex items-center gap-1 border border-[#7ec73f]">
                <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <rect x="1" y="3" width="14" height="12" rx="1"/>
                  <polygon points="15 7 19 7 22 10 22 15 15 15 15 7"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/>
                  <circle cx="17.5" cy="18.5" r="2.5"/>
                </svg>
                <span class="font-mono font-extrabold text-[6.5px]">372 mi</span>
              </div>
            </div>
            <!-- Destination PHX -->
            <div class="flex flex-col items-center shrink-0">
              <span class="w-2.5 h-2.5 rounded-full bg-[#95eb4b] border-2 border-slate-800 shadow-2xs"></span>
              <span class="font-mono font-extrabold text-[7.5px] text-slate-900 mt-0.5">PHX</span>
            </div>
          </div>
        </div>

        <!-- Shipping Barcode Progress Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <div class="flex items-center gap-1">
            <div class="flex items-center gap-[1px] h-2.5">
              <span class="w-[1.5px] h-full bg-slate-900"></span>
              <span class="w-[1px] h-full bg-slate-400"></span>
              <span class="w-[2px] h-full bg-slate-900"></span>
              <span class="w-[1px] h-full bg-slate-400"></span>
              <span class="w-[2.5px] h-full bg-slate-900"></span>
              <span class="w-[1px] h-full bg-slate-400"></span>
              <span class="w-[1.5px] h-full bg-slate-900"></span>
            </div>
            <span class="font-bold text-slate-900">#9400-8912-US</span>
          </div>
          <span class="text-emerald-700 font-bold">Cold Chain: 3.4°C OK</span>
        </div>
      </div>
    `,
  },
  'software-development': {
    bgGrad: 'from-[#e4dcf8] via-[#d5cbf3] to-[#ede8fc]',
    badge: 'DEDICATED SQUAD SCOPING',
    nodeLabel: 'Sprint Delivery Pod',
    iconSvg: '<polyline points="16 18 22 12 16 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /><polyline points="8 6 2 12 8 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 font-mono flex flex-col justify-between h-[126px]">
        <!-- macOS Traffic Light Header -->
        <div class="flex items-center justify-between pb-1 border-b border-slate-100">
          <div class="flex items-center gap-1.5">
            <div class="flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-rose-500"></span>
              <span class="w-2 h-2 rounded-full bg-amber-400"></span>
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
            </div>
            <span class="text-[8px] font-bold text-slate-700 ml-1">deploy.ts</span>
          </div>
          <span class="text-[7.5px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-black/5">
            v4.18.2
          </span>
        </div>

        <!-- Syntax Code Block on Light Ground -->
        <div class="p-1 rounded bg-slate-50 border border-slate-200 text-[7.5px] leading-relaxed">
          <div>
            <span class="text-purple-700 font-bold">const</span> <span class="text-blue-700 font-semibold">app</span> = <span class="text-purple-700 font-bold">await</span> <span class="text-amber-800 font-bold">deploy</span>({
          </div>
          <div class="pl-2.5">
            squad: <span class="text-emerald-900 font-bold bg-[#95eb4b]/35 px-1 py-0.2 rounded border border-[#7ec73f]/50">'dedicated'</span>,
            tests: <span class="text-blue-700 font-bold">true</span>
          </div>
          <div>});</div>
        </div>

        <!-- Git Branch Commit Graph -->
        <div class="flex items-center justify-between text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <div class="flex items-center gap-1">
            <span class="text-emerald-600">●</span><span class="text-slate-300">──</span><span class="text-emerald-500">●</span><span class="text-slate-300">──</span><span class="text-purple-600">●</span>
            <span class="text-slate-900 font-bold ml-0.5">main</span>
          </div>
          <span class="text-emerald-700 font-bold">88/88 Passed ✓</span>
        </div>
      </div>
    `,
  },
  'healthcare-medical-aesthetics': {
    bgGrad: 'from-[#dcd7f8] via-[#cfc8f4] to-[#e5e1fa]',
    badge: 'PATIENT BOOKING & RETENTION',
    nodeLabel: 'Patient & Clinic Ops',
    iconSvg: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px]">
        <!-- Header: Clinic Schedule + Booked Status -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5 font-bold tracking-tight text-slate-800 text-[8.5px]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="uppercase">CLINIC SCHEDULE</span>
          </div>
          <span class="font-mono text-[7.5px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-200">
            100% Booked
          </span>
        </div>

        <!-- Appointment Booking Slot Pills -->
        <div class="space-y-1">
          <!-- Slot 1: 10:00 Dr. Chen -->
          <div class="flex items-center gap-1.5 p-1 rounded-md bg-purple-50 border border-purple-200/80 text-[7.5px]">
            <span class="font-mono font-bold text-purple-900 shrink-0">10:00</span>
            <div class="flex-1 min-w-0 flex items-center justify-between gap-1 truncate">
              <span class="font-bold text-purple-950 truncate">Dr. Chen • Aesthetics Laser</span>
              <span class="px-1 py-0.5 rounded bg-purple-200 text-purple-900 text-[6.5px] font-extrabold uppercase shrink-0">In Session</span>
            </div>
          </div>
          <!-- Slot 2: 11:30 Consultation -->
          <div class="flex items-center gap-1.5 p-1 rounded-md bg-[#95eb4b]/15 border border-[#95eb4b]/40 text-[7.5px]">
            <span class="font-mono font-bold text-slate-700 shrink-0">11:30</span>
            <div class="flex-1 min-w-0 flex items-center justify-between gap-1 truncate">
              <span class="font-bold text-slate-900 truncate">Consultation • VIP Suite 3</span>
              <span class="px-1 py-0.5 rounded bg-[#95eb4b] text-[#0b120e] text-[6.5px] font-extrabold uppercase shrink-0">Confirmed</span>
            </div>
          </div>
        </div>

        <!-- Telemetry Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>EHR Synced • HIPAA OK</span>
          <span class="text-emerald-700 font-bold">0 No-Shows</span>
        </div>
      </div>
    `,
  },
  'medtech-digital-health': {
    bgGrad: 'from-[#cce8de] via-[#bce0d3] to-[#d9f0e8]',
    badge: 'CLINICAL DEVICE TELEMETRY',
    nodeLabel: 'Clinical Telemetry',
    iconSvg: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px]">
        <!-- Header: Vital Telemetry & SpO2 -->
        <div class="flex items-center justify-between">
          <div class="flex items-baseline gap-1.5">
            <span class="font-mono font-extrabold text-[15px] text-slate-900 leading-none">72</span>
            <span class="font-mono text-[7.5px] font-bold text-slate-600 uppercase">BPM</span>
            <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse ml-0.5"></span>
          </div>
          <div class="flex items-center gap-1 font-mono text-[7.5px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-200">
            <span>LEAD II • SpO2: 99%</span>
          </div>
        </div>

        <!-- High-Contrast ECG Rhythm Waveform with Medical Grid Lines on Light Slate Ground -->
        <div class="w-full h-11 bg-slate-50/90 rounded-lg relative overflow-hidden flex items-center border border-slate-200/80 p-0.5">
          <!-- Subtle horizontal medical grid lines -->
          <div class="absolute inset-x-0 top-2.5 border-t border-dashed border-slate-200/70"></div>
          <div class="absolute inset-x-0 bottom-2.5 border-t border-dashed border-slate-200/70"></div>
          <svg class="w-full h-8 text-emerald-600 relative z-10" viewBox="0 0 200 30" fill="none">
            <path d="M0 15 h35 l3 -6 l4 24 l4 -30 l4 16 l3 -4 h35 l3 -6 l4 24 l4 -30 l4 16 l3 -4 h35 l3 -6 l4 24 l4 -30 l4 16 l3 -4 h30" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>

        <!-- Telemetry Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>NIBP: 118/76 • 12ms Sync</span>
          <span class="text-emerald-700 font-bold">FDA Class II Verified</span>
        </div>
      </div>
    `,
  },
  'b2b-tech-software': {
    bgGrad: 'from-[#e4dcf8] via-[#d5cbf3] to-[#ede8fc]',
    badge: 'QUALIFIED ENTERPRISE PIPELINE',
    nodeLabel: 'Enterprise GTM Engine',
    iconSvg: '<rect x="2" y="2" width="20" height="8" rx="2" stroke="currentColor" stroke-width="2.2" /><rect x="2" y="14" width="20" height="8" rx="2" stroke="currentColor" stroke-width="2.2" /><line x1="6" y1="6" x2="6.01" y2="6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /><line x1="6" y1="18" x2="6.01" y2="18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px]">
        <!-- Header: Kanban Pipeline Target -->
        <div class="flex items-center justify-between pb-0.5">
          <div class="flex items-center gap-1.5 font-bold tracking-tight text-slate-800 text-[8.5px]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="uppercase">GTM KANBAN PIPELINE</span>
          </div>
          <span class="font-mono text-[7.5px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-black/5">
            $4.8M Target
          </span>
        </div>

        <!-- 3-Column Kanban Board (Lead ➔ Demo ➔ Won) -->
        <div class="grid grid-cols-3 gap-1 text-[7px]">
          <!-- Column 1: Lead -->
          <div class="rounded-md bg-slate-50 p-1 border border-slate-200/80 flex flex-col gap-0.5">
            <div class="flex items-center justify-between font-bold text-slate-600 pb-0.5 border-b border-slate-200 text-[6.5px]">
              <span>LEAD</span>
              <span class="font-mono text-slate-700">14</span>
            </div>
            <div class="p-1 rounded bg-white shadow-2xs border border-slate-200">
              <div class="font-bold text-slate-900 truncate">Acme Inc</div>
              <div class="font-mono text-[6px] text-slate-600 font-semibold">$85k • Inbound</div>
            </div>
          </div>
          <!-- Column 2: Demo -->
          <div class="rounded-md bg-slate-50 p-1 border border-slate-200/80 flex flex-col gap-0.5">
            <div class="flex items-center justify-between font-bold text-slate-600 pb-0.5 border-b border-slate-200 text-[6.5px]">
              <span>DEMO</span>
              <span class="font-mono text-slate-700">6</span>
            </div>
            <div class="p-1 rounded bg-white shadow-2xs border border-slate-200">
              <div class="font-bold text-slate-900 truncate">DataCloud</div>
              <div class="font-mono text-[6px] text-slate-600 font-semibold">$180k • POC</div>
            </div>
          </div>
          <!-- Column 3: Won (Electric Lime Accent) -->
          <div class="rounded-md bg-emerald-50/60 p-1 border border-emerald-200/80 flex flex-col gap-0.5">
            <div class="flex items-center justify-between font-extrabold text-emerald-900 pb-0.5 border-b border-emerald-200 text-[6.5px]">
              <span>WON</span>
              <span class="font-mono text-emerald-900">8</span>
            </div>
            <div class="p-1 rounded bg-[#95eb4b] shadow-2xs border border-[#7ec73f] text-[#0b120e]">
              <div class="font-extrabold truncate">Snowflake</div>
              <div class="font-mono text-[6px] font-extrabold">$420k ✓</div>
            </div>
          </div>
        </div>

        <!-- Telemetry Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Win Rate: 34.2%</span>
          <span class="text-emerald-700 font-bold">Cycle: 22d (-18%)</span>
        </div>
      </div>
    `,
  },
  'saas': {
    bgGrad: 'from-[#d2ebd8] via-[#c1e3c9] to-[#e0f3e4]',
    badge: 'SAAS REVENUE ACCELERATION',
    nodeLabel: 'Recurring Revenue Pod',
    iconSvg: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px]">
        <!-- Header: Recurring Revenue + ARR Badge -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5 font-bold tracking-tight text-slate-800 text-[8.5px]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="uppercase">RECURRING REVENUE</span>
          </div>
          <span class="font-mono text-[8px] font-extrabold text-[#0b120e] bg-[#95eb4b] px-2 py-0.5 rounded-full border border-[#7ec73f] shadow-2xs">
            $4.2M ARR
          </span>
        </div>

        <!-- Rising Revenue Area Chart Curve -->
        <div class="h-14 w-full bg-slate-50/90 rounded-lg border border-slate-200/80 p-1 relative overflow-hidden flex items-end">
          <!-- Horizontal Grid Dashes -->
          <div class="absolute inset-x-0 top-3 border-t border-dashed border-slate-200"></div>
          <div class="absolute inset-x-0 top-7 border-t border-dashed border-slate-200"></div>
          <!-- SVG Area Chart Curve -->
          <svg class="w-full h-11 text-emerald-600 relative z-10" viewBox="0 0 100 40" preserveAspectRatio="none">
            <defs>
              <linearGradient id="saasAreaGradLive" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#95eb4b" stop-opacity="0.65" />
                <stop offset="100%" stop-color="#95eb4b" stop-opacity="0.0" />
              </linearGradient>
            </defs>
            <path d="M0 35 Q 25 32, 45 22 T 85 10 T 100 4 L 100 40 L 0 40 Z" fill="url(#saasAreaGradLive)" />
            <path d="M0 35 Q 25 32, 45 22 T 85 10 T 100 4" fill="none" stroke="#2e7d32" stroke-width="2.2" stroke-linecap="round" />
            <circle cx="100" cy="4" r="2.5" fill="#95eb4b" stroke="#0b120e" stroke-width="1.2" />
          </svg>
          <div class="absolute right-2 top-1.5 font-mono font-extrabold text-[7.5px] text-slate-900 bg-white/95 px-1.5 py-0.5 rounded shadow-2xs border border-slate-200">
            $350k MRR
          </div>
        </div>

        <!-- Telemetry Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>Net Retention: 128%</span>
          <span class="text-emerald-700 font-bold">+34% YoY Growth</span>
        </div>
      </div>
    `,
  },
  'erp-systems': {
    bgGrad: 'from-[#f2e2ce] via-[#ead4b9] to-[#f7ecde]',
    badge: 'ENTERPRISE BUYER ACQUISITION',
    nodeLabel: 'ERP Architecture Pod',
    iconSvg: '<ellipse cx="12" cy="5" rx="9" ry="3" stroke="currentColor" stroke-width="2.2" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" stroke="currentColor" stroke-width="2.2" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" stroke="currentColor" stroke-width="2.2" />',
    illustrationHtml: `
      <div class="w-full bg-white/95 backdrop-blur-sm rounded-xl p-2.5 shadow-sm border border-black/10 text-slate-800 flex flex-col justify-between h-[126px]">
        <!-- Header: Schema Sync Bus -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5 font-bold tracking-tight text-slate-800 text-[8.5px]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="uppercase">SCHEMA SYNC BUS</span>
          </div>
          <span class="font-mono text-[7.5px] font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-black/5">
            Bi-Directional
          </span>
        </div>

        <!-- Database Cylinder Schema Connection Diagram -->
        <div class="py-1 px-1 bg-slate-50/90 rounded-lg border border-slate-200/80 flex items-center justify-between gap-1">
          <!-- Left Node: SAP -->
          <div class="flex flex-col items-center bg-white p-1 rounded-md border border-slate-200 shadow-2xs shrink-0 w-14 sm:w-16 text-center">
            <svg class="w-3.5 h-3.5 text-slate-700 mb-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <ellipse cx="12" cy="5" rx="9" ry="3"/>
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
            </svg>
            <span class="font-bold text-[7px] text-slate-800 truncate">SAP S/4</span>
            <span class="font-mono text-[6px] text-slate-600">GL Master</span>
          </div>
          <!-- Connector 1 -->
          <div class="flex-1 flex flex-col items-center">
            <div class="w-full border-t border-dashed border-slate-300 relative flex items-center justify-center">
              <span class="text-[7px] text-[#3f5714] font-bold absolute -top-2 bg-[#95eb4b] rounded-full px-1">➔</span>
            </div>
            <span class="font-mono text-[5.5px] text-slate-600 mt-1">Bus v2</span>
          </div>
          <!-- Center Hub: Insource Core Bus -->
          <div class="flex flex-col items-center bg-[#95eb4b] p-1 rounded-md border border-[#7ec73f] shadow-2xs shrink-0 w-14 sm:w-16 text-center text-[#0b120e]">
            <svg class="w-3.5 h-3.5 mb-0.5 text-[#0b120e]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <ellipse cx="12" cy="5" rx="9" ry="3"/>
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
            </svg>
            <span class="font-extrabold text-[7px] truncate">Core Hub</span>
            <span class="font-mono text-[6px] font-bold">0 Drift</span>
          </div>
          <!-- Connector 2 -->
          <div class="flex-1 flex flex-col items-center">
            <div class="w-full border-t border-dashed border-slate-300 relative flex items-center justify-center">
              <span class="text-[7px] text-[#3f5714] font-bold absolute -top-2 bg-[#95eb4b] rounded-full px-1">➔</span>
            </div>
            <span class="font-mono text-[5.5px] text-slate-600 mt-1">ETL Sync</span>
          </div>
          <!-- Right Node: Payroll -->
          <div class="flex flex-col items-center bg-white p-1 rounded-md border border-slate-200 shadow-2xs shrink-0 w-14 sm:w-16 text-center">
            <svg class="w-3.5 h-3.5 text-purple-600 mb-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <ellipse cx="12" cy="5" rx="9" ry="3"/>
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
            </svg>
            <span class="font-bold text-[7px] text-slate-800 truncate">Payroll</span>
            <span class="font-mono text-[6px] text-slate-600">Workday</span>
          </div>
        </div>

        <!-- Telemetry Strip -->
        <div class="flex items-center justify-between font-mono text-[7px] text-slate-600 border-t border-slate-100 pt-1">
          <span>48.2k SKUs Synced</span>
          <span class="text-emerald-700 font-bold">Delta: 0.0s</span>
        </div>
      </div>
    `,
  },
};

export function getSectorFeature(slugOrHref: string, fallbackIdx = 0): SectorFeatureConfig {
  const cleanSlug = slugOrHref ? slugOrHref.replace(/^(\/ar)?\/industries\//, '').replace(/\/$/, '') : '';
  const match = sectorFeatureMap[cleanSlug];
  if (match) {
    return match;
  }
  const keys = Object.keys(sectorFeatureMap);
  const fallbackKey = keys[fallbackIdx % keys.length] ?? 'telecom-contact-centers';
  const fallbackMatch = sectorFeatureMap[fallbackKey];
  if (fallbackMatch) {
    return fallbackMatch;
  }
  return sectorFeatureMap['telecom-contact-centers']!;
}
