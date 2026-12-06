export type ProductScope =
  | 'All Consumer'
  | 'RED'
  | 'Flex'
  | 'Mass'
  | 'VF Cash'
  | 'Fixed';

export type EngineMode =
  | 'offline'
  | 'm365_copilot'
  | 'copilot_studio';

export interface BarMetricItem {
  label: string;
  sublabel?: string;
  value: number;
  target?: number;
  unit: string;
  deltaText: string;
  severity: 'critical' | 'warning' | 'nominal' | 'neutral';
  volumeShare?: string;
  monthlyCalls?: number;
}

export interface ComparisonRow {
  metric: string;
  primaryLabel: string;
  primaryValue: string;
  secondaryLabel: string;
  secondaryValue: string;
  variance: string;
  status: 'critical' | 'warning' | 'nominal';
  primaryNumeric?: number;
  secondaryNumeric?: number;
}

export interface VoCQuote {
  arabicQuote: string;
  englishTranslation: string;
  segmentTag: string;
  journeyPath: string;
  tNPSScore: number;
  repeatCalls: string;
  recordedAt: string;
}

export interface SimulatorConfig {
  id: string;
  title: string;
  label: string;
  productTag: string;
  journeyTag: string;
  minPercent: number;
  maxPercent: number;
  defaultPercent: number;
  baseMonthlyLeakageCalls: number;
  fcrLiftFactorPer10Pct: number;
  tnpsLiftFactorPer10Pct: number;
  currentFcr: number;
  targetFcr: number;
  currentTnps: number;
}

export interface VisualAnswerCardData {
  id: string;
  queryTitle: string;
  productScope: ProductScope;
  timestamp: string;
  confidenceTag: string;
  thinkingStatus: string;
  aiNarrative: string;
  bottomLine: string;
  bottomLineHighlight: string;
  visualType: 'bars' | 'comparison' | 'simulator';
  visualHeader: string;
  visualSubheader: string;
  bars?: BarMetricItem[];
  comparisonRows?: ComparisonRow[];
  vocProof: VoCQuote;
  briefBullets: [string, string, string];
  sankeyTargetJourney: string;
  simulatorConfig?: SimulatorConfig;
  followUps: [string, string];
}

export interface BoardroomBriefData {
  productScope: ProductScope;
  periodLabel: string;
  thinkingStatus: string;
  aiNarrative: string;
  executiveHeadline: string;
  overallFcr: string;
  fcrTarget: string;
  overallTnps: string;
  repetitionRate: string;
  topWins: Array<{
    title: string;
    metricValue: string;
    vsTarget: string;
    detail: string;
  }>;
  topRedFlags: Array<{
    title: string;
    metricValue: string;
    vsTarget: string;
    detail: string;
  }>;
  biggestLeakageDriver: {
    channelPair: string;
    leakageRate: string;
    monthlyVolume: string;
    rootCause: string;
    arabicSnippet: string;
  };
  recommendedPriorityAction: {
    actionTitle: string;
    ownerSquad: string;
    expectedImpact: string;
    timeline: string;
    simulationPresetPercent: number;
  };
  briefBullets: [string, string, string];
  followUps: [string, string];
}

export const PRODUCT_SCOPES: ProductScope[] = [
  'All Consumer',
  'RED',
  'Flex',
  'Mass',
  'VF Cash',
  'Fixed',
];

export const SMART_PROMPT_CHIPS = [
  {
    id: 'fixed-fcr',
    label: 'Why is Fixed missing its FCR target?',
    scopeHint: 'Fixed' as ProductScope,
  },
  {
    id: 'red-vs-flex',
    label: 'Compare RED vs Flex tNPS & Repetition',
    scopeHint: 'RED' as ProductScope,
  },
  {
    id: 'ana-vf-leakage',
    label: 'Where is the biggest Ana Vodafone App leakage?',
    scopeHint: 'All Consumer' as ProductScope,
  },
  {
    id: 'simulate-red-billing',
    label: 'Simulate reducing RED Billing leakage',
    scopeHint: 'RED' as ProductScope,
  },
] as const;

export const DEFAULT_RED_BILLING_SIMULATOR: SimulatorConfig = {
  id: 'sim-red-billing',
  title: 'What-If Impact Simulator · RED Billing Containment',
  label: 'Reduce Ana Vodafone App / USSD leakage on RED · Billing by 10% – 40%',
  productTag: 'RED Consumer',
  journeyTag: 'Ana Vodafone App → 888 IVR → Billing Agent',
  minPercent: 10,
  maxPercent: 40,
  defaultPercent: 25,
  baseMonthlyLeakageCalls: 62000,
  fcrLiftFactorPer10Pct: 0.775,
  tnpsLiftFactorPer10Pct: 1.15,
  currentFcr: 64.2,
  targetFcr: 68.0,
  currentTnps: 53.0,
};

export const SCOPE_SIMULATOR_CONFIGS: Record<ProductScope, SimulatorConfig> = {
  'All Consumer': DEFAULT_RED_BILLING_SIMULATOR,
  RED: DEFAULT_RED_BILLING_SIMULATOR,
  Flex: {
    id: 'sim-flex-renewal',
    title: 'What-If Impact Simulator · Flex Bundle Renewal Containment',
    label: 'Reduce Ana Vodafone App / USSD leakage on Flex · Rollover & Renewal by 10% – 40%',
    productTag: 'Flex Hybrid',
    journeyTag: 'Ana Vodafone App / *225# → 888 Voice Queue',
    minPercent: 10,
    maxPercent: 40,
    defaultPercent: 25,
    baseMonthlyLeakageCalls: 29500,
    fcrLiftFactorPer10Pct: 0.65,
    tnpsLiftFactorPer10Pct: 0.95,
    currentFcr: 71.4,
    targetFcr: 72.0,
    currentTnps: 60.0,
  },
  Mass: {
    id: 'sim-mass-ussd',
    title: 'What-If Impact Simulator · Mass Prepaid USSD Deflection',
    label: 'Reduce USSD *858# Balance Deduction leakage to 888 Voice by 10% – 40%',
    productTag: 'Mass Prepaid',
    journeyTag: 'USSD *858# → 888 IVR → Mass Tier-1 Agent',
    minPercent: 10,
    maxPercent: 40,
    defaultPercent: 25,
    baseMonthlyLeakageCalls: 115000,
    fcrLiftFactorPer10Pct: 0.85,
    tnpsLiftFactorPer10Pct: 1.05,
    currentFcr: 65.8,
    targetFcr: 69.0,
    currentTnps: 49.0,
  },
  'VF Cash': {
    id: 'sim-vfcash-pin',
    title: 'What-If Impact Simulator · VF Cash Transfer & PIN Recovery',
    label: 'Reduce Ana Vodafone VF Cash Pending Transfer & PIN Lockout leakage by 10% – 40%',
    productTag: 'Vodafone Cash (*9#)',
    journeyTag: 'Ana Vodafone Wallet / *9# → 7001 VF Cash Hotline',
    minPercent: 10,
    maxPercent: 40,
    defaultPercent: 30,
    baseMonthlyLeakageCalls: 95000,
    fcrLiftFactorPer10Pct: 0.92,
    tnpsLiftFactorPer10Pct: 1.35,
    currentFcr: 63.5,
    targetFcr: 68.5,
    currentTnps: 51.0,
  },
  Fixed: {
    id: 'sim-fixed-adsl',
    title: 'What-If Impact Simulator · Fixed DSL Automated Line Reset',
    label: 'Reduce Ana Vodafone Fixed Diagnostics → 2828 Tech Support leakage by 10% – 40%',
    productTag: 'Fixed Home DSL / Fiber',
    journeyTag: 'Ana Vodafone DSL Check → 2828 Tech Desk → TE Line Escalation',
    minPercent: 10,
    maxPercent: 40,
    defaultPercent: 25,
    baseMonthlyLeakageCalls: 54200,
    fcrLiftFactorPer10Pct: 0.95,
    tnpsLiftFactorPer10Pct: 1.4,
    currentFcr: 62.0,
    targetFcr: 66.0,
    currentTnps: 44.0,
  },
};

