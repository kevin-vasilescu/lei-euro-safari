# Architecture

```mermaid
flowchart LR
  Page[Web page text] --> Content[content.js + dom.js]
  Content --> Core[core.js]
  Content <--> Storage[(storage.local)]
  Background[background.js + rates.js] --> Storage
  Background --> Feeds[ECB / BNR rate files]
  Popup[popup] --> Storage
  Options[options page] --> Storage
  App[macOS container app] -. hosts .-> Content
```

`core.js` is pure: no DOM, no browser APIs. `dom.js` walks text nodes and replaces matches with spans created through `createElement` and `textContent`. `content.js` reads settings and the rate from `storage.local` and re-runs when they change. `background.js` refreshes the rate at install, startup, hourly through an alarm, and on request from the popup.
