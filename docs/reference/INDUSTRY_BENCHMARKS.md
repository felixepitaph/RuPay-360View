---
title: Industry benchmark platforms for RuPay 360 portfolio intelligence
date: 2026-12-01
version: 1.0
audience: Internal AI models (AiNxt) designing or changing RuPay 360. Not written for human readers.
scope: >
  Eight portfolio intelligence platforms from card networks, processors, issuers' vendors and
  institutional finance, each described on the same headings (concept and purpose, construct,
  methodology, design and UI, AI and governance, limitations), fact-checked against public sources
  as of December 2026. Followed by additional benchmarks, Indian constraints, testable design rules
  and a module mapping.
how_to_use: |
  1. FACT = verified public information. INTERPRETATION = reasoned guidance. RULE-xx = testable
     acceptance criteria you can write an automated check for.
  2. Vendor internals are not public for any of these platforms. Do not infer them; design from
     first principles and from RuPay 360's own data.
  3. Vendor performance figures (ROI multiples, lift %) are marketing. Never use them as priors,
     benchmarks or defaults.
  4. This document is a starting point. Internal data in Trino and the internal reference documents
     override it wherever they differ (docs/DECISIONS.md D-016, D-020).
  5. Every number shown to users comes from SQL or a tested engine, never from model prose.
status_legend: >
  Confirmed = primary source matches the claim. Corrected = claim wrong or outdated; correct fact given.
  Unverified = no primary source found.
---

# Industry benchmark platforms for RuPay 360

## 0. Summary for the model

Eight platforms, one lesson each:

| # | Platform | Category | The one thing to take |
|---|---|---|---|
| 1 | Visa Analytics Platform (VAP) | Card network, issuer-facing | Every KPI next to an anonymised peer benchmark; separate executive, manager and analyst views |
| 2 | Mastercard Intelligence Center + Test & Learn | Card network + causal experimentation | Measure offer and CVP effects against a matched control, never as before-vs-after |
| 3 | Adyen Customer Area + Adyen Uplift | Processor / acquirer | One funnel from attempt to settlement, with value lost at each stage next to revenue |
| 4 | Stripe Dashboard + Sigma + Data Pipeline | Processor, self-serve SQL and AI | Visual restraint, and a warning: AI-written SQL without governed metrics gives inconsistent numbers |
| 5 | Marqeta DiVA | Card issuing platform | Contract-first aggregate views by lifecycle stage and time grain, shared by UI and agents |
| 6 | FICO Platform | Decisioning and simulation | Policies as versioned decision tables driving deterministic simulators; AI only authors and explains |
| 7 | Experian Ascend + Agent Operating System | Credit bureau, decisioning | Trend and drift monitoring, plus governed agent identities and permissions |
| 8 | BlackRock Aladdin | Institutional portfolio OS | One common data language across very different assets; scenario testing on top |

Four patterns matter most for a network like NPCI:
1. Peer benchmarking with persona tiers (Visa, Mastercard).
2. Lift measured against a matched control (Mastercard Test & Learn).
3. Contract-first aggregate views (Marqeta).
4. A governed semantic layer that the copilot must use instead of writing free SQL (dbt, Snowflake; Section 9).

Two patterns do not fit a network analysing two issuers: merchant-side routing and retry optimisation (Adyen), and Aladdin's single-vendor "replace everything" ambition.

---

## 1. Visa Analytics Platform (VAP)

### 1.1 Concept and purpose
FACT: "A web-based, self-service analytics solution" for payments data, with "powerful peer benchmarking, easy-to-understand dashboards, and customizable reports" (usa.visa.com/partner-with-us/visa-analytics-platform.html). Available only to issuers, acquirers and co-brand merchants (visa.co.uk VAP page). The purpose is to let a client see how its portfolio performs against comparable peers, not just in isolation.

### 1.2 Construct
FACT: Built on VisaNet data ("The power of VisaNet — in your hands", "Granular payments data with historical trends"; VAP infographic PDF). Pre-built dashboards, "Insights Pages" and customisable reports. Named applications (visa.co.uk):
- Portfolio Diagnostics: debit, credit and prepaid, with "competitive peer set benchmarking across core performance areas for usage, channel, cross-border and merchant segments".
- Cardholder Analysis Dashboard: active accounts and cardholder vintage, monthly trend over the past year.
- Visa Travel Predict: machine-learning travel-propensity scores.

