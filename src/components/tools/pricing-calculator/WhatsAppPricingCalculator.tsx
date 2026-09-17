"use client";

import React, { useState, useEffect } from "react";
import { Info } from "lucide-react";
import { Button } from "@/src/elements/ui/button";

// Removed Plans

// Meta API Rates (0% Markup - India)
// From 1 Oct 2026 Meta bills service replies at the utility rate for the market,
// so service has no rate of its own here — it reads Utility.
const RATES = {
  India: {
    Marketing: 0.881,
    Utility: 0.119,
    Authentication: 0.119,
    currency: "₹",
  },
  US: {
    Marketing: 0.025,
    Utility: 0.015,
    Authentication: 0.014,
    currency: "$",
  },
};

type CountryKey = keyof typeof RATES;

const WhatsAppPricingCalculator = () => {
  const [selectedCountry, setSelectedCountry] = useState<CountryKey>("India");
  const [marketingMsgs, setMarketingMsgs] = useState(0);
  const [utilityMsgs, setUtilityMsgs] = useState(0);
  const [authMsgs, setAuthMsgs] = useState(0);
  const [serviceMsgs, setServiceMsgs] = useState(0);

  const [totalCost, setTotalCost] = useState(0);
  const [messageCost, setMessageCost] = useState(0);

  useEffect(() => {
    // Calculate Message Costs
    const rate = RATES[selectedCountry];
    const mCost = marketingMsgs * rate.Marketing;
    const uCost = utilityMsgs * rate.Utility;
    const aCost = authMsgs * rate.Authentication;
    const sCost = serviceMsgs * rate.Utility;
    const totalMsgCost = mCost + uCost + aCost + sCost;
    setMessageCost(totalMsgCost);

    // Total
    setTotalCost(totalMsgCost);
  }, [selectedCountry, marketingMsgs, utilityMsgs, authMsgs, serviceMsgs]);

  const currencySymbol = RATES[selectedCountry].currency;

  const handleSliderChange = (setter: React.Dispatch<React.SetStateAction<number>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setter(Number(e.target.value));
  };

  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<number>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "") setter(0);
    else setter(parseInt(val.replace(/,/g, "")) || 0);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8 space-y-16">
      {/* Header */}
      <div className="text-center space-y-4">
        <h2 className="text-sm font-bold text-primary bg-primary/10 inline-block px-4 py-1.5 rounded-full uppercase tracking-wider mb-2">
          0% Markup • Pay Exactly What Meta Charges
        </h2>
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900">
          FREE WhatsApp Business <span className="text-primary">Pricing Calculator</span>
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto text-lg">
          Calculate your estimated WhatsApp Business API usage costs. See exactly how Meta's per-message pricing works for different template categories.
        </p>
        <p className="text-slate-500 font-medium max-w-3xl mx-auto">
          Your real WhatsApp spend = per-message charges for your users' country and volume. From 1 October 2026 Meta also charges for service replies inside the 24-hour window, at the utility rate.
        </p>
      </div>

      {/* Calculator Grid */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Controls (Left Side) */}
        <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 space-y-8">
          
          {/* Controls */}

          {/* Country Selection */}
          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
              Your Users' Country <Info className="w-3.5 h-3.5 text-slate-400" />
            </label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value as CountryKey)}
              className="w-full p-3.5 rounded-lg border-2 border-slate-200 bg-white text-slate-800 font-medium focus:outline-none focus:border-primary transition-colors cursor-pointer"
            >
              <option value="India">India</option>
              <option value="US">United States / Canada</option>
            </select>
          </div>

          <div className="h-px bg-slate-200 w-full my-8"></div>

          {/* Messages Per Month */}
          <div className="space-y-8">
            <label className="text-xs font-bold text-slate-500 uppercase block mb-4">
              Messages Per Month
            </label>

            {/* Marketing */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-slate-800 flex items-center gap-2">
                    Marketing <Info className="w-3.5 h-3.5 text-slate-400" />
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">Promotions, offers, updates</p>
                </div>
                <div className="flex items-center">
                  <input
                    type="text"
                    value={marketingMsgs.toLocaleString()}
                    onChange={handleInputChange(setMarketingMsgs)}
                    className="w-24 text-right p-2 border border-slate-200 rounded-md font-bold text-slate-700 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100000"
                step="1000"
                value={marketingMsgs}
                onChange={handleSliderChange(setMarketingMsgs)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <p className="text-xs font-semibold text-primary">
                Cost: {currencySymbol}{(marketingMsgs * RATES[selectedCountry].Marketing).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
              </p>
            </div>

            {/* Utility */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-slate-800 flex items-center gap-2">
                    Utility <Info className="w-3.5 h-3.5 text-slate-400" />
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">Order, delivery, reminders</p>
                </div>
                <div className="flex items-center">
                  <input
                    type="text"
                    value={utilityMsgs.toLocaleString()}
                    onChange={handleInputChange(setUtilityMsgs)}
                    className="w-24 text-right p-2 border border-slate-200 rounded-md font-bold text-slate-700 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100000"
                step="1000"
                value={utilityMsgs}
                onChange={handleSliderChange(setUtilityMsgs)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <p className="text-xs font-semibold text-primary">
                Cost: {currencySymbol}{(utilityMsgs * RATES[selectedCountry].Utility).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
              </p>
            </div>

            {/* Authentication */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-slate-800 flex items-center gap-2">
                    Authentication <Info className="w-3.5 h-3.5 text-slate-400" />
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">OTPs, verification</p>
                </div>
                <div className="flex items-center">
                  <input
                    type="text"
                    value={authMsgs.toLocaleString()}
                    onChange={handleInputChange(setAuthMsgs)}
                    className="w-24 text-right p-2 border border-slate-200 rounded-md font-bold text-slate-700 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100000"
                step="1000"
                value={authMsgs}
                onChange={handleSliderChange(setAuthMsgs)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <p className="text-xs font-semibold text-primary">
                Cost: {currencySymbol}{(authMsgs * RATES[selectedCountry].Authentication).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
              </p>
            </div>

            {/* Service */}
            <div className="space-y-3 sm:space-y-4">
              <div className="flex justify-between items-center gap-2">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm sm:text-base flex items-center gap-2">
                    Service <Info className="w-3.5 h-3.5 text-slate-400" />
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">Replies to customers within 24 hours (charged from 1 Oct 2026)</p>
                </div>
                <div className="flex items-center shrink-0">
                  <input
                    type="text"
                    value={serviceMsgs.toLocaleString()}
                    onChange={handleInputChange(setServiceMsgs)}
                    className="w-20 sm:w-24 text-right p-1.5 sm:p-2 text-sm sm:text-base border border-slate-200 rounded-md font-bold text-slate-700 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100000"
                step="1000"
                value={serviceMsgs}
                onChange={handleSliderChange(setServiceMsgs)}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <p className="text-xs font-semibold text-primary">
                Cost: {currencySymbol}{(serviceMsgs * RATES[selectedCountry].Utility).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
              </p>
            </div>

          </div>
        </div>

        {/* Results (Right Side) */}
        <div className="lg:col-span-5 bg-emerald-50/50 rounded-2xl border-2 border-primary/20 p-6 md:p-8 sticky top-24">
          <h3 className="text-xs font-bold text-slate-500 uppercase mb-2">Estimated Monthly Cost</h3>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-4xl font-black text-slate-900">{currencySymbol}{totalCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
          </div>
          <p className="text-sm text-slate-500 mb-6">per month</p>
          
          <div className="bg-white/60 rounded-xl p-4 mb-8">
            <p className="text-xs font-bold text-primary leading-relaxed">
              Includes Wapzio 0% markup policy! You pay exactly the official Meta prices for WhatsApp messages.
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center font-bold text-slate-800">
              <span>WhatsApp messages</span>
              <span>{currencySymbol}{messageCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
            </div>
            
            <div className="space-y-2 pl-4 border-l-2 border-slate-200 mt-4">
              <div className="flex justify-between items-center text-sm text-slate-500">
                <span>Marketing • {marketingMsgs.toLocaleString()} msgs</span>
                <span>{currencySymbol}{(marketingMsgs * RATES[selectedCountry].Marketing).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between items-center text-sm text-slate-500">
                <span>Utility • {utilityMsgs.toLocaleString()} msgs</span>
                <span>{currencySymbol}{(utilityMsgs * RATES[selectedCountry].Utility).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between items-center text-sm text-slate-500">
                <span>Authentication • {authMsgs.toLocaleString()} msgs</span>
                <span>{currencySymbol}{(authMsgs * RATES[selectedCountry].Authentication).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>
              <div className="flex justify-between items-center text-xs sm:text-sm text-slate-500">
                <span>Service • {serviceMsgs.toLocaleString()} msgs</span>
                <span className="font-medium text-slate-700">{currencySymbol}{(serviceMsgs * RATES[selectedCountry].Utility).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-4 mb-8 text-xs text-slate-500 leading-relaxed">
            Rates for {selectedCountry}: Marketing {currencySymbol}{RATES[selectedCountry].Marketing.toLocaleString(undefined, {minimumFractionDigits: 3, maximumFractionDigits: 3})}, Utility, Authentication & Service {currencySymbol}{RATES[selectedCountry].Utility.toLocaleString(undefined, {minimumFractionDigits: 3, maximumFractionDigits: 3})} per message.
          </div>

          <Button className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/25 transition-all hover:scale-105 active:scale-95">
            Start Free Trial
          </Button>

          <p className="text-xs text-slate-400 mt-6 text-center leading-relaxed">
            All amounts exclude GST; a flat 18% GST applies for Indian (INR) users. This is an estimate; final message billing is via prepaid WhatsApp Conversation Credits at the live per-country rate. Service replies inside the 24-hour window are free until 30 September 2026 and charged at the utility rate from 1 October 2026.
          </p>
        </div>
      </div>

      {/* Message Categories Table */}
      <div className="pt-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-4">
            The <span className="text-primary">4 WhatsApp Message Categories:</span> Marketing, Utility, Authentication and Service
          </h2>
          <p className="text-slate-600 max-w-3xl mx-auto">
            Every WhatsApp Business API template is categorised into one of the 4 message categories. The category - and the nature of the message - determines the price of the message.
          </p>
        </div>
        
        <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm bg-white">
          <table className="w-full text-sm text-left text-slate-600">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-bold border-r border-slate-200">Feature</th>
                <th className="px-6 py-4 font-bold text-center border-r border-slate-200 text-primary">Marketing<br/><span className="text-[10px] text-slate-500 font-normal normal-case">Promotions, offers, updates</span></th>
                <th className="px-6 py-4 font-bold text-center border-r border-slate-200 text-blue-600">Utility<br/><span className="text-[10px] text-slate-500 font-normal normal-case">Order, delivery, reminders</span></th>
                <th className="px-6 py-4 font-bold text-center border-r border-slate-200 text-purple-600">Authentication<br/><span className="text-[10px] text-slate-500 font-normal normal-case">OTPs, verification</span></th>
                <th className="px-6 py-4 font-bold text-center text-emerald-600">Service<br/><span className="text-[10px] text-slate-500 font-normal normal-case">Customer support replies</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              <tr>
                <td className="px-6 py-4 font-medium text-slate-900 border-r border-slate-200 bg-slate-50/50">Primary Purpose</td>
                <td className="px-6 py-4 text-center border-r border-slate-200">Promotions, sales, special offers, announcements</td>
                <td className="px-6 py-4 text-center border-r border-slate-200">Transaction updates, account updates, post-purchase notifications</td>
                <td className="px-6 py-4 text-center border-r border-slate-200">Verify user identity, secure account access</td>
                <td className="px-6 py-4 text-center">Resolve customer inquiries, provide support within 24h</td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-medium text-slate-900 border-r border-slate-200 bg-slate-50/50">Template Required?</td>
                <td className="px-6 py-4 text-center border-r border-slate-200 font-bold text-slate-800">Yes</td>
                <td className="px-6 py-4 text-center border-r border-slate-200 font-bold text-slate-800">Yes</td>
                <td className="px-6 py-4 text-center border-r border-slate-200 font-bold text-slate-800">Yes</td>
                <td className="px-6 py-4 text-center font-bold text-slate-800">No (Free-form text allowed)</td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-medium text-slate-900 border-r border-slate-200 bg-slate-50/50">Opt-in Required?</td>
                <td className="px-6 py-4 text-center border-r border-slate-200">Strictly required</td>
                <td className="px-6 py-4 text-center border-r border-slate-200">Required</td>
                <td className="px-6 py-4 text-center border-r border-slate-200">Required</td>
                <td className="px-6 py-4 text-center">User initiates conversation</td>
              </tr>
              <tr>
                <td className="px-6 py-4 font-medium text-slate-900 border-r border-slate-200 bg-slate-50/50">Pricing Level</td>
                <td className="px-6 py-4 text-center border-r border-slate-200 font-bold text-red-500">Highest</td>
                <td className="px-6 py-4 text-center border-r border-slate-200 font-bold text-orange-500">Medium</td>
                <td className="px-6 py-4 text-center border-r border-slate-200 font-bold text-yellow-600">Medium</td>
                <td className="px-6 py-4 text-center font-bold text-orange-500">Same as Utility (from 1 Oct 2026)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ Section */}
      <div className="pt-12 pb-24">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-4">FAQ</h2>
          <p className="text-slate-600">Frequently asked questions about WhatsApp Business API Pricing</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <h4 className="font-bold text-slate-800 text-lg mb-2">Does Wapzio charge a markup on WhatsApp messages?</h4>
            <p className="text-slate-600">No! Unlike other platforms, Wapzio has a strict 0% markup policy. You pay exactly what Meta charges for the official WhatsApp Business API. Your only cost to us is your monthly platform subscription.</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <h4 className="font-bold text-slate-800 text-lg mb-2">What is the 24-hour service window?</h4>
            <p className="text-slate-600">When a customer sends a message to your business, a 24-hour customer service window opens. During this time, you can send free-form Service messages to the customer without needing a pre-approved template. These replies are free until 30 September 2026; from 1 October 2026 Meta charges each one at the utility rate for that country. Utility templates sent inside the window are charged from the same date.</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <h4 className="font-bold text-slate-800 text-lg mb-2">Are there any hidden costs?</h4>
            <p className="text-slate-600">No hidden costs. You only pay your Wapzio subscription and the official Meta per-message charges. Note that local taxes (like GST in India) may apply to your Meta wallet recharge.</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <h4 className="font-bold text-slate-800 text-lg mb-2">How do I pay for the WhatsApp messages?</h4>
            <p className="text-slate-600">You will add funds directly to your WhatsApp Business Account (WABA) wallet via the Meta Business Manager. Wapzio connects to your account, but you pay Meta directly for the messages.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppPricingCalculator;
