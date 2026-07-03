# Business Model: Independent MOJ-Regulated Corporate Registry & Status-of-Residence Compliance Service — Japan (MOJ)

## Classification

- Repository: `cloud-itonami-iso3166-jpn-moj`
- ISO 3166 (agency-level): `JPN-MOJ`, parent `JPN`
- Ooyake cross-reference: `gov.jpn.moj` (Ministry of Justice / 法務省)
- Activity: corporate/commercial registry filings (商業登記) at MOJ's Legal Affairs Bureau (法務局), and status-of-residence (在留資格) requirements administered through MOJ's Immigration Services Agency (出入国在留管理庁) for an operator's foreign staff working on a Japanese public-sector contract
- Social impact: [:corporate-registry-clarity :foreign-staff-access :public-spend-transparency]

## Customer

- an operator needing to register or amend a corporate registry (商業登記) entry as part of establishing a Japan presence
- an operator whose foreign executives or specialists need a status-of-residence (在留資格) suited to the public-sector work they will perform
- a foreign supplier confirming corporate-registry and immigration prerequisites before staffing a Japan-based contract

## Offer

- corporate registry (商業登記) filing walkthrough at the Legal Affairs Bureau
- status-of-residence (在留資格) classification and application checklist for foreign staff
- ongoing regulatory-change monitoring for registry and immigration rule updates
- compliance-audit export package for the operator's own records

## Revenue

- per-engagement compliance-review fee
- recurring regulatory-change monitoring subscription
- compliance-audit export package

## Trust Controls

- any actual filing, registration, or compliance-program submission
  requires Corporate & Immigration Compliance Governor clearance and always escalates to human
  sign-off (`:filing/submit` is never automated at any phase)
- a false or fabricated regulatory-requirement claim is a HARD hold that
  cannot be overridden by human approval alone — it must be corrected
  against a cited MOJ source first
- this service does **not** provide legal or tax advice; characterization
  and filing on the client's behalf beyond checklist/draft assistance
  routes to Japan-licensed counsel or a registered agent
- every requirement cites the official MOJ source or
  regulation, never invented

## Boundary with adjacent actors (read before forking)

- **`cloud-itonami-iso3166-jpn`**: the COUNTRY-level coordinator (general
  Japan public-sector market entry). This repo is a narrower, deeper
  AGENCY-level leaf — most operators need the country-level blueprint plus
  only the agency-level blueprints that actually apply to their contract.
- **`com-etzhayyim-ooyake`** (etzhayyim/root): read-only civic-wayfinding
  mirror of government structure, non-commercial, barred from acting as or
  for the government (G3 impersonation ban). This blueprint is commercial
  and never claims to be Ministry of Justice or an official channel.
- **`matsurigoto`** (etzhayyim/root): sovereign e-government statecraft —
  literally the government. This blueprint is an independent operator that
  engages with MOJ under its public rules — never the
  agency itself.
- **`com-etzhayyim-toritsugi`** (etzhayyim/root): guides a consenting
  INDIVIDUAL citizen through their OWN procedure, non-profit,
  donation-only. This blueprint's client is a business operator, not an
  individual citizen, and it is commercial.
- **`cloud-itonami-M6910`**: helps a client BECOME a legal entity
  (incorporation, ISIC 6910) — a prior, different regulatory phase (company
  law). This blueprint assumes incorporation is already done and handles
  MOJ-specific compliance (a different regulatory domain).