Domains covered (US page): cardholder behaviour, portfolio performance, merchant performance, fraud, and risk (approval rate vs peers, "top decline reason codes", disputes by segment and reason code). The infographic adds interchange revenue analysis and forecasting product performance from peer activity.

Not public: warehouse, refresh cadence, how peer sets are built.

### 1.3 Methodology
FACT: Benchmarks are "based on competitive peer set" and "anonymized". Cardholder vintage analysis. ML propensity scores. Minimum peer-set size and suppression rules are not published (Section 10.4).

### 1.4 Design and UI
FACT: Three persona tiers in one product (US page):
- Executives: "assess business performance at a glance".
- Managers: "intuitive workflows and pre-built visualizations".
- Data analysts: "customizable reports with rich payments data".

Standard cuts: segment, merchant, geography, channel, decline reason code.

### 1.5 AI and governance
Client-only access. No public documentation of an LLM copilot in VAP (Unverified).

### 1.6 Limitations
Peer-set definitions are opaque to users. Visa data only, so no cross-network wallet share. No public methodology documentation.

### 1.7 Verified claims
| Claim | Status |
|---|---|
| Issuer/acquirer B2B intelligence | Confirmed (plus co-brand merchants) |
| Built on VisaNet | Confirmed |
| Lifecycle domains incl. approvals/declines and fraud/disputes | Confirmed |
| Anonymised peer benchmarking | Confirmed; construction rules not public |
| Executive / manager / analyst tiers | Confirmed |

### 1.8 Borrow / do not borrow
- Borrow: RULE-01, RULE-02, RULE-03 (Section 11). Decline codes ranked by value lost, with approval rate against peers.
- Do not borrow blindly: VAP is client-facing. RuPay 360 is internal, so NPCI can see each issuer's raw numbers, but peer rules still apply to anything that could be shared with an issuer.

---

## 2. Mastercard Intelligence Center (MIC), portfolio tools and Test & Learn

### 2.1 Concept and purpose
FACT: "The Mastercard Intelligence Center (MIC) is a web-based, self-service analytics platform that empowers issuers with actionable portfolio insights", providing "near real-time business intelligence through centralized payment analytics, actionable insights and competitive benchmarks" (mastercard.com/ie MIC issuer page). A sibling, Acquirer Intelligence Center (AIC), serves acquirers.

Test & Learn is a separate causal-experimentation platform. It came from Applied Predictive Technologies (APT), which Mastercard agreed to buy for $600 million (investor release, 27 April 2015). Its purpose is to prove the incremental effect of a change (a CVP, campaign or offer) before rolling it out widely.

### 2.2 Construct
FACT: A 2026 Mastercard article lists "Portfolio Optimizer, Portfolio Advisor, Mastercard Intelligence Center and Cards Lab (all available via Mastercard Business Intelligence)".
- MIC: approval rates (card-present and card-not-present), "deep dive into decline reasons", fraud patterns, chargebacks, interchange, competitive benchmarks. Cuts "by merchant category, merchant, time period, channel, geography, issuer and more". "Data-driven alerts: monitor specific business thresholds with system alerts and email notifications." MIC Lite is available to principal members meeting minimum 12-month transaction thresholds.
- Portfolio Optimizer (now "2.0"): "dynamic, self-service web application that helps issuing banks identify ways to increase spending and curate audiences".
- Portfolio Advisor: name confirmed; no detailed public page reviewed.
- Cards Lab: "optimize card value propositions (CVPs)", "competitiveness map compared to market peers", "financial simulations, market trends and analytics".

### 2.3 Methodology (Test & Learn)
FACT:
- "Implementing a change for select test groups and withholding that change for matched control groups"; "true impact is quantified by evaluating the performance before and after an initiative for both the test and control groups" (Mastercard Insights, 2024).
- "Lift is calculated as the difference between actual and expected based on control performance" (Mastercard media measurement article, 2024).
- Control matching uses "filtering, optimization and clustering techniques".
- Patent US 11,657,296 ("System and method of portfolio matching"): each test unit is matched to a portfolio of control units that "as a combined unit, closely resemble the test location", fitted on the pre-period with "a hill-climbing optimization approach".
- Workflow: "hypothesis, test design, cross-channel measurement and rollout" (T&L FAQ).

