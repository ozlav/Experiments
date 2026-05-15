import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { SectionCard } from '../components/SectionCard';
import { InputField } from '../components/InputField';
import {
  calcFINumber, yearsToFI, buildProjection, runScenario,
  formatILS, formatYears, DEFAULT_RETURN_RATE
} from '../utils/calculations';
import { calcMonthlySurplus } from '../utils/calculations';

const SCENARIOS = [
  { id: 'extra_invest', label: 'השקעה חודשית נוספת', icon: '📈', desc: 'מה קורה אם אשקיע סכום נוסף בכל חודש?' },
  { id: 'lump_sum', label: 'השקעת סכום חד פעמי', icon: '💰', desc: 'מה אם אשקיע סכום כסף חד פעמי עכשיו?' },
  { id: 'cut_expenses', label: 'צמצום הוצאות', icon: '✂️', desc: 'מה קורה אם אצמצם את ההוצאות החודשיות?' },
  { id: 'better_return', label: 'שיפור תשואה', icon: '🚀', desc: 'מה אם אשיג תשואה גבוהה יותר?' },
  { id: 'combined', label: 'תרחיש משולב', icon: '⚡', desc: 'שילוב של כמה שינויים יחד' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg text-sm" dir="rtl">
      <p className="font-bold text-gray-700 mb-1">שנה {label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name === 'base' ? 'בסיס' : 'תרחיש'}: {formatILS(p.value)}
        </p>
      ))}
    </div>
  );
};

