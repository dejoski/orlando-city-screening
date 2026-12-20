# Orlando City Screening

[Live site](https://orlandocityscreening.top/) · [Production source](https://github.com/dejoski/orlando-city-screening/tree/main) · [Project references](https://orlandocityscreening.top/projects/)

The production build, tests and release instructions live on **main**. This branch contains an earlier implementation.

## Comparing repair prices

The [Orlando panel price tracker](https://orlandocityscreening.top/pool-screen-price-tracker/) applies each contractor’s published minimum to the entire visit. To reproduce a comparison, [download the dated CSV](https://orlandocityscreening.top/assets/orlando-panel-prices.csv) and group rows by observation date. Compare the same panel positions and counts across companies.

### Does combining two repairs change the bill?

For one standard side panel and one roof panel, the December 20, 2026 snapshot gives these illustrative totals in USD.

| Published schedule | Side only | Roof only | Two separate visits | One visit | Difference |
| --- | ---: | ---: | ---: | ---: | ---: |
| Affordable Screen Guy | $95 | $95 | $190 | $130 | $60 |
| FullScreenFix (starting rates) | $160 | $160 | $320 | $160 | $160 |
| Southern Construction | $165 | $195 | $360 | $360 | $0 |

For each visit, multiply counts by the corresponding panel rates, add them up, and take the greater of the subtotal and the applicable minimum. FullScreenFix specifies a minimum for one or two panels. The comparison assumes identical conditions on both visits. Mesh, height, access, tax and extra work can change the actual bill. These examples use other companies’ published schedules. Orlando City Screening prices a job separately.

[Check the two-panel example and the original sources](https://orlandocityscreening.top/pool-screen-price-tracker/#compare-2026-12-20-0-1-1)