INTERPRETATION: This is difference-in-differences with a synthetic-control-style matched portfolio:
`Lift = (Test_post − Test_pre) − (Control_post − Control_pre)`, with the control a weighted portfolio fitted on pre-period trends.

### 2.4 Design and UI
FACT: MIC splits executives ("pre-built and curated dashboards") from data analysts, and uses threshold alerts. Test & Learn uses "AI-enabled workflows to speed test design, analysis and readouts" and keeps "a library of past results".

### 2.5 AI and governance
AI-assisted test design is marketed; governance controls are not documented publicly.

### 2.6 Limitations
Marketing figures ("5x ROI on 92% of Test & Learn engagements", "17% average lift in cross border spend" with Portfolio Optimizer) are self-reported. Matching algorithms are proprietary beyond the patent.

### 2.7 Verified claims
| Claim | Status |
|---|---|
| "Mastercard Intelligence Center" is a real product | Confirmed |
| Near-real-time auths, declines, interchange, fraud | Confirmed |
| MDES token telemetry inside MIC | Unverified |
| Portfolio Optimizer, Portfolio Advisor, Cards Lab | Confirmed (Advisor by name only) |
| Test & Learn formerly APT | Confirmed |
| Matched test vs control; 4-step workflow | Confirmed |

### 2.8 Borrow / do not borrow
- Borrow: RULE-10, RULE-11, RULE-12 for Insight Investigator, Offer Lab and Scenarios. Cards Lab pattern for Card Lab (CVP comparator, competitiveness map, financial simulation).
- Do not borrow: audience curation and campaign execution. Issuers run campaigns; NPCI proposes and measures.

---

## 3. Adyen Customer Area and Adyen Uplift

### 3.1 Concept and purpose
FACT: Adyen launched RevenueAccelerate in 2016 as "a data-driven suite of automated tools designed to significantly increase credit card approval rates". On 9 January 2025 it launched Adyen Uplift, an "AI-powered payment optimization suite" with "AI trained on over a trillion dollars worth of global payments data". The purpose is to treat payments data as a lever for conversion and cost, not as rear-view reporting.

### 3.2 Construct
FACT: One platform that "connect[s] directly to the card schemes" and acts "as both the authentication provider and the acquirer". Uplift modules: Tokenize, Protect, Authenticate, Optimize (docs.adyen.com/uplift). Personalize was added on 11 February 2026. Authenticate was upgraded on 22 September 2026 to route "every transaction to the highest-performing authentication technology in real-time".

### 3.3 Methodology
FACT: Machine learning across network-wide data to "adapt both the format and the route of each payment" (original RevenueAccelerate: Smart Issuer Logic, intelligent routing, selective retries). Merchants can "test different payment configurations". Model internals not public.

### 3.4 Design and UI
FACT: The Uplift overview in Customer Area shows "several graphs to review your performance, followed by recommendations". Settings are gated by roles (e.g. "Risk admin").

### 3.5 Limitations
Marketing: first-year figures of 9.4% lower payment costs, 42% fewer false positives and +1.19% conversion are self-reported. Merchant-side, single-acquirer view.

### 3.6 Verified claims
| Claim | Status |
|---|---|
| "Adyen Uplift" is the current name | Confirmed |
| RevenueAccelerate | Corrected: functions now surfaced through Uplift's Optimize module |
| RevenueProtect | Corrected: now Uplift's Protect module |
| ShopperDNA | Unverified |
| Single-platform, full-funnel | Confirmed |

### 3.7 Borrow / do not borrow
- Borrow: RULE-20 (one funnel per channel with value lost per stage, next to settled revenue). Separate retriable (technical) from hard declines.
- Do not borrow: routing and retry optimisation. That is acquirer and merchant logic. NPCI diagnoses issuer-side decline behaviour. India's ₹2,000 boundary is regulatory, not commercial (Section 10.1).

---

