# cloud-itonami-iso3166-jpn-moj

Open ISO 3166 Agency Blueprint for **JPN-MOJ**: Ministry of Justice
(法務省, MOJ) — a Japan-agency-level LEAF under
the `cloud-itonami-iso3166-jpn` country-level coordinator.

This repository designs a forkable OSS business for an independent
compliance consultant: an already-incorporated operator (typically one
already using `cloud-itonami-iso3166-jpn` for general Japan market entry)
gets a Compliance Advisor + independent **Corporate & Immigration Compliance Governor** to
navigate corporate/commercial registry filings (商業登記) at MOJ's Legal Affairs Bureau (法務局), and status-of-residence (在留資格) requirements administered through MOJ's Immigration Services Agency (出入国在留管理庁) for an operator's foreign staff working on a Japanese public-sector contract.

## No robotics premise — digital/data service exemption

Agency-specific compliance navigation is a pure data/software service with
no physical-domain work — the same exemption class as `cloud-itonami-6310`
and `cloud-itonami-gtin-*`. `blueprint.edn` sets
`:itonami.blueprint/robotics false` and `:required-technologies` lists only
real capabilities (`:identity`, `:forms`, `:dmn`, `:bpmn`, `:audit-ledger`),
no `:robotics`.

## Core Contract

```text
operator intake + prior filing/compliance history
        |
        v
Compliance Advisor -> Corporate & Immigration Compliance Governor -> compliance draft, or human sign-off
        |
        v
gated filing / registration / compliance-program submission + audit ledger
```

No automated proposal can submit a filing or registration the governor
refuses, suppress a compliance record, or claim a legal conclusion the
governor has not cleared. `:filing/submit` is never in any phase's `:auto`
set — it always requires human sign-off (mirrors `cloud-itonami-M6910`'s
`filing-submit-never-auto-at-any-phase` invariant).

## What this is NOT

- **Not Ministry of Justice (法務省) itself, and not the
  government of Japan.** See [`docs/business-model.md`](docs/business-model.md)
  for the boundary with `com-etzhayyim-ooyake`, `matsurigoto`,
  `com-etzhayyim-toritsugi`, `legal-entity.etzhayyim.com`,
  `cloud-itonami-M6910`, and the country-level `cloud-itonami-iso3166-jpn`.
- **Not legal or tax advice.** Every regulatory claim must cite the
  official MOJ source and route final filings to
  Japan-licensed counsel or a registered agent where the law requires
  licensed representation.

## Regulatory source register

The citations that promise names are in [`facts.edn`](facts.edn) — 17 statutes
resolved through the e-Gov law API, and 29 MOJ / 法務局 / 出入国在留管理庁 pages.
A claim in this repository that is not traceable to an entry there has no
spec-basis; extend the table rather than invent an id or a URL.

```bash
kbb --backend sci scripts/verify-facts.cljk   # 0 = verified, 1 = the register is wrong, 2 = could not answer
```

The run re-fetches every entry and re-measures the assumptions the checks rest
on, rather than citing a date for them. It exits 2 rather than 0 when it could
not answer — a check that did not run must not return what a check that ran and
found nothing returns.

Two traps this register exists to document, both measured rather than assumed:

- **`laws.e-gov.go.jp` answers HTTP 200 for `/law/<anything>`**, including law
  ids that do not exist, and renders "not found" in the browser. Statutes are
  therefore resolved through the API and checked on title and law number.
- **`www.isa.go.jp` answers HTTP 200 for every path**, redirecting all of them
  to the agency front page. Cite the canonical `www.moj.go.jp/isa/...` form;
  a status check against `www.isa.go.jp` passes for pages that do not exist.


## Capability layer

Resolves via [`kotoba-lang/iso3166`](https://github.com/kotoba-lang/iso3166)
(code `JPN-MOJ`, `:parent "JPN"`, cross-referenced to ooyake's
`gov.jpn.moj`). Required capabilities:

- :identity
- :forms
- :dmn
- :bpmn
- :audit-ledger

See [`docs/business-model.md`](docs/business-model.md) and
[`docs/operator-guide.md`](docs/operator-guide.md).

## License

AGPL-3.0-or-later.
