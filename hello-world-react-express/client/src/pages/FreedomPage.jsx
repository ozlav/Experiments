import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { SectionCard } from '../components/SectionCard';
import { InputField } from '../components/InputField';
import {
  calcFINumber, calcCurrentPassiveIncome, yearsToFI, buildProjection,
  formatILS, formatYears, DEFAULT_RETURN_RATE
} from '../utils/calculations';
import { calcMonthlySurplus } from '../utils/calculations';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg text-sm" dir="rtl">
      <p className="font-bold text-gray-700 mb-1">שנה {label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name === 'portfolio' ? '📈 תיק' : '🎯 יעד FI'}: {formatILS(p.value)}
        </p>
      ))}
    </div>
  );
};

function InfoBox({ title, value, sub, color = 'blue' }) {
  const colors = {
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    green: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    orange: 'bg-orange-50 border-orange-200 text-orange-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-800',
  };
  return (
    <div className={`border rounded-xl p-4 ${colors[color]}`}>
      <div className="text-xs font-medium opacity-70 mb-1">{title}</div>
      <div className="text-xl font-bold">{value}</div>
      {sub && <div className="text-xs mt-1 opacity-60">{sub}</div>}
    </div>
  );
}

export function FreedomPage({ data, updateSection }) {
  const swr = (data.settings.swrPercent || 4) / 100;
  const annualReturn = (data.settings.annualReturn || 7) / 100;

  const { totalExpenses, surplus } = calcMonthlySurplus(data.income, data.expenses);

  const targetMonthly = Number(data.settings.targetMonthlyExpensesRetirement) || totalExpenses || 0;

  const liquidAssets =
    (Number(data.assets.pension) || 0) +
    (Number(data.assets.educationFund) || 0) +
    (Number(data.assets.savingsDeposits) || 0) +
    (Number(data.assets.investmentPortfolio) || 0) +
    (Number(data.assets.otherAssets) || 0);

  const fiNumber = calcFINumber(targetMonthly, swr);
  const currentPassive = calcCurrentPassiveIncome(liquidAssets, swr);
  const monthsLeft = surplus > 0 ? yearsToFI(liquidAssets, surplus, fiNumber, annualReturn) : Infinity;
  const fiProgress = fiNumber > 0 ? Math.min(100, (liquidAssets / fiNumber) * 100) : 0;

  const projData = buildProjection(liquidAssets, Math.max(0, surplus), fiNumber, annualReturn, 40);
  const fiYear = projData.findIndex(d => d.portfolio >= d.fiTarget);

  const gap = targetMonthly - currentPassive;
  const annualShortfall = gap * 12;

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">חופש פיננסי</h1>
        <p className="text-gray-500 text-sm mt-1">מחשבון וציר זמן להשגת עצמאות כלכלית</p>
      </div>

      {/* Settings */}
      <SectionCard title="הגדרות חישוב">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <InputField
            label="הוצאות חודשיות בפרישה (₪)"
            value={data.settings.targetMonthlyExpensesRetirement}
            onChange={v => updateSection('settings', { targetMonthlyExpensesRetirement: v })}
            placeholder={totalExpenses || '15000'}
          />
          <InputField
            label="תשואה שנתית צפויה (%)"
            value={data.settings.annualReturn}
            onChange={v => updateSection('settings', { annualReturn: v })}
            placeholder="7"
            prefix="%"
            min={1} max={15} step={0.5}
          />
          <InputField
            label="שיעור משיכה בטוח (%)"
            value={data.settings.swrPercent}
            onChange={v => updateSection('settings', { swrPercent: v })}
            placeholder="4"
            prefix="%"
            min={2} max={6} step={0.25}
          />
          <InputField
            label="אינפלציה (%)"
            value={data.settings.inflationRate}
            onChange={v => updateSection('settings', { inflationRate: v })}
            placeholder="3"
            prefix="%"
            min={0} max={10} step={0.5}
          />
        </div>
        <p className="text-xs text-gray-400 mt-3">
          * שיעור משיכה בטוח (SWR): 4% מבוסס על מחקר Trinity — תיק מספיק ל-30+ שנה ב-95% מהמקרים.
          הוצאות חודשיות בפרישה: ברירת מחדל היא ההוצאות הנוכחיות שלך.
        </p>
      </SectionCard>

      {/* Key metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <InfoBox title="יעד FI (מספר FI)" value={formatILS(fiNumber)} sub={`${(swr * 100).toFixed(1)}% SWR × ${formatILS(targetMonthly * 12)} לשנה`} color="purple" />
        <InfoBox title="תיק נזיל כעת" value={formatILS(liquidAssets)} sub={`${fiProgress.toFixed(1)}% מהיעד`} color="blue" />
        <InfoBox title="הכנסה פאסיבית כעת" value={formatILS(currentPassive)} sub="לחודש מהתיק הנוכחי" color="green" />
        <InfoBox title="פער חודשי" value={gap > 0 ? formatILS(gap) : '0 — הגעת!'} sub={gap > 0 ? `${formatILS(annualShortfall)} לשנה` : 'הכנסה פאסיבית מכסה הוצאות'} color={gap <= 0 ? 'green' : 'orange'} />
      </div>

      {/* Progress */}
      <SectionCard title={`התקדמות לחופש פיננסי — ${fiProgress.toFixed(1)}%`}>
        <div className="w-full bg-gray-100 rounded-full h-5 overflow-hidden mb-2">
          <div
            className="h-5 rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-700"
            style={{ width: `${fiProgress}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400">
          <span>{formatILS(liquidAssets)} כעת</span>
          <span>יעד: {formatILS(fiNumber)}</span>
        </div>
        <div className="mt-4 p-4 bg-blue-50 rounded-xl">
          <div className="text-sm font-medium text-blue-800">
            {isFinite(monthsLeft)
              ? `⏱ עוד ${formatYears(monthsLeft)} תוכל לפרוש (בהנחת עודף חודשי של ${formatILS(surplus)})`
              : surplus <= 0
              ? '⚠️ לא ניתן לחשב — הזן עודף חודשי חיובי'
              : '⚠️ עם העודף הנוכחי לא ניתן להגיע לחופש פיננסי — שקול לצמצם הוצאות או להגדיל הכנסות'}
          </div>
        </div>
      </SectionCard>

      {/* Projection chart */}
      <SectionCard title="גרף התקדמות" subtitle="צמיחת התיק לאורך זמן מול יעד FI">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={projData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="pGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="tGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="year" tickFormatter={y => `${y}`} tick={{ fontSize: 11 }} label={{ value: 'שנים מהיום', position: 'insideBottom', offset: -2, fontSize: 11 }} />
            <YAxis tickFormatter={v => formatILS(v)} tick={{ fontSize: 11 }} width={70} />
            <Tooltip content={<CustomTooltip />} />
            {fiYear >= 0 && (
              <ReferenceLine
                x={fiYear}
                stroke="#10b981"
                strokeWidth={2}
                label={{ value: `✓ FI (שנה ${fiYear})`, position: 'top', fontSize: 11, fill: '#059669' }}
              />
            )}
            <Area type="monotone" dataKey="fiTarget" name="fiTarget" stroke="#10b981" strokeWidth={2} strokeDasharray="6 3" fill="url(#tGrad)" dot={false} />
            <Area type="monotone" dataKey="portfolio" name="portfolio" stroke="#6366f1" strokeWidth={2.5} fill="url(#pGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex gap-6 justify-center mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-1.5"><span className="inline-block w-4 h-0.5 bg-indigo-500"></span>תיק ההשקעות</span>
          <span className="flex items-center gap-1.5"><span className="inline-block w-4 h-0.5 bg-emerald-500 border-dashed"></span>יעד FI</span>
        </div>
      </SectionCard>

      {/* Milestones */}
      <SectionCard title="אבני דרך">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[25, 50, 75, 100].map(pct => {
            const milestone = (fiNumber * pct) / 100;
            const yrs = yearsToFI(liquidAssets, Math.max(0, surplus), milestone, annualReturn);
            const reached = liquidAssets >= milestone;
            return (
              <div key={pct} className={`rounded-xl p-3 text-center border ${reached ? 'bg-emerald-50 border-emerald-200' : 'bg-gray-50 border-gray-100'}`}>
                <div className={`text-lg font-bold mb-1 ${reached ? 'text-emerald-600' : 'text-gray-700'}`}>
                  {reached ? '✅' : `${pct}%`}
                </div>
                <div className="text-xs text-gray-500">{formatILS(milestone)}</div>
                <div className={`text-xs font-medium mt-1 ${reached ? 'text-emerald-600' : 'text-gray-600'}`}>
                  {reached ? 'הושג!' : formatYears(yrs)}
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}