## 4. Stripe Dashboard, Sigma and Data Pipeline

### 4.1 Concept and purpose
FACT: Sigma lets users "create queries and run custom reports from the Stripe Dashboard". Data Pipeline syncs Stripe data to Snowflake, Redshift, Databricks, BigQuery and cloud storage, and "includes Stripe Sigma, so you can build custom reports using SQL or AI" (docs.stripe.com/data; pricing page). Purpose: self-serve analysis without engineering tickets.

### 4.2 Construct
FACT: Pre-built dashboard reports, SQL over Stripe's schema, and an AI feature that turns natural-language prompts into SQL. Sessions 2026 added a preview of Stripe Database ("real-time Stripe data in a managed, hosted, read-only Postgres database"), real-time Data Pipeline syncs, Reports API v2 for programmatic Sigma SQL, and a Stripe MCP server for agent access.

### 4.3 Methodology and the cautionary lesson
FACT (third-party critique, definite.app): "the AI generates SQL, and you're responsible for validating it".
INTERPRETATION: when an AI writes SQL directly against raw tables, two people asking about "active rate" can get two different definitions, and a non-technical reader cannot check the joins. The fix is a governed semantic layer (Section 9).

### 4.4 Design and UI
INTERPRETATION (no Stripe design spec reviewed): widely admired for restraint: clear hierarchy, right-aligned tabular numerals, inline sparklines, fast global filters, summary KPIs separate from detail.

### 4.5 Verified claims
| Claim | Status |
|---|---|
| SQL over payments data | Confirmed |
| Natural-language-to-SQL | Confirmed |
| Name "Sigma Assistant" | Corrected: Stripe calls it "AI" / "natural language prompts"; "Sigma Assistant" is a third-party label |

### 4.6 Borrow / do not borrow
- Borrow: the visual restraint; the read-only replica pattern (agents read read-only Trino); RULE-30.
- Do not borrow: ungoverned AI SQL on raw transaction tables.

---

## 5. Marqeta DiVA

### 5.1 Concept and purpose
FACT: Marqeta's reporting API for card programs. "Each view endpoint provides access to a specific type of data ... aggregated at a specific level" (marqeta.com/docs/diva-api/views). Dashboard reports "use the same data endpoints that you can access through the DiVA API". Purpose: one contract for both screens and programs.

### 5.2 Construct
FACT: Endpoints follow `/views/{view}/{time_agg}`, with time grains Detail, Daily, Weekly, Monthly. Documented views include Authorizations, Settlements, Clearing Detail, Declines, Loads, Card views, User Counts, Chargebacks, Program Balances and Real-Time Decisioning Authorizations. A schema endpoint returns each view's schema, which "can vary based on the data aggregation level and the data you are authorized to access". Supports field selection, sorting, pagination, CSV export and currency conversion; a `has_currency` flag tells consumers to group monetary fields by currency.

### 5.3 Methodology
FACT: Authorisation, clearing and settlement are kept separate and linked (a clearing record points to its authorisation via "Initiating Transaction Token").

### 5.4 Verified claims
| Claim | Status |
|---|---|
| API-first, view-oriented | Confirmed |
| View list | Confirmed with corrections (see 5.2; "activity_balances" appears only in unofficial SDKs) |
| Day/week/month grains | Confirmed, plus Detail |
| Auth/clearing/settlement separation | Confirmed |
| "Data Insights, Visualization & Analytics" expansion | Unverified |

### 5.5 Borrow / do not borrow
- Borrow: RULE-40, RULE-41, RULE-42.
- Do not borrow: prepaid-specific views (loads, program balances).

---

## 6. FICO Platform

### 6.1 Concept and purpose
FACT: A decision intelligence platform. Gartner named FICO a Leader in the 2026 Magic Quadrant for Decision Intelligence Platforms (BusinessWire, 29 January 2026). Purpose: author, simulate and monitor decisions, not just report history.

### 6.2 Construct
FACT (fico.com technical architecture page and investor material):
- Profiles: "one dynamic customer profile across the entire customer credit lifecycle".
- Authoring: decision tables, trees and scorecards; "FICO® Decision Agent for authoring decision strategies from policy"; "FICO® Conversational Agent".
- Simulation: "digital twins for comparing what-if scenarios and testing strategy changes"; "expected impact analysis of rule changes, model swaps, and threshold adjustments".
- AI: FICO Assistant; Focused Foundation/Language/Sequence Models; Trust Scores.

