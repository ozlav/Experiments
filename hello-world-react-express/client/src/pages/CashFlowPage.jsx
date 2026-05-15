import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { SectionCard } from '../components/SectionCard';
import { InputField } from '../components/InputField';
import { calcMonthlySurplus, formatILS } from '../utils/calculations';

const expenseLabels = {
  housing: 'דיור',
  food: 'מזון',
  car: 'רכב',
  insurance: 'ביטוחים',
  education: 'חינוך',
  entertainment: 'בילויים',
  travel: 'נסיעות',
  healthcare: 'בריאות',
  otherExpenses: 'אחר',
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-lg text-sm" dir="rtl">
      <p className="font-bold text-gray-700">{label}</p>
      <p className="text-gray-600">{formatILS(payload[0].value)}</p>
    </div>
  );
};

export function CashFlowPage({ data, updateSection }) {
  const { income, expenses } = data;
  const { totalIncome, totalExpenses, surplus } = calcMonthlySurplus(income, expenses);

  const expenseChartData = Object.entries(expenseLabels)
    .map(([key, label]) => ({ name: label, value: Number(expenses[key]) || 0 }))
    .filter(d => d.value > 0)
    .sort((a, b) => b.value - a.value);

  const savingsRate = totalIncome > 0 ? ((surplus / totalIncome) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">תזרים חודשי</h1>
        <p className="text-gray-500 text-sm mt-1">הכנסות והוצאות חודשיות ממוצעות</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-emerald-50 rounded-xl p-4 text-center">
          <div className="text-xs text-emerald-600 font-medium mb-1">הכנסה חודשית</div>
          <div className="text-lg font-bold text-emerald-700">{formatILS(totalIncome)}</div>
        </div>
        <div className="bg-red-50 rounded-xl p-4 text-center">
          <div className="text-xs text-red-600 font-medium mb-1">הוצאות חודשיות</div>
          <div className="text-lg font-bold text-red-600">{formatILS(totalExpenses)}</div>
        </div>
        <div className={`rounded-xl p-4 text-center ${surplus >= 0 ? 'bg-blue-50' : 'bg-orange-50'}`}>
          <div className={`text-xs font-medium mb-1 ${surplus >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
            {surplus >= 0 ? `עודף (${savingsRate}%)` : 'גירעון'}
          </div>
          <div className={`text-lg font-bold ${surplus >= 0 ? 'text-blue-700' : 'text-orange-600'}`}>{formatILS(surplus)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Income */}
        <SectionCard title="הכנסות">
          <div className="space-y-4">
            <InputField label="משכורת נטו" value={income.salary} onChange={v => updateSection('income', { salary: v })} />
            <InputField label="שכר בן/בת זוג (נטו)" value={income.partnerSalary} onChange={v => updateSection('income', { partnerSalary: v })} />
            <InputField label="שכר דירה (נטו)" value={income.rentalIncome} onChange={v => updateSection('income', { rentalIncome: v })} />
            <InputField label="דיבידנדים / ריבית" value={income.dividends} onChange={v => updateSection('income', { dividends: v })} />
            <InputField label="הכנסות אחרות" value={income.otherIncome} onChange={v => updateSection('income', { otherIncome: v })} />
          </div>
        </SectionCard>

        {/* Expenses */}
        <SectionCard title="הוצאות">
          <div className="space-y-4">
            <InputField label="דיור (שכירות / משכנתא)" value={expenses.housing} onChange={v => updateSection('expenses', { housing: v })} />
            <InputField label="מזון וסופרמרקט" value={expenses.food} onChange={v => updateSection('expenses', { food: v })} />
            <InputField label="רכב (דלק, ביטוח, תחזוקה)" value={expenses.car} onChange={v => updateSection('expenses', { car: v })} />
            <InputField label="ביטוחים" value={expenses.insurance} onChange={v => updateSection('expenses', { insurance: v })} />
            <InputField label="חינוך (ילדים, קורסים)" value={expenses.education} onChange={v => updateSection('expenses', { education: v })} />
            <InputField label="בילויים ומסעדות" value={expenses.entertainment} onChange={v => updateSection('expenses', { entertainment: v })} />
            <InputField label="נסיעות וחופשות" value={expenses.travel} onChange={v => updateSection('expenses', { travel: v })} />
            <InputField label="בריאות ורפואה" value={expenses.healthcare} onChange={v => updateSection('expenses', { healthcare: v })} />
            <InputField label="הוצאות אחרות" value={expenses.otherExpenses} onChange={v => updateSection('expenses', { otherExpenses: v })} />
          </div>
        </SectionCard>
      </div>

      {/* Expense breakdown chart */}
      {expenseChartData.length > 0 && (
        <SectionCard title="פילוח הוצאות">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={expenseChartData} layout="vertical" margin={{ top: 0, right: 10, left: 60, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" tickFormatter={v => formatILS(v)} tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={60} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {expenseChartData.map((_, i) => (
                  <Cell key={i} fill={`hsl(${220 + i * 20}, 70%, ${55 + i * 3}%)`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      )}

      {totalExpenses > 0 && (
        <SectionCard title="המלצות">
          <ul className="space-y-2 text-sm text-gray-600">
            {savingsRate < 10 && (
              <li className="flex gap-2 items-start">
                <span className="text-orange-500 mt-0.5">⚠️</span>
                <span>שיעור החיסכון שלך ({savingsRate}%) נמוך. מומלץ לשאוף ל-20% ומעלה.</span>
              </li>
            )}
            {savingsRate >= 20 && savingsRate < 40 && (
              <li className="flex gap-2 items-start">
                <span className="text-blue-500 mt-0.5">✅</span>
                <span>שיעור חיסכון טוב ({savingsRate}%). המשך כך!</span>
              </li>
            )}
            {savingsRate >= 40 && (
              <li className="flex gap-2 items-start">
                <span className="text-emerald-500 mt-0.5">🚀</span>
                <span>שיעור חיסכון מצוין ({savingsRate}%)! אתה בדרך מהירה לחופש פיננסי.</span>
              </li>
            )}
            {surplus < 0 && (
              <li className="flex gap-2 items-start">
                <span className="text-red-500 mt-0.5">🔴</span>
                <span>ישנו גירעון חודשי של {formatILS(Math.abs(surplus))}. חשוב לאזן את התזרים.</span>
              </li>
            )}
          </ul>
        </SectionCard>
      )}
    </div>
  );
}
