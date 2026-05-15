import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { StatCard } from '../components/StatCard';
import { SectionCard } from '../components/SectionCard';
import {
  calcNetWorth, calcMonthlySurplus, calcFINumber, calcCurrentPassiveIncome,
  yearsToFI, buildProjection, formatILS, formatYears, DEFAULT_RETURN_RATE, SAFE_WITHDRAWAL_RATE
} from '../utils/calculations';

function ProgressBar({ value, max, color = 'bg-blue-500' }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
      <div
        className={`h-3 rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg text-sm" dir="rtl">
      <p className="font-bold text-gray-700 mb-1">שנה {label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name === 'portfolio' ? 'תיק' : 'יעד'}: {formatILS(p.value)}
        </p>
      ))}
    </div>
  );
};

export function Dashboard({ data }) {
  const { totalAssets, totalLiabilities, netWorth } = calcNetWorth(data.assets, data.liabilities);
  const { totalIncome, totalExpenses, surplus } = calcMonthlySurplus(data.income, data.expenses);

  const swr = (data.settings.swrPercent || 4) / 100;
  const annualReturn = (data.settings.annualReturn || 7) / 100;

  // Liquid assets = all assets except property
  const liquidAssets =
    (Number(data.assets.pension) || 0) +
    (Number(data.assets.educationFund) || 0) +
    (Number(data.assets.savingsDeposits) || 0) +
    (Number(data.assets.investmentPortfolio) || 0) +
    (Number(data.assets.otherAssets) || 0);

  const targetExpenses = Number(data.settings.targetMonthlyExpensesRetirement) || totalExpenses;
  const fiNumber = calcFINumber(targetExpenses, swr);
  const currentPassive = calcCurrentPassiveIncome(liquidAssets, swr);
  const yearsLeft = yearsToFI(liquidAssets, Math.max(0, surplus), fiNumber, annualReturn);
  const fiProgress = fiNumber > 0 ? Math.min(100, (liquidAssets / fiNumber) * 100) : 0;

  const projectionData = buildProjection(liquidAssets, Math.max(0, surplus), fiNumber, annualReturn, 35);

  const fiYear = projectionData.findIndex(d => d.portfolio >= d.fiTarget);

  const isEmpty = !totalIncome && !totalAssets;

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">לוח מחוונים פיננסי</h1>
        <p className="text-gray-500 text-sm mt-1">סקירה כוללת של המצב הכלכלי שלך</p>
      </div>

      {isEmpty && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 text-center">
          <div className="text-4xl mb-3">👋</div>
          <h3 className="font-bold text-blue-800 text-lg mb-2">ברוך הבא לתכנון הפיננסי שלך</h3>
          <p className="text-blue-600 text-sm">התחל בהזנת הנכסים והתזרים שלך בטאבים למעלה כדי לראות את התחזית שלך.</p>
        </div>
      )}

      {/* Main stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="שווי נטו" value={formatILS(netWorth)} sub={`נכסים: ${formatILS(totalAssets)}`} color="blue" icon="🏦" />
        <StatCard label="עודף חודשי" value={formatILS(surplus)} sub={surplus >= 0 ? 'זמין להשקעה' : 'גירעון חודשי'} color={surplus >= 0 ? 'green' : 'red'} icon="💰" />
        <StatCard label="הכנסה פאסיבית כעת" value={formatILS(currentPassive)} sub="לחודש מנכסים נזילים" color="purple" icon="📈" />
        <StatCard label="עד חופש פיננסי" value={formatYears(yearsLeft)} sub={`יעד: ${formatILS(fiNumber)}`} color="orange" icon="🎯" />
      </div>

      {/* FI Progress */}
      <SectionCard title="מד חופש פיננסי" subtitle={`${fiProgress.toFixed(1)}% מהיעד — ${formatILS(liquidAssets)} מתוך ${formatILS(fiNumber)}`}>
        <ProgressBar value={liquidAssets} max={fiNumber} color={fiProgress >= 80 ? 'bg-emerald-500' : fiProgress >= 50 ? 'bg-blue-500' : 'bg-orange-400'} />
        <div className="flex justify-between mt-2 text-xs text-gray-400">
          <span>היום</span>
          <span>יעד: {formatILS(fiNumber)}</span>
        </div>
      </SectionCard>

      {/* Projection Chart */}
      <SectionCard title="תחזית צמיחת תיק" subtitle="בהנחת תשואה שנתית קבועה ועודף חודשי קבוע">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={projectionData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fiGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="year" tickFormatter={y => `שנה ${y}`} tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={v => formatILS(v)} tick={{ fontSize: 11 }} width={65} />
            <Tooltip content={<CustomTooltip />} />
            {fiYear >= 0 && (
              <ReferenceLine x={fiYear} stroke="#10b981" strokeDasharray="4 4" label={{ value: '✓ FI', position: 'top', fontSize: 11, fill: '#10b981' }} />
            )}
            <Area type="monotone" dataKey="fiTarget" name="fiTarget" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" fill="url(#fiGrad)" dot={false} />
            <Area type="monotone" dataKey="portfolio" name="portfolio" stroke="#3b82f6" strokeWidth={2.5} fill="url(#portfolioGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </SectionCard>

      {/* Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SectionCard title="פילוח הכנסות">
          {totalIncome > 0 ? (
            <div className="space-y-2">
              {[
                { label: 'משכורת', val: data.income.salary },
                { label: 'שכר בן/בת זוג', val: data.income.partnerSalary },
                { label: 'שכר דירה', val: data.income.rentalIncome },
                { label: 'דיבידנדים', val: data.income.dividends },
                { label: 'אחר', val: data.income.otherIncome },
              ].filter(i => Number(i.val) > 0).map(item => (
                <div key={item.label} className="flex justify-between items-center py-1">
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  <span className="text-sm text-gray-500">{formatILS(Number(item.val))}</span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between font-bold">
                <span className="text-gray-800">סה"כ</span>
                <span className="text-emerald-600">{formatILS(totalIncome)}</span>
              </div>
            </div>
          ) : <p className="text-sm text-gray-400 text-center py-4">לא הוזנו הכנסות</p>}
        </SectionCard>

        <SectionCard title="פילוח הוצאות">
          {totalExpenses > 0 ? (
            <div className="space-y-2">
              {[
                { label: 'דיור', val: data.expenses.housing },
                { label: 'מזון', val: data.expenses.food },
                { label: 'רכב', val: data.expenses.car },
                { label: 'ביטוחים', val: data.expenses.insurance },
                { label: 'חינוך', val: data.expenses.education },
                { label: 'בילויים', val: data.expenses.entertainment },
                { label: 'נסיעות', val: data.expenses.travel },
                { label: 'בריאות', val: data.expenses.healthcare },
                { label: 'אחר', val: data.expenses.otherExpenses },
              ].filter(i => Number(i.val) > 0).map(item => (
                <div key={item.label} className="flex justify-between items-center py-1">
                  <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  <span className="text-sm text-gray-500">{formatILS(Number(item.val))}</span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between font-bold">
                <span className="text-gray-800">סה"כ</span>
                <span className="text-red-500">{formatILS(totalExpenses)}</span>
              </div>
            </div>
          ) : <p className="text-sm text-gray-400 text-center py-4">לא הוזנו הוצאות</p>}
        </SectionCard>
      </div>
    </div>
  );
}