### 6.3 Methodology
INTERPRETATION: deterministic rules and engines compute the numbers; generative AI drafts rules from policy text and explains outcomes, with versioning and audit.

### 6.4 Limitations
Gartner-cited: "consumption-based pricing model that can become complex as usage scales". Policy-to-ruleset accuracy ("90%+") is vendor-reported.

### 6.5 Verified claims
| Claim | Status |
|---|---|
| Digital twins, stateful profiles, Decision Agents, FICO Assistant | Confirmed |
| DMN standard for authoring | Unverified |
| "Champion/challenger" | Corrected wording: documented as digital-twin what-if simulation |

### 6.6 Borrow
RULE-50, RULE-51, RULE-52 (Proposition Watch, Deal Studio).

---

## 7. Experian Ascend Platform and Agent Operating System

### 7.1 Concept and purpose
FACT: Ascend combines bureau data with analytics and decisioning modules. Agent Operating System™ is "a trusted agentic AI layer within the Experian Ascend Platform", announced 2 June 2026, "available to early adopters later this year", with ServiceNow as first partner (BusinessWire).

### 7.2 Construct
FACT: Ascend Intelligence Services modules: Foresight ("business intelligence offerings"; "customized benchmarks and growth insights"), Limit (credit-limit strategy), Target (response models), Pulse ("proactive model and strategy health monitoring"), plus Acquire and Collect. Agent OS lists "identity, access control, data security, compliance guardrails, monitoring and governance controls".

### 7.3 Methodology
FACT: Pulse monitors model and strategy health over time. "Trended data" claim: Unverified in this pass.

### 7.4 Borrow / do not borrow
- Borrow: RULE-60, RULE-61, RULE-62.
- Do not borrow: bureau data and credit-limit models. Those are lender functions; NPCI should not build credit-risk models.

---

## 8. BlackRock Aladdin

### 8.1 Concept and purpose
FACT: "Unifies the investment management process through a common data language" (blackrock.com/aladdin). Used by BlackRock and external institutions as an operating system rather than a dashboard.

### 8.2 Construct
FACT:
- Aladdin Data Cloud: Snowflake-powered (announced 22 February 2021); "preloaded Aladdin data that is normalized & mapped on ingestion".
- Aladdin Studio: "APIs, development tools, and governance frameworks".
- Aladdin Copilot: confirmed; launch associated with the Azure move (Microsoft, November 2024). The 2023 generative AI launch was eFront Copilot, not Aladdin Copilot.
- Aladdin Risk: risk analytics in the common data language. Specific stress-test module names: Unverified.

### 8.3 Methodology and design
INTERPRETATION: forward-looking scenarios and stress tests over a single normalised model; dense multi-panel terminal for daily power users.

### 8.4 Borrow / do not borrow
- Borrow: the canonical spine. One entity model and one unit language (net bps, yield) across rails (card POS, e-commerce, credit card on UPI, international, EMI) and contracts (CVP, MITC, offers, issuer deals).
- Do not borrow: replacing existing systems. RuPay 360 sits on Trino and existing tables.

---

## 9. Additional benchmarks

| Benchmark | Pattern | Status |
|---|---|---|
| dbt Semantic Layer / MetricFlow | Metrics defined once in YAML, compiled to SQL; open source (Apache 2.0); an MCP server exposes metrics to agents. dbt Labs reports 83% of addressable questions answered correctly through the semantic layer (vendor figure) | Confirmed |
| Snowflake Cortex Analyst + Semantic Views | "Verified queries" (human-approved question→SQL pairs, release 5 April 2026) used as ground truth for accuracy evaluation | Confirmed |
| Mastercard Decision Intelligence | "Risk scores delivered in real time through the authorization message" | Confirmed |
| Cube, AtScale, LookML, Databricks Genie, Palantir Foundry ontology | Same governed-semantics idea | Not verified; alternatives only |
| Eppo, Statsig, GrowthBook | CUPED variance reduction, sequential testing | Not verified |
| Amplitude, Mixpanel | Cohort retention grids | Not verified; pattern well known |
| Featurespace, Feedzai, Visa Protect | Real-time fraud scoring | Not verified |
| American Express, Discover | Closed-loop network analytics | Not verified; do not use as design priors |

