import { SectionCard } from '../components/SectionCard';
import { InputField } from '../components/InputField';
import { calcNetWorth, formatILS } from '../utils/calculations';

export function AssetsPage({ data, updateSection }) {
  const { assets, liabilities } = data;
  const { totalAssets, totalLiabilities, netWorth } = calcNetWorth(assets, liabilities);

  const liquidAssets =
    (Number(assets.pension) || 0) +
    (Number(assets.educationFund) || 0) +
    (Number(assets.savingsDeposits) || 0) +
    (Number(assets.investmentPortfolio) || 0) +
    (Number(assets.otherAssets) || 0);

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">נכסים והתחייבויות</h1>
        <p className="text-gray-500 text-sm mt-1">הזן את שווי כל הנכסים וההתחייבויות שלך</p>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-blue-50 rounded-xl p-4 text-center">
          <div className="text-xs text-blue-600 font-medium mb-1">סה"כ נכסים</div>
          <div className="text-lg font-bold text-blue-700">{formatILS(totalAssets)}</div>
        </div>
        <div className="bg-red-50 rounded-xl p-4 text-center">
          <div className="text-xs text-red-600 font-medium mb-1">סה"כ התחייבויות</div>
          <div className="text-lg font-bold text-red-600">{formatILS(totalLiabilities)}</div>
        </div>
        <div className={`rounded-xl p-4 text-center ${netWorth >= 0 ? 'bg-emerald-50' : 'bg-orange-50'}`}>
          <div className={`text-xs font-medium mb-1 ${netWorth >= 0 ? 'text-emerald-600' : 'text-orange-600'}`}>שווי נטו</div>
          <div className={`text-lg font-bold ${netWorth >= 0 ? 'text-emerald-700' : 'text-orange-600'}`}>{formatILS(netWorth)}</div>
        </div>
      </div>

      {/* Assets */}
      <SectionCard title="נכסים פיננסיים (נזילים)" subtitle={`סה"כ נזיל: ${formatILS(liquidAssets)}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="פנסיה"
            value={assets.pension}
            onChange={v => updateSection('assets', { pension: v })}
            placeholder="0"
          />
          <InputField
            label="קרן השתלמות"
            value={assets.educationFund}
            onChange={v => updateSection('assets', { educationFund: v })}
            placeholder="0"
          />
          <InputField
            label="חסכונות ופיקדונות"
            value={assets.savingsDeposits}
            onChange={v => updateSection('assets', { savingsDeposits: v })}
            placeholder="0"
          />
          <InputField
            label="תיק השקעות / מניות"
            value={assets.investmentPortfolio}
            onChange={v => updateSection('assets', { investmentPortfolio: v })}
            placeholder="0"
          />
          <InputField
            label="נכסים פיננסיים אחרים"
            value={assets.otherAssets}
            onChange={v => updateSection('assets', { otherAssets: v })}
            placeholder="0"
          />
        </div>
      </SectionCard>

      <SectionCard title={'נדל"ן'} subtitle="שווי שוק משוער">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label={'שווי דירה / נדל"ן'}
            value={assets.propertyValue}
            onChange={v => updateSection('assets', { propertyValue: v })}
            placeholder="0"
          />
        </div>
        {Number(assets.propertyValue) > 0 && (
          <p className="text-xs text-gray-400 mt-3">
            * שווי הנדל"ן נכלל בשווי הנטו אך לא מחושב כנכס נזיל לצורך חישוב חופש פיננסי
          </p>
        )}
      </SectionCard>

      <SectionCard title="התחייבויות">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            label="משכנתא (יתרה לפירעון)"
            value={liabilities.mortgage}
            onChange={v => updateSection('liabilities', { mortgage: v })}
            placeholder="0"
          />
          <InputField
            label="הלוואות אחרות"
            value={liabilities.loans}
            onChange={v => updateSection('liabilities', { loans: v })}
            placeholder="0"
          />
          <InputField
            label="התחייבויות אחרות"
            value={liabilities.otherLiabilities}
            onChange={v => updateSection('liabilities', { otherLiabilities: v })}
            placeholder="0"
          />
        </div>
      </SectionCard>
    </div>
  );
}
