/**
 * Meta reports ad spend in the ad account's own currency, so the number is
 * never converted here — only labelled. An Indian ad account's 58.17 is
 * ₹58.17, and printing it as $58.17 read as a conversion that never happened.
 * Indian rupees use the en-IN locale so large amounts group as lakhs
 * (₹1,23,456), which is how Indian advertisers read them.
 */
const adCurrencyLocale = (currency: string) =>
  currency === "INR" ? "en-IN" : "en-US";

export const adCurrencySymbol = (currency = "USD") => {
  try {
    return (
      new Intl.NumberFormat(adCurrencyLocale(currency), {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
      })
        .formatToParts(0)
        .find((part) => part.type === "currency")?.value ?? currency
    );
  } catch {
    return currency;
  }
};

export const formatAdSpend = (
  amount: number | null | undefined,
  currency = "USD",
  decimals = 2
) => {
  const value = Number(amount) || 0;
  try {
    return new Intl.NumberFormat(adCurrencyLocale(currency), {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(decimals)}`;
  }
};

export const formatCurrencyValue = (
  amount: number,
  symbol: string,
  decimalNumber = 2,
  locale = "en-US"
) => {
  return `${symbol} ${new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimalNumber,
    maximumFractionDigits: decimalNumber,
  }).format(amount)}`;
};

/**
 * Payment gateway amounts live in the currency's minor unit — paise for
 * Razorpay, cents for Stripe — because that is what the gateways are handed
 * and what their webhooks return. Every backend message divides by 100 before
 * showing a customer a price, so any UI reading `PaymentTransaction.amount`
 * must do the same or a ₹17,999 order reads as 1799900.
 */
export const formatMinorUnitAmount = (
  minorAmount: number | null | undefined,
  locale = "en-IN"
) => {
  const value = (Number(minorAmount) || 0) / 100;
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};