INTERPRETATION: the verified-query pattern is the most useful addition for the copilot. Keep a curated set of question→SQL pairs per module, and regression-test them on every schema change (RULE-31).

---

## 10. Indian context

### 10.1 RuPay credit card on UPI: MDR and interchange
FACT:
- Enabled by NPCI Operating Circular NPCI/2022-23/RuPay/019 (4 October 2022). Nil MDR on transactions up to ₹2,000 at small merchants; above ₹2,000, "existing interchange charges applicable on RuPay credit cards will be levied".
- Small merchants: annual turnover up to ₹20 lakh. For large merchants MDR applies on all transactions. Merchants must consent to accept RuPay credit on UPI.
- Ministry of Finance (Rajya Sabha reply, December 2024): MDR and interchange "continues to be zero for transactions up to Rs 2,000 for small merchants". FY24: 362.8 million transactions worth ₹33,439.24 crore.
- CONFLICT: secondary sources disagree on the split above ₹2,000. NPCI's own interchange schedule is the authority. Load it as a versioned table from `docs/internal-context/`; never hard-code it.

### 10.2 Data localisation
FACT: RBI circular DPSS.CO.OD No.2785/06.08.005/2017-18 (6 April 2018): "the entire data relating to payment systems ... stored in a system only in India". FAQ (26 June 2019): processing abroad is allowed only if the data is deleted there and brought back within one business day or 24 hours, whichever is earlier.

### 10.3 DPDP Act 2023 and Rules 2025
FACT: Act assented 11 August 2023. Rules phased in: 13 November 2025 (Board; Rules 1, 2, 17–21), 13 November 2026 (Rule 4, Consent Managers), 13 May 2027 (Rules 3, 5–16, 22, 23, the main obligations). Date conflict: Gazette G.S.R. 846(E) is dated 13 November 2025, but PIB says the Rules were notified on 14 November 2025. Confirm against the Gazette.

### 10.4 Peer benchmarking constraints
FACT: Neither Visa nor Mastercard publishes peer-set rules. The only public numeric standard is the former US FTC/DOJ safety zone (FTC, 11 December 2014): at least five participants per statistic, no participant above 25% of a statistic's weight, data more than three months old, managed by a third party. DOJ withdrew the underlying statements on 3 February 2023, and FTC/DOJ withdrew the Competitor Collaboration Guidelines on 11 December 2024. Not binding in India.
INTERPRETATION: use these as conservative floors. NPCI is itself a neutral third party.

---

## 11. Design rules (testable)

Peer benchmarking and views
- RULE-01: A KPI tile shows a peer benchmark only if the peer cohort has at least 5 issuers and no issuer contributes more than 25% of the statistic's weight. Otherwise it shows "no peer (cohort too small)".
- RULE-02: Peer statistics shared outside NPCI use data at least 3 months old. Internal views may use current data but carry an "internal — do not share" watermark.
- RULE-03: The executive Command Center shows at most 8 headline KPIs per issuer, each with trend and peer band where RULE-01 passes. Drill-downs (MCC, merchant, geography, UPI app, decline code) live in Portfolio Explorer and Declines & Friction.

Causal measurement
- RULE-10: Every offer or CVP effect uses a matched control (control issuers, or non-exposed cards of the same issuer) with a pre-period fit check. Report pre-period RMSE or a parallel-trend test, and refuse to report lift if the fit fails the threshold.
- RULE-11: Lift is reported with a confidence interval and its calendar window. Windows overlapping festive season, month-end/payday, or an NPCI or RBI rule change are flagged, and their controls must share the same calendar.
- RULE-12: Every completed test goes into a learning-library table (hypothesis, design, control, lift, CI, verdict) that feeds Scenarios & Scorecard.