export function SimulatorPage({ data }) {
  const [activeScenario, setActiveScenario] = useState('extra_invest');
  const [params, setParams] = useState({
    extraMonthly: '',
    lumpSum: '',
    reducedExpenses: '',
    rateAdjust: '',
    extraMonthly2: '',
    lumpSum2: '',
    reducedExpenses2: '',
    rateAdjust2: '',
  });

  const swr = (data.settings.swrPercent || 4) / 100;
  const annualReturn = (data.settings.annualReturn || 7) / 100;
  const { totalExpenses, surplus } = calcMonthlySurplus(data.income, data.expenses);

  const liquidAssets =
    (Number(data.assets.pension) || 0) +
    (Number(data.assets.educationFund) || 0) +
    (Number(data.assets.savingsDeposits) || 0) +
    (Number(data.assets.investmentPortfolio) || 0) +
    (Number(data.assets.otherAssets) || 0);

  const targetMonthly = Number(data.settings.targetMonthlyExpensesRetirement) || totalExpenses || 15000;
  const fiNumber = calcFINumber(targetMonthly, swr);
  const baseYears = yearsToFI(liquidAssets, Math.max(0, surplus), fiNumber, annualReturn);
  const baseProjection = buildProjection(liquidAssets, Math.max(0, surplus), fiNumber, annualReturn, 35);

  const baseConfig = {
    currentLiquid: liquidAssets,
    monthlySurplus: Math.max(0, surplus),
    annualReturn,
    monthlyExpenses: targetMonthly,
  };

  const getScenarioInput = () => {
    switch (activeScenario) {
      case 'extra_invest':
        return { extraMonthly: Number(params.extraMonthly) || 0 };
      case 'lump_sum':
        return { lumpSum: Number(params.lumpSum) || 0 };
      case 'cut_expenses':
        return { reducedExpenses: Number(params.reducedExpenses) || 0 };
      case 'better_return':
        return { rateAdjust: (Number(params.rateAdjust) || 0) / 100 };
      case 'combined':
        return {
          extraMonthly: Number(params.extraMonthly2) || 0,
          lumpSum: Number(params.lumpSum2) || 0,
          reducedExpenses: Number(params.reducedExpenses2) || 0,
          rateAdjust: (Number(params.rateAdjust2) || 0) / 100,
        };
      default:
        return {};
    }
  };

  const scenarioInput = getScenarioInput();
  const result = runScenario(baseConfig, scenarioInput);

  const yearsSaved = isFinite(baseYears) && isFinite(result.years)
    ? baseYears - result.years
    : null;

  // Merge base and scenario projections for chart
  const combinedData = baseProjection.map((b, i) => ({
    year: b.year,
    base: b.portfolio,
    scenario: result.projection[i]?.portfolio ?? b.portfolio,
    fiTarget: b.fiTarget,
  }));

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">סימולטור תרחישים</h1>
        <p className="text-gray-500 text-sm mt-1">סמלץ שינויים כלכליים וראה את ההשפעה על החופש הפיננסי שלך</p>
      </div>

      {/* Base state */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-gray-50 rounded-xl p-4 text-center border border-gray-100">
          <div className="text-xs text-gray-500 font-medium mb-1">מצב נוכחי — עד חופש</div>
          <div className="text-lg font-bold text-gray-700">{formatYears(baseYears)}</div>
        </div>
        <div className="bg-indigo-50 rounded-xl p-4 text-center border border-indigo-100">
          <div className="text-xs text-indigo-600 font-medium mb-1">לאחר שינוי — עד חופש</div>
          <div className="text-lg font-bold text-indigo-700">{formatYears(result.years)}</div>
        </div>
        <div className={`rounded-xl p-4 text-center border ${yearsSaved > 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-gray-50 border-gray-100'}`}>
          <div className={`text-xs font-medium mb-1 ${yearsSaved > 0 ? 'text-emerald-600' : 'text-gray-500'}`}>חיסכון בזמן</div>
          <div className={`text-lg font-bold ${yearsSaved > 0 ? 'text-emerald-700' : 'text-gray-500'}`}>
            {yearsSaved !== null && isFinite(yearsSaved) && yearsSaved > 0
              ? `⬇ ${formatYears(yearsSaved)}`
              : yearsSaved !== null && yearsSaved < 0
              ? `⬆ ${formatYears(-yearsSaved)}`
              : '—'}
          </div>
        </div>
      </div>

      {/* Scenario picker */}
      <SectionCard title="בחר תרחיש">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {SCENARIOS.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveScenario(s.id)}
              className={`flex flex-col items-center p-3 rounded-xl border text-center transition-all ${
                activeScenario === s.id
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-100 bg-gray-50 text-gray-600 hover:border-gray-200'
              }`}
            >
              <span className="text-2xl mb-1">{s.icon}</span>
              <span className="text-xs font-medium leading-tight">{s.label}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">{SCENARIOS.find(s => s.id === activeScenario)?.desc}</p>
      </SectionCard>

      {/* Scenario params */}
      <SectionCard title="פרמטרים">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {activeScenario === 'extra_invest' && (
            <InputField label="השקעה חודשית נוספת (₪)" value={params.extraMonthly} onChange={v => setParams(p => ({ ...p, extraMonthly: v }))} placeholder="1000" />
          )}
          {activeScenario === 'lump_sum' && (
            <InputField label="סכום חד פעמי להשקעה (₪)" value={params.lumpSum} onChange={v => setParams(p => ({ ...p, lumpSum: v }))} placeholder="50000" />
          )}
          {activeScenario === 'cut_expenses' && (
            <InputField label="הפחתת הוצאות חודשיות (₪)" value={params.reducedExpenses} onChange={v => setParams(p => ({ ...p, reducedExpenses: v }))} placeholder="2000" />
          )}
          {activeScenario === 'better_return' && (
            <InputField label="תוספת לתשואה השנתית (%)" value={params.rateAdjust} onChange={v => setParams(p => ({ ...p, rateAdjust: v }))} placeholder="1" prefix="%" />
          )}
          {activeScenario === 'combined' && (
            <>
              <InputField label="השקעה חודשית נוספת (₪)" value={params.extraMonthly2} onChange={v => setParams(p => ({ ...p, extraMonthly2: v }))} placeholder="0" />
              <InputField label="סכום חד פעמי (₪)" value={params.lumpSum2} onChange={v => setParams(p => ({ ...p, lumpSum2: v }))} placeholder="0" />
              <InputField label="הפחתת הוצאות חודשיות (₪)" value={params.reducedExpenses2} onChange={v => setParams(p => ({ ...p, reducedExpenses2: v }))} placeholder="0" />
              <InputField label="תוספת לתשואה (%)" value={params.rateAdjust2} onChange={v => setParams(p => ({ ...p, rateAdjust2: v }))} placeholder="0" prefix="%" />
            </>
          )}
        </div>

        {/* Impact summary */}
        <div className="mt-4 p-4 bg-indigo-50 rounded-xl space-y-1 text-sm">
          <p className="font-medium text-indigo-800">השפעת השינוי:</p>
          {result.newSurplus !== baseConfig.monthlySurplus && (
            <p className="text-indigo-600">עודף חודשי: {formatILS(baseConfig.monthlySurplus)} → <strong>{formatILS(result.newSurplus)}</strong></p>
          )}
          {Math.abs(result.newRate - annualReturn) > 0.0001 && (
            <p className="text-indigo-600">תשואה שנתית: {(annualReturn * 100).toFixed(1)}% → <strong>{(result.newRate * 100).toFixed(1)}%</strong></p>
          )}
          {Math.abs(result.newFiTarget - fiNumber) > 100 && (
            <p className="text-indigo-600">יעד FI חדש: {formatILS(result.newFiTarget)} (במקום {formatILS(fiNumber)})</p>
          )}
          {yearsSaved !== null && isFinite(yearsSaved) && (
            <p className={`font-bold ${yearsSaved > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {yearsSaved > 0
                ? `✅ חוסך ${formatYears(yearsSaved)} בדרך לחופש פיננסי`
                : `⚠️ מוסיף ${formatYears(-yearsSaved)} לדרך לחופש פיננסי`}
            </p>
          )}
        </div>
      </SectionCard>

      {/* Comparison chart */}
      <SectionCard title="השוואה גרפית" subtitle="קו כחול = מצב נוכחי | קו סגול = לאחר שינוי">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={combinedData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="scenarioGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="year" tickFormatter={y => `${y}`} tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={v => formatILS(v)} tick={{ fontSize: 11 }} width={70} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="fiTarget" name="יעד" stroke="#10b981" strokeWidth={1.5} strokeDasharray="5 4" fill="none" dot={false} />
            <Area type="monotone" dataKey="base" name="base" stroke="#3b82f6" strokeWidth={2} fill="url(#baseGrad)" dot={false} />
            <Area type="monotone" dataKey="scenario" name="scenario" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#scenarioGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex gap-6 justify-center mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-1.5"><span className="inline-block w-4 h-0.5 bg-blue-500"></span>מצב נוכחי</span>
          <span className="flex items-center gap-1.5"><span className="inline-block w-4 h-0.5 bg-purple-500"></span>לאחר שינוי</span>
          <span className="flex items-center gap-1.5"><span className="inline-block w-4 h-0.5 bg-emerald-500"></span>יעד FI</span>
        </div>
      </SectionCard>
    </div>
  );
}
