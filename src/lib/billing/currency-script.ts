// GL-2: before the first paint, guess the visitor's currency from the browser's time zone, so a visitor abroad never
// sees a flash of rupee prices. Only a guess for display: /api/billing/currency answers from the visitor's country,
// and the order is always priced on the server. Pure string, so the layout can inline it and tests can run it.
export const CURRENCY_SCRIPT = `(function(){try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone;if(z!=="Asia/Kolkata"&&z!=="Asia/Calcutta")document.documentElement.dataset.cur="USD"}catch(e){}})()`;