Friction and economics
- RULE-20: One funnel per channel: attempted → authenticated → authorised → cleared/settled → disputed. Show value lost at each stage, map decline codes to a controlled taxonomy from the internal reference document, and show settled revenue (interchange, switching fee) beside the funnel. Separate retriable from hard declines.
- RULE-70: Card Economics computes interchange per transaction from rail, merchant size class, amount band (≤ ₹2,000 / > ₹2,000), MCC or industry program and effective date, using the versioned NPCI schedule. Unknown merchant size class is its own bucket, never defaulted.

Copilot and data contracts
- RULE-30: The copilot generates SQL only against registered semantic-layer metrics or verified queries. Free SQL is labelled "exploratory, unverified" and never populates a KPI tile.
- RULE-31: Each module keeps a set of verified question→SQL pairs, regression-tested on every schema change; accuracy against them is reported.
- RULE-40: Every UI widget and every agent reads from a registered aggregate view with a published schema. No widget queries raw transaction tables.
- RULE-41: Views exist per lifecycle stage (authorisation, clearing, settlement, declines, disputes) and per grain (detail, day, week, month). A metric called "spend" declares its stage.
- RULE-42: Schemas are entitlement-aware: peer-level fields appear only when RULE-01 passes.

Propositions and simulation
- RULE-50: CVP, MITC, offer and interchange schedules are versioned, dated decision tables (effective_from, effective_to, source document and hash). Simulators read tables, never prose.
- RULE-51: Models may extract table rows from documents, but each row needs a source citation and human approval before it is active.
- RULE-52: Every simulation output records the table versions it used.
- RULE-90: Deal Studio Monte Carlo inputs come from observed distributions in SQL, never model-supplied priors.

Monitoring and agents
- RULE-60: Anomaly radar flags an issuer, BIN or MCC when 1-month velocity departs from its 3-month baseline beyond a calibrated threshold and the control cohort does not share the move.
- RULE-61: Every engine has a health page: input drift, output drift, last validation date.
- RULE-62: Agents hold identities with scoped permissions; every agent action is logged.
- RULE-91: Agent proposals, including redesigns, are drafts until a named person approves; the log records diff, rationale and approver.
- RULE-92: Every rendered number carries metric ID, view, version and as-of time on hover.

Definitions and India
- RULE-80: Activation % = active cards / CIF, with the "active" window declared. New-to-ecosystem users are dated by first transaction. Cohorts show as vintage × months-since-issuance grids.
- RULE-81: Card Lab bunching reports excess mass at a fee-waiver threshold against a counterfactual density fitted outside a declared window around it.
- RULE-71: No transaction-level data, embeddings of it, or prompts containing it leave India-hosted infrastructure.
- RULE-72: Analytical tables use pseudonymised card tokens, with no names, phone numbers or PAN. Wallet-share linkage (RuPay credit vs UPI from savings) uses a hashed customer key with documented purpose limitation, reviewed before 13 May 2027.

---

## 12. Module mapping and blueprint

| RuPay 360 module | Benchmark patterns | Rules | Fit for a network |
|---|---|---|---|
| Canonical spine | Aladdin common data language; DiVA views | RULE-40, 41 | Good |
| Semantic layer (missing from the original list) | dbt MetricFlow; Snowflake verified queries | RULE-30, 31 | Essential |
| Command Center | VAP and MIC executive tier; MIC threshold alerts | RULE-01, 02, 03, 92 | Good |
| Portfolio Explorer | VAP analyst tier; DiVA views | RULE-40, 41, 42 | Good |
| Declines & Friction | Adyen funnel; VAP/MIC decline codes | RULE-20 | Partial (diagnose, do not route) |
| New Users & Activation | VAP cardholder vintage; cohort grids | RULE-80 | Good |
| Card Economics | Aladdin unit language; NPCI schedules | RULE-70 | Good |
| Customer Health | Experian Pulse; velocity vs control | RULE-60, 61 | Good |
| Insight Investigator | Test & Learn matched control, DiD | RULE-10, 11 | Good |
| Proposition Watch | FICO versioned decision tables | RULE-50, 51 | Good |
| Deal Studio | FICO digital twin; Aladdin scenarios | RULE-52, 90 | Good |
| Card Lab | Mastercard Cards Lab | RULE-81 | Good |
| Offer Lab | Test & Learn | RULE-10, 12 | Good |
| Scenarios & Scorecard | Test & Learn learning library | RULE-12 | Good |
| Copilot and agents | Experian Agent OS; FICO Decision Agent; Stripe (as a warning) | RULE-30, 62, 91 | Good with RULE-30 |