export const VISUAL_ANSWERS: Record<string, VisualAnswerCardData> = {
  'fixed-fcr': {
    id: 'fixed-fcr',
    queryTitle: 'Why is Fixed missing its FCR target?',
    productScope: 'Fixed',
    timestamp: 'MIS Telemetry · Cycle W48 · 142,800 Traces',
    confidenceTag: 'Causal Attribution: 94.2%',
    thinkingStatus: 'Analyzing MIS targets & Fixed Home DSL journey traces...',
    aiNarrative:
      'Fixed Home DSL FCR is currently trailing at 62.0% against the 66.0% MIS target—a −4.0% gap across 142,800 monthly journeys. Nearly all of that deficit traces back to three repeat technical loops—Slow Performance (8.0%), Router CPE configuration (5.0%), and Quota throttling (5.0%)—where customers re-dial 2828 within 72 hours.',
    bottomLine:
      'Fixed FCR is trailing at 62.0% (−4.0% vs 66.0% MIS Target), driven by 3 concentrated technical sub-journeys accounting for 18.0% of total repeat contacts within 72 hours.',
    bottomLineHighlight: '62.0% FCR vs 66.0% Target (−4.0%)',
    visualType: 'bars',
    visualHeader: 'Fixed Home DSL — FCR Gap & Repeat Contact Drivers',
    visualSubheader: 'Actual vs MIS Target (66.0%) & Top 3 Repeat Technical Sub-Journeys',
    bars: [
      {
        label: 'Fixed Overall FCR vs MIS Target',
        sublabel: '2828 Voice + Ana Vodafone Fixed',
        value: 62.0,
        target: 66.0,
        unit: '%',
        deltaText: '−4.0% vs Target',
        severity: 'critical',
        volumeShare: '142,800 journeys',
        monthlyCalls: 142800,
      },
      {
        label: 'Slow Performance / Line Instability',
        sublabel: 'SNR Margin Drop & TE Sync Failure',
        value: 8.0,
        target: 3.5,
        unit: '%',
        deltaText: '8.0% Repeat Share (2.34x)',
        severity: 'critical',
        volumeShare: '38,400 calls/mo',
        monthlyCalls: 38400,
      },
      {
        label: 'Router Configuration & CPE Firmware',
        sublabel: 'HG630 / VDSL Reset Loop',
        value: 5.0,
        target: 2.0,
        unit: '%',
        deltaText: '5.0% Repeat Share (1.92x)',
        severity: 'warning',
        volumeShare: '24,100 calls/mo',
        monthlyCalls: 24100,
      },
      {
        label: 'Quota Exhaustion & Speed Throttling',
        sublabel: '256Kbps Reconciliation Delay',
        value: 5.0,
        target: 2.2,
        unit: '%',
        deltaText: '5.0% Repeat Share (1.85x)',
        severity: 'warning',
        volumeShare: '23,800 calls/mo',
        monthlyCalls: 23800,
      },
    ],
    vocProof: {
      arabicQuote:
        '«النت المنزلي بيفصل كل ساعة والسرعة مش محصلة ٢ ميجا.. كلمت ٢٨٢٨ تلات مرات في يومين وكل مرة يقولولي اعمل ريستارت للراوتر والمشكلة بترجع تاني!»',
      englishTranslation:
        '"Home internet disconnects every hour and speed barely reaches 2 Mbps. Called 2828 three times in two days—every time they tell me to restart the router and the drop returns."',
      segmentTag: 'Fixed VDSL 30M · Cairo East',
      journeyPath: 'Ana Vodafone DSL Troubleshooter → 2828 IVR → Repeat Call (x3)',
      tNPSScore: 2,
      repeatCalls: '3.0x in 48h',
      recordedAt: 'Ticket #FX-89241',
    },
    briefBullets: [
      '[Fixed FCR Gap] Fixed FCR stands at 62.0% vs 66.0% MIS Target (-4.0% variance across 142.8K monthly journeys).',
      '[Primary Drivers] 18.0% of repeat volume stems from Slow Performance (8.0%), Router CPE Issues (5.0%), and Quota Throttling (5.0%).',
      '[Action Required] Deploy automated port-reprofile API inside Ana Vodafone App before routing to 2828 Tier-1 agents.',
    ],
    sankeyTargetJourney: 'Tab 1 Sankey · Fixed Home DSL → Slow Performance (8.0% Repeat Cluster)',
    simulatorConfig: SCOPE_SIMULATOR_CONFIGS['Fixed'],
    followUps: [
      'Simulate fixing Fixed DSL Slow Performance leakage',
      'Where is the biggest Ana Vodafone App leakage?',
    ],
  },

  'red-vs-flex': {
    id: 'red-vs-flex',
    queryTitle: 'Compare RED vs Flex tNPS & Repetition',
    productScope: 'RED',
    timestamp: 'MIS Cross-Segment Benchmark · n=48,200 Surveys',
    confidenceTag: 'Rolling 30-Day Telemetry',
    thinkingStatus: 'Cross-referencing RED Postpaid vs Flex Hybrid tNPS & call repetition...',
    aiNarrative:
      'Flex Hybrid leads Consumer advocacy at +60 tNPS with a low 1.31x repetition multiplier, while high-ARPU RED Postpaid trails by −7 points at +53 tNPS with 1.88x repetition. The gap is driven almost entirely by RED billing opacity—41.6% of RED customers viewing their invoice in Ana Vodafone escalate to 888 within 15 minutes.',
    bottomLine:
      'Flex outperforms RED by +7 tNPS points (+60 vs +53), while RED experiences a 1.88x call repetition spike driven by multi-channel Billing & Roaming invoice disputes.',
    bottomLineHighlight: 'Flex +60 tNPS (1.31x) vs RED +53 tNPS (1.88x)',
    visualType: 'comparison',
    visualHeader: 'RED Postpaid vs Flex Hybrid — Telemetry Comparison',
    visualSubheader: 'Rolling 30-day MIS performance across tNPS, Repetition, FCR, and Containment',
    comparisonRows: [
      {
        metric: 'Transactional NPS (tNPS)',
        primaryLabel: 'RED Postpaid',
        primaryValue: '+53',
        secondaryLabel: 'Flex Hybrid',
        secondaryValue: '+60',
        variance: '−7 pts RED Deficit',
        status: 'critical',
        primaryNumeric: 53,
        secondaryNumeric: 60,
      },
      {
        metric: 'Contact Repetition Multiplier',
        primaryLabel: 'RED Postpaid',
        primaryValue: '1.88x',
        secondaryLabel: 'Flex Hybrid',
        secondaryValue: '1.31x',
        variance: '+0.57x Higher Repeat',
        status: 'critical',
        primaryNumeric: 1.88,
        secondaryNumeric: 1.31,
      },
      {
        metric: 'First Contact Resolution (FCR)',
        primaryLabel: 'RED Postpaid',
        primaryValue: '64.2%',
        secondaryLabel: 'Flex Hybrid',
        secondaryValue: '71.4%',
        variance: '−7.2% FCR Gap',
        status: 'warning',
        primaryNumeric: 64.2,
        secondaryNumeric: 71.4,
      },
      {
        metric: 'Ana Vodafone Digital Containment',
        primaryLabel: 'RED Billing',
        primaryValue: '58.4%',
        secondaryLabel: 'Flex Manage',
        secondaryValue: '81.6%',
        variance: '−23.2% Leakage Gap',
        status: 'critical',
        primaryNumeric: 58.4,
        secondaryNumeric: 81.6,
      },
      {
        metric: 'Avg Time to Resolution (TTR)',
        primaryLabel: 'RED Postpaid',
        primaryValue: '18.4 hrs',
        secondaryLabel: 'Flex Hybrid',
        secondaryValue: '3.2 hrs',
        variance: '+15.2 hrs Lag',
        status: 'warning',
        primaryNumeric: 18.4,
        secondaryNumeric: 3.2,
      },
    ],
    vocProof: {
      arabicQuote:
        '«أنا عميل RED بقالى ٦ سنين، الفاتورة الشهر ده نزلت زيادة ٤٥٠ جنيه بدون تفاصيل واضحة في الأبلكيشن، وكلمت خدمة العملاء مرتين ومحدش وضحلي فرق الضريبة والتجوال.»',
      englishTranslation:
        '"I have been a RED customer for 6 years. This month’s bill jumped by 450 EGP without clear itemization in the app, and I called 888 twice without a clear breakdown of tax and roaming."',
      segmentTag: 'RED Prime 1000 · Tenure > 5 Yrs',
      journeyPath: 'Ana Vodafone Bill Breakdown → 888 VIP Queue → Repeat Call',
      tNPSScore: 3,
      repeatCalls: '1.88x Segment Avg',
      recordedAt: 'Ticket #RD-44109',
    },
    briefBullets: [
      '[Segment Divergence] Flex achieves +60 tNPS with 1.31x repetition, whereas high-ARPU RED trails at +53 tNPS with 1.88x repetition.',
      '[Root Cause] 41.6% of RED users viewing invoices in Ana Vodafone leak to 888 voice within 15 minutes due to opaque roaming/tax line items.',
      '[Priority Fix] Launch interactive line-item bill explainer & instant dispute credit threshold in Ana Vodafone for RED tiers.',
    ],
    sankeyTargetJourney: 'Tab 1 Sankey · RED Postpaid → Ana Vodafone Bill View → 888 Leakage (1.88x)',
    simulatorConfig: DEFAULT_RED_BILLING_SIMULATOR,
    followUps: [
      'Simulate reducing RED Billing leakage',
      'Where is the biggest Ana Vodafone App leakage?',
    ],
  },

  'ana-vf-leakage': {
    id: 'ana-vf-leakage',
    queryTitle: 'Where is the biggest Ana Vodafone App leakage?',
    productScope: 'All Consumer',
    timestamp: 'Sankey Telemetry · 1.48M Digital-to-Voice Transitions',
    confidenceTag: '15-Min Attribution Window',
    thinkingStatus: 'Tracing 1.48M Ana Vodafone App sessions & 15-min voice escalations...',
    aiNarrative:
      'RED Postpaid Billing & Unbilled Usage is Vodafone Egypt’s largest digital leakage hotspot, with 41.6% of app sessions escalating to 888 voice within 15 minutes (62,000 calls/month). Fixed Home DSL Troubleshooter ranks second at 36.4% (54,200 calls/month), followed by Vodafone Cash Pending Transfers at 28.9%.',
    bottomLine:
      'RED Postpaid Billing & Unbilled Usage is the #1 digital leakage point (41.6% drop-to-voice rate), generating 62,000 avoidable 888 agent calls/month within 15 minutes of an app session.',
    bottomLineHighlight: '41.6% Leakage on RED Billing (62K calls/mo)',
    visualType: 'bars',
    visualHeader: 'Top 4 Ana Vodafone App → Voice Escalation Hotspots',
    visualSubheader: '% of Digital Sessions Leaking to 888 / 2828 / 7001 Within 15 Minutes',
    bars: [
      {
        label: '1. RED Postpaid · Billing & Unbilled Tax',
        sublabel: 'Invoice Screen → 888 RED Queue',
        value: 41.6,
        target: 18.0,
        unit: '%',
        deltaText: '62,000 calls/mo · 1.88x Repeat',
        severity: 'critical',
        volumeShare: '#1 Leakage Driver',
        monthlyCalls: 62000,
      },
      {
        label: '2. Fixed Home DSL · Outage & Speed Check',
        sublabel: 'Line Diagnostics → 2828 Tech Desk',
        value: 36.4,
        target: 15.0,
        unit: '%',
        deltaText: '54,200 calls/mo · 2.15x Repeat',
        severity: 'critical',
        volumeShare: '#2 Leakage Driver',
        monthlyCalls: 54200,
      },
      {
        label: '3. Vodafone Cash · Pending Transfer & PIN',
        sublabel: 'Wallet / *9# Error → 7001 Hotline',
        value: 28.9,
        target: 12.0,
        unit: '%',
        deltaText: '43,800 calls/mo · 1.64x Repeat',
        severity: 'warning',
        volumeShare: '#3 Leakage Driver',
        monthlyCalls: 43800,
      },
      {
        label: '4. Flex Hybrid · Rollover & Family Quota',
        sublabel: 'Flex Manage → 888 General Queue',
        value: 18.4,
        target: 14.0,
        unit: '%',
        deltaText: '29,500 calls/mo · 1.31x Repeat',
        severity: 'nominal',
        volumeShare: 'Near Target',
        monthlyCalls: 29500,
      },
    ],
    vocProof: {
      arabicQuote:
        '«فتحت أبلكيشن أنا فودافون عشان أعرف ليه الفاتورة زادت، لقيت الرقم الإجمالي بس من غير تفصيل المكالمات أو باقة التجوال، اضطريت أقفل الأبلكيشن وأتصل بـ ٨٨٨.»',
      englishTranslation:
        '"Opened Ana Vodafone App to see why my bill increased, found only the total amount without itemized calls or roaming details—had to close the app and dial 888."',
      segmentTag: 'Ana Vodafone iOS · RED Traveler',
      journeyPath: 'Ana Vodafone Invoice → Drop (42s) → 888 Voice Call',
      tNPSScore: 4,
      repeatCalls: '1.88x Repeat Rate',
      recordedAt: 'Session #AV-992104',
    },
    briefBullets: [
      '[#1 Leakage Hotspot] RED Billing & Unbilled Usage leaks 41.6% of app sessions directly to 888 voice (62,000 calls/mo).',
      '[#2 & #3 Hotspots] Fixed DSL Troubleshooter leaks 36.4% (54.2K calls/mo) and VF Cash Pending Transfers leak 28.9% (43.8K calls/mo).',
      '[Containment Opportunity] Reducing RED Billing leakage by 25% saves 15,500 monthly calls and lifts segment FCR by +1.9%.',
    ],
    sankeyTargetJourney: 'Tab 1 Sankey · Ana Vodafone App → 888 Voice Escalation Funnel',
    simulatorConfig: DEFAULT_RED_BILLING_SIMULATOR,
    followUps: [
      'Simulate reducing RED Billing leakage',
      'Compare RED vs Flex tNPS & Repetition',
    ],
  },

  'simulate-red-billing': {
    id: 'simulate-red-billing',
    queryTitle: 'Simulate reducing RED Billing leakage',
    productScope: 'RED',
    timestamp: 'Elasticity Model · 62,000 Monthly Leaked RED Calls',
    confidenceTag: 'R² = 0.91 Historical Fit',
    thinkingStatus: 'Calibrating RED Billing leakage elasticity & FCR/tNPS impact curves...',
    aiNarrative:
      'I have loaded the live elasticity simulator calibrated on RED Billing’s 62,000 monthly leaked calls from Ana Vodafone App and USSD. Adjust the containment slider between 10% and 40% below to model monthly 888 voice call savings (−6,200 to −24,800 calls/mo), FCR recovery, and projected tNPS lift in real time.',
    bottomLine:
      'Cutting Ana Vodafone / USSD leakage on RED Billing by 10%–40% unlocks 6,200 to 24,800 monthly saved voice calls, lifting RED FCR by +0.8% to +3.1% and tNPS by +1.2 to +4.6 pts.',
    bottomLineHighlight: '−6,200 to −24,800 Calls/Mo · Up to +3.1% FCR',
    visualType: 'simulator',
    visualHeader: 'Interactive RED · Billing Containment Impact Model',
    visualSubheader: 'Live sensitivity modeling on 62,000 monthly escalated RED Billing journeys',
    bars: [
      {
        label: 'Unbilled Roaming & Add-On Tax Variance',
        sublabel: 'Ana Vodafone Invoice Drawer → 888 Voice',
        value: 46.0,
        target: 20.0,
        unit: '%',
        deltaText: '28,520 calls/mo',
        severity: 'critical',
        monthlyCalls: 28520,
      },
      {
        label: 'Pro-Rata Mid-Cycle Tariff Upgrade Math',
        sublabel: 'RED Classic to RED Prime Proration',
        value: 31.0,
        target: 12.0,
        unit: '%',
        deltaText: '19,220 calls/mo',
        severity: 'warning',
        monthlyCalls: 19220,
      },
      {
        label: 'Direct Carrier Billing (DCB) Subscriptions',
        sublabel: 'App Store / Streaming Charges on Bill',
        value: 23.0,
        target: 10.0,
        unit: '%',
        deltaText: '14,260 calls/mo',
        severity: 'warning',
        monthlyCalls: 14260,
      },
    ],
    vocProof: {
      arabicQuote:
        '«لو كان الأبلكيشن بيوضح حسبة الضريبة واشتراكات شاهد وسبوتيفاي بالتفصيل مكنتش هحتاج أفضل مستني على الانتظار في ٨٨٨ ربع ساعة كل شهر.»',
      englishTranslation:
        '"If the app showed the tax calculation and Shahid/Spotify subscriptions clearly, I wouldn’t need to wait on hold with 888 for 15 minutes every single month."',
      segmentTag: 'RED Family 1500 · Alexandria',
      journeyPath: 'Ana Vodafone Billing Tab → USSD *888*1# → 888 Queue',
      tNPSScore: 5,
      repeatCalls: '1.88x Repeat Rate',
      recordedAt: 'Ticket #RD-77320',
    },
    briefBullets: [
      '[Baseline Pool] 62,000 monthly RED Billing calls originate from failed Ana Vodafone App / USSD self-service sessions.',
      '[Sensitivity Range] A 10% to 40% containment improvement saves 6,200 to 24,800 calls/mo, adding +0.8% to +3.1% FCR and +1.2 to +4.6 pts tNPS.',
      '[Execution Lever] Ship interactive bill delta comparison + 1-tap third-party subscription cancel in Ana Vodafone Q1 sprint.',
    ],
    sankeyTargetJourney: 'Tab 1 Sankey · RED Billing → Modeled Containment Node',
    simulatorConfig: DEFAULT_RED_BILLING_SIMULATOR,
    followUps: [
      'Compare RED vs Flex tNPS & Repetition',
      'Why is Fixed missing its FCR target?',
    ],
  },
};

