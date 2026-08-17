"use client";

import React from "react";
import { formatCurrencyValue } from "@/src/utils/currencyValue";
import { useExchangeRate } from "@/src/hooks/useCurrencyConverter";

interface CurrencyValueProps {
  amount: number;
  fromCode: string;
  className?: string;
  fallbackSymbol?: string;
  /**
   * Overrides the currency's own decimal_number. Pass 0 where a clean headline
   * price is wanted (e.g. the landing pricing cards) without changing the
   * currency setting that invoices and billing rely on.
   */
  decimals?: number;
}

const CurrencyValue: React.FC<CurrencyValueProps> = ({ amount, fromCode, className, fallbackSymbol, decimals }) => {
  const { selectedCurrency, rate, isLoading } = useExchangeRate(fromCode);

  if (!selectedCurrency) {
    return <span className={className}>{formatCurrencyValue(amount, fallbackSymbol || "", decimals ?? 2)}</span>;
  }

  if (isLoading || rate === null) {
    return <span className="inline-block w-12 h-4 bg-slate-100 animate-pulse rounded-md align-middle" />;
  }

  const converted = amount * rate;

  return <span className={className}>{formatCurrencyValue(converted, selectedCurrency.symbol, decimals ?? selectedCurrency.decimal_number)}</span>;
};

export default CurrencyValue;
