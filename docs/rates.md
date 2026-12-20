# Rates

Two public reference feeds are supported: the European Central Bank daily file and the Romanian National Bank (BNR) file. Both give RON per 1 EUR. They are published on working days, so a weekend page can show a rate dated several days earlier; a rate older than 5 calendar days is labelled stale in the popup.

Reference rates are not what you pay. Banks, cards and exchange offices apply spreads and fees, and VAT is separate. The extension refreshes when the stored rate is older than 6 hours, at install and startup, hourly through an alarm, and on demand, never more than once per 5 minutes unless you press Refresh. If a fetch fails, the previous rate stays and a short error is stored. With no stored rate, the bundled snapshot is used.
