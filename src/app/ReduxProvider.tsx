"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "@/src/redux/store";
import { getPersistedCurrency, hydrateSelectedCurrency } from "@/src/redux/reducers/currencySlice";

const CurrencyHydrator = () => {
  useEffect(() => {
    const persisted = getPersistedCurrency();
    if (persisted) store.dispatch(hydrateSelectedCurrency(persisted));
  }, []);

  return null;
};

const ReduxProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <Provider store={store}>
      <CurrencyHydrator />
      {children}
    </Provider>
  );
};

export default ReduxProvider;
