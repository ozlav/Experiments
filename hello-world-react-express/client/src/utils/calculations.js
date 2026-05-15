// Financial calculation utilities

export const SAFE_WITHDRAWAL_RATE = 0.04; // 4% rule
export const DEFAULT_RETURN_RATE = 0.07; // 7% annual return
export const DEFAULT_PENSION_RETURN = 0.06;
export const DEFAULT_INFLATION = 0.03;

export function calcNetWorth(assets, liabilities) {
  const totalAssets = Object.values(assets).reduce((sum, v) => sum + (Number(v) || 0), 0);
  const totalLiabilities = Object.values(liabilities).reduce((sum, v) => sum + (Number(v) || 0), 0);
  return { totalAssets, totalLiabilities, netWorth: totalAssets - totalLiabilities };
}

export function calcMonthlySurplus(income, expenses) {
  const totalIncome = Object.values(income).reduce((sum, v) => sum + (Number(v) || 0), 0);
  const totalExpenses = Object.values(expenses).reduce((sum, v) => sum + (Number(v) || 0), 0);
  return { totalIncome, totalExpenses, surplus: totalIncome - totalExpenses };
}

// FI Number = Annual Expenses / SWR
export function calcFINumber(monthlyExpenses, swr = SAFE_WITHDRAWAL_RATE) {
  return (monthlyExpenses * 12) / swr;
}

// Current passive income potential from liquid assets at SWR
export function calcCurrentPassiveIncome(liquidAssets, swr = SAFE_WITHDRAWAL_RATE) {
  return (liquidAssets * swr) / 12;
}

// Compound future value: FV = PV*(1+r)^n + PMT*((1+r)^n - 1)/r
export function futureValue(presentValue, monthlyContribution, annualRate, years) {
  if (years <= 0) return presentValue;
  const r = annualRate / 12;
  const n = years * 12;
  if (r === 0) return presentValue + monthlyContribution * n;
  const fv = presentValue * Math.pow(1 + r, n) + monthlyContribution * ((Math.pow(1 + r, n) - 1) / r);
  return Math.max(0, fv);
}

// Years to reach FI target given current portfolio and monthly savings
export function yearsToFI(currentLiquid, monthlySurplus, fiTarget, annualReturn = DEFAULT_RETURN_RATE) {
  if (currentLiquid >= fiTarget) return 0;
  const r = annualReturn / 12;
  let portfolio = currentLiquid;
  for (let month = 0; month <= 600; month++) {
    if (portfolio >= fiTarget) return month / 12;
    portfolio = portfolio * (1 + r) + monthlySurplus;
  }
  return Infinity;
}

// Build projection array (year by year) for chart
export function buildProjection(currentLiquid, monthlySurplus, fiTarget, annualReturn = DEFAULT_RETURN_RATE, years = 30) {
  const data = [];
  let portfolio = currentLiquid;
  const r = annualReturn / 12;
  for (let year = 0; year <= years; year++) {
    data.push({
      year,
      portfolio: Math.round(portfolio),
      fiTarget: Math.round(fiTarget),
    });
    for (let m = 0; m < 12; m++) {
      portfolio = portfolio * (1 + r) + monthlySurplus;
    }
  }
  return data;
}

// Simulate a scenario: extra monthly investment / lump sum / rate change
export function runScenario(base, scenario) {
  const extraMonthly = scenario.extraMonthly || 0;
  const lumpSum = scenario.lumpSum || 0;
  const rateAdjust = scenario.rateAdjust || 0;
  const reducedExpenses = scenario.reducedExpenses || 0;

  const newLiquid = base.currentLiquid + lumpSum;
  const newSurplus = base.monthlySurplus + extraMonthly + reducedExpenses;
  const newRate = (base.annualReturn || DEFAULT_RETURN_RATE) + rateAdjust;
  const newFiTarget = calcFINumber((base.monthlyExpenses || 0) - reducedExpenses);

  return {
    years: yearsToFI(newLiquid, newSurplus, newFiTarget, newRate),
    projection: buildProjection(newLiquid, newSurplus, newFiTarget, newRate, 30),
    newSurplus,
    newFiTarget,
    newRate,
  };
}

export function formatILS(amount) {
  if (amount === null || amount === undefined || isNaN(amount)) return '—';
  if (Math.abs(amount) >= 1_000_000) {
    return `₪${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(amount) >= 1_000) {
    return `₪${(amount / 1_000).toFixed(0)}K`;
  }
  return `₪${Math.round(amount).toLocaleString('he-IL')}`;
}

export function formatYears(y) {
  if (!isFinite(y)) return 'מעל 50 שנה';
  if (y <= 0) return 'כבר שם!';
  const yrs = Math.floor(y);
  const months = Math.round((y - yrs) * 12);
  if (yrs === 0) return `${months} חודשים`;
  if (months === 0) return `${yrs} שנים`;
  return `${yrs} שנים ו-${months} חודשים`;
}
