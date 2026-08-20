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