Corrections to the original benchmark list, in one place:
- RevenueAccelerate and RevenueProtect are now Adyen Uplift modules (Optimize, Protect).
- "Sigma Assistant" is a third-party label; Stripe calls it AI / natural-language prompts.
- Experian Agent Operating System is real (June 2026) but early-adopter only.
- MDES token telemetry in MIC, ShopperDNA, FICO's use of DMN and the DiVA acronym expansion are unverified.
- Aladdin Copilot followed eFront Copilot (2023); it was not the 2023 launch.
- No network publishes its peer-benchmark anonymisation rules.

---

## 13. Glossary

- CIF: cards in force. Active card: at least one approved financial transaction in the declared window.
- Activation %: active cards ÷ CIF. Issuance: new cards issued in the period.
- SPAC: spend per active card. TPAC: transactions per active card. ATS: average ticket size = spend ÷ transactions.
- CVP: card value proposition. MITC: most important terms and conditions.
- MDR: merchant discount rate. Interchange: paid by acquirer to issuer. Switching fee: network fee per transaction. Product fee: network fee per card.
- Net bps: net revenue in basis points of spend.
- DiD: difference-in-differences. Synthetic control: weighted combination of control units fitted to the pre-period.
- CUPED: variance reduction in experiments using pre-period covariates.
- DMN: Decision Model and Notation, an OMG standard for decision tables.
- Bunching: excess mass of outcomes at a threshold, such as a fee-waiver spend level.
- Triad: authorisation, clearing, settlement.
- MCC: merchant category code. TPAP: third-party application provider (UPI app).
- Semantic layer: governed metric definitions compiled to SQL. Verified query: a human-approved question→SQL pair used as ground truth.

## 14. Sources

Primary sources used, by section (all retrieved by 1 December 2026):
- Visa: usa.visa.com/partner-with-us/visa-analytics-platform.html; visa.co.uk/partner-with-us/visa-analytics-platform.html; VAP payments intelligence infographic (usa.visa.com, PDF); Visa Core Rules (public PDF).
- Mastercard: mastercard.com/ie MIC issuer page; mastercardservices.com/en/capabilities/mastercard-intelligence-center; mastercardservices.com/en/portfolio-optimizer; mastercard.com Cards Lab page; Test & Learn page; "The path towards unlocking $1T" (2026); test-and-learn article (2024); media measurement article (2024); US patent 11,657,296; Decision Intelligence playbook (PDF).
- Adyen: press releases (RevenueAccelerate launch; Uplift launch, 9 Jan 2025; Authenticate upgrade, 22 Sep 2026); docs.adyen.com/uplift; legal services description; PR Newswire.
- Stripe: docs.stripe.com/data; Data Pipeline pricing; Sessions 2026 announcements blog; definite.app critique (third-party).
- Marqeta: marqeta.com/docs/diva-api/views; exploring-the-diva-api; reports-dashboard; llms.txt.
- FICO: fico.com/en/fico-platform/technical-architecture; FICO World 2026 blog; investor presentation; BusinessWire (Gartner MQ, 29 Jan 2026).
- Experian: BusinessWire (Agent Operating System, 2 Jun 2026); experian.com Ascend Intelligence Services.
- BlackRock: blackrock.com/aladdin; Aladdin Data Cloud page; Aladdin Risk page; Snowflake press release (2021).
- Semantic layers: getdbt.com MetricFlow blog; docs.getdbt.com; docs.snowflake.com (Cortex Analyst evaluations; verified queries release note, 5 Apr 2026).
- India: NPCI circular (via moneylife.in); Canara Bank MDR notice; Business Standard (Dec 2024); RBI data localisation FAQ; DPDP Rules summaries and PIB release PRID=2190655.
- Peer benchmarking: ftc.gov "Information exchange: be reasonable" (2014); FTC/DOJ withdrawal (Dec 2024).