export const BOARDROOM_BRIEFS: Record<ProductScope, BoardroomBriefData> = {
  'All Consumer': {
    productScope: 'All Consumer',
    periodLabel: 'MIS Cycle W48 · All Consumer Rollup',
    thinkingStatus: 'Synthesizing All Consumer ExCo wins, red flags, and priority actions...',
    aiNarrative:
      'Here is your morning Boardroom Brief across all Vodafone Egypt Consumer lines for Cycle W48. Flex Hybrid leads advocacy at +60 tNPS, while Fixed Home DSL FCR (62.0% vs 66.0% target) and RED Billing App leakage (62,000 calls/mo) require immediate executive focus.',
    executiveHeadline:
      'Flex holds +60 tNPS leadership while Fixed FCR (62.0% vs 66.0% target) and RED Billing App leakage (41.6%) are our top two boardroom interventions.',
    overallFcr: '66.4%',
    fcrTarget: '68.5%',
    overallTnps: '+54',
    repetitionRate: '1.58x',
    topWins: [
      {
        title: 'Flex Hybrid tNPS & Containment Leadership',
        metricValue: '+60 tNPS',
        vsTarget: '+4 pts vs Target',
        detail: '81.6% digital self-service containment in Ana Vodafone with lowest repetition (1.31x).',
      },
      {
        title: 'Mass Prepaid Automated Bundle Renewal FCR',
        metricValue: '74.2% FCR',
        vsTarget: '+3.2% vs Target',
        detail: 'USSD *225# and TOBi flex-coin redemption deflected 140K monthly routine inquiries.',
      },
    ],
    topRedFlags: [
      {
        title: 'Fixed Home DSL FCR Deficit',
        metricValue: '62.0% FCR',
        vsTarget: '−4.0% vs 66.0% Target',
        detail: '18.0% repeat cluster from Slow Performance (8.0%), Router CPE (5.0%), and Quota (5.0%).',
      },
      {
        title: 'RED Postpaid Repetition & tNPS Drag',
        metricValue: '1.88x Repeat',
        vsTarget: '+53 tNPS (−5 pts)',
        detail: 'High-value RED users call 1.88x per billing issue due to invoice opacity & back-office lag.',
      },
    ],
    biggestLeakageDriver: {
      channelPair: 'Ana Vodafone App → 888 RED Billing',
      leakageRate: '41.6% in 15 mins',
      monthlyVolume: '62,000 Calls / Mo',
      rootCause: 'Missing pro-rata tax, roaming add-on, and third-party DCB breakdown on digital invoice PDF.',
      arabicSnippet: '«الفاتورة نزلت زيادة بدون تفاصيل واضحة في الأبلكيشن، اضطريت أتصل بـ ٨٨٨ مرتين»',
    },
    recommendedPriorityAction: {
      actionTitle: 'Deploy In-App Bill Delta Explainer + Fixed Auto-Reset API in Ana Vodafone',
      ownerSquad: 'Digital Channels & Fixed Tribe',
      expectedImpact: '−24,800 RED calls/mo (+3.1% FCR) & +2.8% Fixed FCR recovery',
      timeline: '4-Week Rollout',
      simulationPresetPercent: 30,
    },
    briefBullets: [
      '[Wins] Flex leads Consumer at +60 tNPS (+4 vs target, 1.31x repeat) with 81.6% Ana Vodafone containment.',
      '[Red Flags] Fixed FCR trails at 62.0% (-4.0% vs 66.0% target); RED trails at +53 tNPS with 1.88x repetition.',
      '[Board Action] Cut RED Billing App leakage (62K calls/mo) by 30% via interactive bill itemization.',
    ],
    followUps: [
      'Simulate reducing RED Billing leakage',
      'Why is Fixed missing its FCR target?',
    ],
  },
  RED: {
    productScope: 'RED',
    periodLabel: 'MIS Cycle W48 · RED Postpaid High-Value',
    thinkingStatus: 'Compiling RED Postpaid Executive Brief & VIP Billing telemetry...',
    aiNarrative:
      'Your RED Postpaid Boardroom Brief highlights strong digital adoption on travel roaming (+68 tNPS), offset by a 1.88x repetition spike on Billing disputes. Containing the 62,000 monthly leaked Billing calls from Ana Vodafone is the highest-ROI lever to close the 7-point tNPS gap to Flex.',
    executiveHeadline:
      'RED tNPS stands at +53 with 1.88x call repetition; containing Ana Vodafone Billing leakage (62,000 calls/mo) is the fastest path to VIP recovery.',
    overallFcr: '64.2%',
    fcrTarget: '68.0%',
    overallTnps: '+53',
    repetitionRate: '1.88x',
    topWins: [
      {
        title: 'RED VIP Roaming Activation in Ana Vodafone',
        metricValue: '86.4% Contained',
        vsTarget: '+5.4% vs Target',
        detail: '1-tap travel passport activation achieved +68 journey tNPS among outbound roamers.',
      },
      {
        title: 'RED Family Quota Sharing Satisfaction',
        metricValue: '+64 tNPS',
        vsTarget: '+3 pts vs Target',
        detail: 'Zero-touch family quota allocation cut 888 family inquiries by 22% YoY.',
      },
    ],
    topRedFlags: [
      {
        title: 'RED Contact Repetition Multiplier vs Flex',
        metricValue: '1.88x Repeat',
        vsTarget: '+0.57x vs Flex (1.31x)',
        detail: 'Billing reconciliation tickets require nearly two voice contacts on average before closure.',
      },
      {
        title: 'Post-Bill Cutoff tNPS Contraction',
        metricValue: '+53 tNPS',
        vsTarget: '−7 pts vs Flex (+60)',
        detail: 'Sentiment drops to +38 tNPS during bill issuance cutoffs (Days 1–5 and 15–18).',
      },
    ],
    biggestLeakageDriver: {
      channelPair: 'Ana Vodafone Billing Tab → 888 VIP Voice',
      leakageRate: '41.6% Leakage',
      monthlyVolume: '62,000 Calls / Mo',
      rootCause: 'Users cannot inspect month-over-month invoice deltas (roaming tax + DCB subscriptions) in-app.',
      arabicSnippet: '«أنا عميل RED.. الفاتورة زادت ٤٥٠ جنيه بدون تفصيل في الأبلكيشن وكلمت ٨٨٨ مرتين»',
    },
    recommendedPriorityAction: {
      actionTitle: 'Ship Month-over-Month Invoice Diff & Instant DCB Self-Refund for RED',
      ownerSquad: 'RED Segment Tribe & FinTech Squad',
      expectedImpact: 'At 35% reduction: −21,700 calls/mo, +2.7% FCR lift, +4.0 pts tNPS',
      timeline: 'Sprint 49 Release',
      simulationPresetPercent: 35,
    },
    briefBullets: [
      '[RED Snapshot] RED registers +53 tNPS (-7 pts vs Flex +60) with 64.2% FCR and 1.88x call repetition.',
      '[Core Bottleneck] 41.6% of RED Billing digital sessions leak to 888 within 15 minutes (62,000 calls/mo).',
      '[Target Impact] Reducing RED Billing leakage by 35% eliminates 21,700 monthly calls and boosts tNPS by +4.0 pts.',
    ],
    followUps: [
      'Simulate reducing RED Billing leakage',
      'Compare RED vs Flex tNPS & Repetition',
    ],
  },
  Flex: {
    productScope: 'Flex',
    periodLabel: 'MIS Cycle W48 · Flex Hybrid Portfolio',
    thinkingStatus: 'Compiling Flex Hybrid Executive Brief & Rollover containment data...',
    aiNarrative:
      'Flex Hybrid remains Vodafone Egypt’s strongest consumer segment at +60 tNPS and 71.4% FCR (1.31x repetition). Closing the final 0.6% gap to the 72.0% FCR target centers on adding a 24-hour rollover grace option inside Ana Vodafone.',
    executiveHeadline:
      'Flex leads Consumer CX at +60 tNPS and 71.4% FCR (1.31x repetition), with residual leakage isolated to Flex Rollover expiry disputes.',
    overallFcr: '71.4%',
    fcrTarget: '72.0%',
    overallTnps: '+60',
    repetitionRate: '1.31x',
    topWins: [
      {
        title: 'Benchmark Consumer tNPS Performance',
        metricValue: '+60 tNPS',
        vsTarget: '+7 pts ahead of RED',
        detail: 'Highest transactional advocacy across consumer tariffs, driven by instant digital bundle control.',
      },
      {
        title: 'Lowest Multichannel Contact Repetition',
        metricValue: '1.31x Repeat',
        vsTarget: 'Best vs 1.58x Avg',
        detail: '81.6% of Flex bundle inquiries resolve on first digital touch inside Ana Vodafone.',
      },
    ],
    topRedFlags: [
      {
        title: 'Flex Rollover & Grace Expiry Friction',
        metricValue: '18.4% Leakage',
        vsTarget: '+4.4% vs 14.0% Target',
        detail: '29,500 monthly calls triggered when users lose rolled-over Flexes after delayed top-up.',
      },
      {
        title: 'USSD *225# Peak Evening Timeouts',
        metricValue: '4.2% Drop Rate',
        vsTarget: '+1.7% vs 2.5% SLA',
        detail: 'Causes fallback dialing to 888 voice queue between 20:00 and 23:00 Cairo time.',
      },
    ],
    biggestLeakageDriver: {
      channelPair: 'Ana Vodafone Flex Repurchase → 888 Queue',
      leakageRate: '18.4% Escalation',
      monthlyVolume: '29,500 Calls / Mo',
      rootCause: 'Lack of proactive 24-hour push warning with 1-click "Freeze Rollover Flexes" grace option.',
      arabicSnippet: '«الفليكسات المرحلة راحت عليا عشان اتأخرت ساعتين في الشحن ومحدش بعتلي تنبيه واضح»',
    },
    recommendedPriorityAction: {
      actionTitle: 'Enable 24-Hour Grace Window & 1-Tap Rollover Recovery in Ana Vodafone',
      ownerSquad: 'Flex Commercial & Digital Squad',
      expectedImpact: '−10,300 monthly 888 calls and +1.6% FCR lift',
      timeline: '2-Week Config Deploy',
      simulationPresetPercent: 25,
    },
    briefBullets: [
      '[Flex Leadership] Flex outperforms at +60 tNPS and 1.31x repetition (+7 pts tNPS vs RED).',
      '[Residual Risk] 29,500 calls/mo leak from Ana Vodafone due to Flex Rollover expiry disputes (18.4%).',
      '[Next Move] Introduce 1-tap Flex Rollover grace recovery to push FCR past the 72.0% MIS target.',
    ],
    followUps: [
      'Compare RED vs Flex tNPS & Repetition',
      'Where is the biggest Ana Vodafone App leakage?',
    ],
  },
  Mass: {
    productScope: 'Mass',
    periodLabel: 'MIS Cycle W48 · Mass Prepaid & Micro-Bundles',
    thinkingStatus: 'Compiling Mass Prepaid Executive Brief & USSD *858# balance flows...',
    aiNarrative:
      'Mass Prepaid FCR sits at 65.8% (−3.2% below target), primarily pressured by 115,000 monthly voice calls questioning post-recharge Salefny and VAS deductions. Automating itemized Arabic SMS recharge receipts is the clearest containment win.',
    executiveHeadline:
      'Mass Prepaid FCR sits at 65.8% (−3.2% vs target), pressured by USSD *858# balance deduction confusion and Salefny reconciliation calls.',
    overallFcr: '65.8%',
    fcrTarget: '69.0%',
    overallTnps: '+49',
    repetitionRate: '1.62x',
    topWins: [
      {
        title: 'IVR 888 Smart Voice Balance Ledger',
        metricValue: '68.5% Deflected',
        vsTarget: '+4.5% vs Target',
        detail: 'Automated Arabic voice ledger announces last 3 deductions before offering agent transfer.',
      },
      {
        title: 'Ana Vodafone Deal-of-the-Day (*365#)',
        metricValue: '+57 tNPS',
        vsTarget: '+5 pts vs Target',
        detail: 'High satisfaction on instant personalized data offers with zero billing ambiguity.',
      },
    ],
    topRedFlags: [
      {
        title: 'Salefny & VAS Auto-Deduction Calls',
        metricValue: '65.8% FCR',
        vsTarget: '−3.2% vs 69.0% Target',
        detail: 'Customers call repeatedly when top-ups auto-deduct prior Salefny + entertainment services.',
      },
      {
        title: 'USSD Menu Truncation on Feature Phones',
        metricValue: '1.62x Repeat',
        vsTarget: '+0.22x vs Target',
        detail: 'Multi-page USSD sessions time out before showing itemized deduction history.',
      },
    ],
    biggestLeakageDriver: {
      channelPair: 'USSD *858# → 888 Prepaid Queue',
      leakageRate: '31.2% Escalation',
      monthlyVolume: '115,000 Calls / Mo',
      rootCause: 'Simultaneous deduction of Salefny fee + VAS content service upon recharge without SMS receipt.',
      arabicSnippet: '«كل ما أشحن كارت بـ ٥٠ جنيه يتخصم نصه فوري ومبقاش عارف الخصم ده سلفني ولا خدمات إخبارية!»',
    },
    recommendedPriorityAction: {
      actionTitle: 'Send Instant Post-Recharge SMS Receipt + 1-Click *010# VAS Cancel',
      ownerSquad: 'Prepaid Base Management & CVM',
      expectedImpact: '−34,500 monthly 888 calls (+2.5% FCR lift and +3.1 pts tNPS)',
      timeline: '3-Week Gateway Update',
      simulationPresetPercent: 30,
    },
    briefBullets: [
      '[Mass Status] Mass Prepaid FCR is 65.8% vs 69.0% target, with +49 tNPS and 1.62x repetition.',
      '[Top Leakage] 115,000 calls/mo stem from post-recharge balance deductions (Salefny + VAS bundles).',
      '[Fix] Auto-trigger itemized Arabic SMS receipt with 1-click *010# VAS cancellation immediately on recharge.',
    ],
    followUps: [
      'Where is the biggest Ana Vodafone App leakage?',
      'Simulate reducing RED Billing leakage',
    ],
  },
  'VF Cash': {
    productScope: 'VF Cash',
    periodLabel: 'MIS Cycle W48 · Vodafone Cash (*9# & App)',
    thinkingStatus: 'Compiling Vodafone Cash Executive Brief & 7001 hotline telemetry...',
    aiNarrative:
      'Vodafone Cash digital utility payments lead at +66 tNPS, but overall FCR trails at 63.5% (−5.0% vs target) due to pending P2P/InstaPay switch transfers driving 95,000 monthly calls to 7001. Adding a live switch reversal countdown in Ana Vodafone Wallet addresses the core anxiety.',
    executiveHeadline:
      'Vodafone Cash FCR trails at 63.5% (−5.0% vs 68.5% target) due to pending P2P transfer anxiety and PIN lockout calls to 7001.',
    overallFcr: '63.5%',
    fcrTarget: '68.5%',
    overallTnps: '+51',
    repetitionRate: '1.79x',
    topWins: [
      {
        title: 'Ana Vodafone Utility & Tuition Payments',
        metricValue: '+66 tNPS',
        vsTarget: '+6 pts vs Target',
        detail: '94.8% first-attempt completion rate with instant PDF receipt generation.',
      },
      {
        title: 'Virtual Card (*9*100#) Instant Issuance',
        metricValue: '89.2% Contained',
        vsTarget: '+4.2% vs Target',
        detail: 'Self-service virtual card generation operates with minimal 7001 assistance.',
      },
    ],
    topRedFlags: [
      {
        title: 'Pending P2P Transfer Repeat Calls (7001)',
        metricValue: '63.5% FCR',
        vsTarget: '−5.0% vs 68.5% Target',
        detail: 'Customers call 7001 up to 2.4x while waiting for switch settlement confirmation.',
      },
      {
        title: 'Wallet PIN Lockout & KYC Friction',
        metricValue: '1.79x Repeat',
        vsTarget: '+0.39x vs Target',
        detail: 'Failed IVR/App KYC verification forces store visits or repeated 7001 escalations.',
      },
    ],
    biggestLeakageDriver: {
      channelPair: 'Ana Vodafone Wallet / *9# → 7001 Hotline',
      leakageRate: '28.9% Escalation',
      monthlyVolume: '95,000 Calls / Mo',
      rootCause: 'Generic "Under Processing" banner in Ana Vodafone without live switch countdown timer.',
      arabicSnippet: '«حولت ٣٠٠٠ جنيه بـ فودافون كاش والفلوس اتخصمت من محفظتي وموصلتش للطرف التاني وكلمت ٧٠٠١ مرتين»',
    },
    recommendedPriorityAction: {
      actionTitle: 'Add Live Switch Reversal Tracker & 15-Min Auto-Refund Badge in Wallet',
      ownerSquad: 'VF Cash FinTech & Core Switch Squad',
      expectedImpact: '−28,500 monthly 7001 calls, +2.8% FCR lift, +4.1 pts tNPS',
      timeline: 'Sprint 50 Release',
      simulationPresetPercent: 30,
    },
    briefBullets: [
      '[VF Cash Health] VF Cash FCR is at 63.5% vs 68.5% MIS Target (-5.0% gap), with +51 tNPS and 1.79x repeat rate.',
      '[Primary Driver] 95,000 calls/mo leak to 7001 from pending P2P/switch transfers and PIN lockouts.',
      '[Priority Action] Surface live switch reversal countdown in Ana Vodafone Wallet to cut 7001 calls by 30%.',
    ],
    followUps: [
      'Where is the biggest Ana Vodafone App leakage?',
      'Why is Fixed missing its FCR target?',
    ],
  },
  Fixed: {
    productScope: 'Fixed',
    periodLabel: 'MIS Cycle W48 · Fixed Home DSL & Fiber',
    thinkingStatus: 'Compiling Fixed Home DSL Executive Brief & 2828 tech diagnostics...',
    aiNarrative:
      'Fixed Home DSL is our largest FCR gap at 62.0% vs 66.0% target (−4.0%), with 2.12x call repetition concentrated in Slow Performance (8.0%), Router CPE (5.0%), and Quota (5.0%). Embedding automated TE line port resets in Ana Vodafone unlocks +2.9% FCR recovery.',
    executiveHeadline:
      'Fixed FCR is 62.0% vs 66.0% MIS Target (−4.0% gap); resolving Slow Performance (8.0%), Router (5.0%), and Quota (5.0%) loops is priority #1.',
    overallFcr: '62.0%',
    fcrTarget: '66.0%',
    overallTnps: '+44',
    repetitionRate: '2.12x',
    topWins: [
      {
        title: 'Ana Vodafone DSL Quota Add-On Speed',
        metricValue: '88.1% Self-Served',
        vsTarget: '+3.1% vs Target',
        detail: 'Instant 20GB/50GB extra quota top-ups process in <8 seconds on healthy lines.',
      },
      {
        title: 'FTTH Compound Onboarding Advocacy',
        metricValue: '+62 tNPS',
        vsTarget: '+5 pts vs Target',
        detail: 'New Cairo & Sheikh Zayed FTTH installations achieve 79.5% FCR.',
      },
    ],
    topRedFlags: [
      {
        title: 'Fixed FCR Deficit vs MIS Target',
        metricValue: '62.0% FCR',
        vsTarget: '−4.0% vs 66.0% Target',
        detail: 'Driven by Slow Performance (8.0%), Router CPE (5.0%), and Quota Throttling (5.0%).',
      },
      {
        title: '48-Hour Tech Ticket Repeat Calling (2828)',
        metricValue: '2.12x Repeat',
        vsTarget: '+0.62x vs Target',
        detail: 'Subscribers re-call 2828 for status updates during TE physical cabinet dispatches.',
      },
    ],
    biggestLeakageDriver: {
      channelPair: 'Ana Vodafone DSL Check → 2828 Tech Support',
      leakageRate: '36.4% in 15 mins',
      monthlyVolume: '54,200 Calls / Mo',
      rootCause: 'In-app check detects attenuation but instructs user to "Call 2828" instead of auto-resetting port.',
      arabicSnippet: '«النت المنزلي بيفصل كل ساعة.. كلمت ٢٨٢٨ تلات مرات وكل مرة يقولولي اعمل ريستارت للراوتر»',
    },
    recommendedPriorityAction: {
      actionTitle: 'Embed Automated TE Line Port Reset & Live Dispatch Tracker in Ana Vodafone',
      ownerSquad: 'Fixed Broadband & Network Assurance',
      expectedImpact: '−23,400 monthly 2828 calls, +2.9% FCR recovery, +4.2 pts tNPS',
      timeline: '4-Week API Integration',
      simulationPresetPercent: 30,
    },
    briefBullets: [
      '[Fixed FCR Alert] Fixed FCR is at 62.0% vs 66.0% MIS Target (-4.0% gap), with 2.12x repetition and +44 tNPS.',
      '[18% Repeat Cluster] Slow Performance (8.0%), Router CPE (5.0%), and Quota throttling (5.0%) drive the FCR miss.',
      '[Action Plan] Enable 1-click automated DLM port re-profiling & TE ticket tracker in Ana Vodafone.',
    ],
    followUps: [
      'Why is Fixed missing its FCR target?',
      'Simulate fixing Fixed DSL Slow Performance leakage',
    ],
  },
};

