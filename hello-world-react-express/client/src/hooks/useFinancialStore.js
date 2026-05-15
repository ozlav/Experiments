import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'financial_planner_v1';

const defaultState = {
  assets: {
    pension: '',
    educationFund: '',
    savingsDeposits: '',
    investmentPortfolio: '',
    propertyValue: '',
    otherAssets: '',
  },
  liabilities: {
    mortgage: '',
    loans: '',
    otherLiabilities: '',
  },
  income: {
    salary: '',
    partnerSalary: '',
    rentalIncome: '',
    dividends: '',
    otherIncome: '',
  },
  expenses: {
    housing: '',
    food: '',
    car: '',
    insurance: '',
    education: '',
    entertainment: '',
    travel: '',
    healthcare: '',
    otherExpenses: '',
  },
  settings: {
    annualReturn: 7,
    pensionReturn: 6,
    propertyAppreciation: 3,
    inflationRate: 3,
    swrPercent: 4,
    targetMonthlyExpensesRetirement: '',
  },
};

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    // Deep merge with defaults to handle new fields
    return {
      assets: { ...defaultState.assets, ...parsed.assets },
      liabilities: { ...defaultState.liabilities, ...parsed.liabilities },
      income: { ...defaultState.income, ...parsed.income },
      expenses: { ...defaultState.expenses, ...parsed.expenses },
      settings: { ...defaultState.settings, ...parsed.settings },
    };
  } catch {
    return defaultState;
  }
}

export function useFinancialStore() {
  const [data, setData] = useState(loadFromStorage);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const updateSection = useCallback((section, updates) => {
    setData(prev => ({
      ...prev,
      [section]: { ...prev[section], ...updates },
    }));
  }, []);

  const resetAll = useCallback(() => {
    setData(defaultState);
  }, []);

  return { data, updateSection, resetAll };
}