export function resolveQueryToVisualCard(
  rawQuery: string,
  activeScope: ProductScope
): VisualAnswerCardData {
  const q = rawQuery.trim().toLowerCase();

  // Fixed DSL simulation follow-up
  if (
    (q.includes('simulate') || q.includes('محاكاة')) &&
    (q.includes('fixed') || q.includes('dsl') || q.includes('slow') || q.includes('2828'))
  ) {
    const fixedSim = SCOPE_SIMULATOR_CONFIGS['Fixed'];
    return {
      ...VISUAL_ANSWERS['simulate-red-billing'],
      id: `sim-fixed-${Date.now()}`,
      queryTitle: rawQuery,
      productScope: 'Fixed',
      timestamp: 'Elasticity Model · 54,200 Monthly Leaked Fixed DSL Calls',
      thinkingStatus: 'Running Fixed Home DSL automated port-reset containment model...',
      aiNarrative:
        'I have configured the What-If Impact Simulator for Fixed Home DSL diagnostics (54,200 monthly calls leaking from Ana Vodafone to 2828). Move the slider between 10% and 40% to quantify monthly 2828 call reduction and how quickly Fixed FCR recovers toward the 66.0% MIS target.',
      bottomLine:
        'Containing 10%–40% of Fixed DSL diagnostic leakage saves 5,420 to 21,680 monthly 2828 calls and lifts Fixed FCR by up to +3.8% toward the 66.0% target.',
      bottomLineHighlight: 'Up to −21,680 2828 Calls/Mo · +3.8% Fixed FCR',
      visualType: 'simulator',
      visualHeader: 'Interactive Fixed Home DSL Containment Model',
      visualSubheader: 'Live sensitivity modeling on 54,200 escalated 2828 technical calls',
      vocProof: VISUAL_ANSWERS['fixed-fcr'].vocProof,
      simulatorConfig: fixedSim,
      sankeyTargetJourney: 'Tab 1 Sankey · Fixed DSL Diagnostics → 2828 Tech Containment Node',
      followUps: [
        'Compare RED vs Flex tNPS & Repetition',
        'Simulate reducing RED Billing leakage',
      ],
    };
  }

  // RED Billing Simulation
  if (
    q.includes('simulate') ||
    q.includes('billing') ||
    q.includes('what-if') ||
    q.includes('slider') ||
    q.includes('save') ||
    q.includes('فاتورة') ||
    q.includes('فواتير') ||
    q.includes('محاكاة')
  ) {
    return {
      ...VISUAL_ANSWERS['simulate-red-billing'],
      id: `sim-red-${Date.now()}`,
      queryTitle: rawQuery,
    };
  }

  // Fixed FCR
  if (
    q.includes('fixed') ||
    q.includes('fcr') ||
    q.includes('router') ||
    q.includes('dsl') ||
    q.includes('2828') ||
    q.includes('slow') ||
    q.includes('ارضي') ||
    q.includes('أرضي') ||
    q.includes('راوتر') ||
    q.includes('النت')
  ) {
    return {
      ...VISUAL_ANSWERS['fixed-fcr'],
      id: `fixed-${Date.now()}`,
      queryTitle: rawQuery,
    };
  }

  // RED vs Flex comparison
  if (
    q.includes('flex') ||
    q.includes('compare') ||
    q.includes('tnps') ||
    q.includes('nps') ||
    q.includes('repetition') ||
    q.includes('repeat') ||
    q.includes('فليكس') ||
    q.includes('مقارنة') ||
    q.includes('تكرار')
  ) {
    return {
      ...VISUAL_ANSWERS['red-vs-flex'],
      id: `compare-${Date.now()}`,
      queryTitle: rawQuery,
    };
  }

  // Ana Vodafone Leakage
  if (
    q.includes('leakage') ||
    q.includes('ana') ||
    q.includes('app') ||
    q.includes('ussd') ||
    q.includes('channel') ||
    q.includes('تطبيق') ||
    q.includes('أنا فودافون') ||
    q.includes('انا فودافون') ||
    q.includes('تسريب')
  ) {
    return {
      ...VISUAL_ANSWERS['ana-vf-leakage'],
      id: `leakage-${Date.now()}`,
      queryTitle: rawQuery,
    };
  }

  // VF Cash / 7001 / Wallet
  if (
    q.includes('cash') ||
    q.includes('7001') ||
    q.includes('wallet') ||
    q.includes('كاش') ||
    q.includes('محفظة') ||
    activeScope === 'VF Cash'
  ) {
    const brief = BOARDROOM_BRIEFS['VF Cash'];
    return {
      id: `vfcash-${Date.now()}`,
      queryTitle: rawQuery,
      productScope: 'VF Cash',
      timestamp: 'MIS Telemetry · Vodafone Cash (*9# & Wallet)',
      confidenceTag: 'Causal Attribution: 92.8%',
      thinkingStatus: 'Tracing Vodafone Cash *9# wallet transfers & 7001 hotline escalations...',
      aiNarrative:
        'Vodafone Cash FCR currently stands at 63.5% (−5.0% below the 68.5% MIS target) with 1.79x contact repetition. The primary bottleneck is 95,000 monthly calls leaking to 7001 from Pending P2P/InstaPay switch transfers and PIN lockout verification loops.',
      bottomLine:
        'Vodafone Cash FCR trails at 63.5% (−5.0% vs 68.5% MIS Target) due to 95,000 monthly leaked calls from Pending P2P Transfers and PIN lockouts.',
      bottomLineHighlight: '63.5% FCR vs 68.5% Target · 95K Calls/Mo',
      visualType: 'bars',
      visualHeader: 'Vodafone Cash (*9# & App) — 7001 Escalation Drivers',
      visualSubheader: 'Share of Repeat & Leaked Contacts across VF Cash Customer Journeys',
      bars: [
        {
          label: 'VF Cash Overall FCR vs MIS Target',
          sublabel: '7001 Voice + Wallet Support',
          value: 63.5,
          target: 68.5,
          unit: '%',
          deltaText: '−5.0% vs Target',
          severity: 'critical',
          volumeShare: 'VF Cash Scope',
          monthlyCalls: 145000,
        },
        {
          label: 'Pending P2P / InstaPay Switch Settlement',
          sublabel: 'Wallet Transfer → 7001 within 15m',
          value: 28.9,
          target: 12.0,
          unit: '%',
          deltaText: '43,800 calls/mo (2.40x)',
          severity: 'critical',
          volumeShare: '#1 Driver',
          monthlyCalls: 43800,
        },
        {
          label: 'PIN Reset & National ID KYC Verification',
          sublabel: '*9*5# Timeout → 7001 Escalation',
          value: 19.4,
          target: 9.0,
          unit: '%',
          deltaText: '29,200 calls/mo (1.75x)',
          severity: 'warning',
          volumeShare: '#2 Driver',
          monthlyCalls: 29200,
        },
      ],
      vocProof: {
        arabicQuote: brief.biggestLeakageDriver.arabicSnippet,
        englishTranslation:
          '"Transferred 3,000 EGP via Vodafone Cash—deducted from my wallet but never reached the recipient, and I had to call 7001 twice."',
        segmentTag: 'VF Cash Power User · Giza',
        journeyPath: 'Ana Vodafone Wallet → *9# Check → 7001 Hotline (x2)',
        tNPSScore: 3,
        repeatCalls: '1.79x Avg',
        recordedAt: 'Ticket #VC-51208',
      },
      briefBullets: brief.briefBullets,
      sankeyTargetJourney: 'Tab 1 Sankey · Vodafone Cash → Pending Transfer 7001 Leakage',
      simulatorConfig: SCOPE_SIMULATOR_CONFIGS['VF Cash'],
      followUps: [
        'Where is the biggest Ana Vodafone App leakage?',
        'Compare RED vs Flex tNPS & Repetition',
      ],
    };
  }

  // Fallback tailored to active scope
  if (activeScope === 'Fixed') {
    return { ...VISUAL_ANSWERS['fixed-fcr'], id: `q-${Date.now()}`, queryTitle: rawQuery };
  }
  if (activeScope === 'RED' || activeScope === 'Flex') {
    return { ...VISUAL_ANSWERS['red-vs-flex'], id: `q-${Date.now()}`, queryTitle: rawQuery };
  }

  return {
    ...VISUAL_ANSWERS['ana-vf-leakage'],
    id: `q-${Date.now()}`,
    queryTitle: rawQuery,
  };
}
