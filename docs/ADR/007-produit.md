# ADR-007: Product Definition (Users, Pain Points, Value)

**Authors:** Pornraksa, Léo, Mathis, Ilias

## Context

The Epitech brief gave us an open mandate: build a job aggregation
platform. The trouble is that "aggregate jobs" on its own is a feature, not
a product. Before settling on an architecture, we needed to decide who we
were serving, which pain we were removing, and what value that created. To
do that, we looked closely at two niche job boards that work well,
Japan-Dev and TokyoDev, to understand why focused boards tend to beat
generalist ones.

## Decision

We defined EuroTech as a curated, EU-scoped job platform whose single
defining feature is cross-border comparability. Every offer is normalised
so a developer can compare roles across 18 countries on equal terms.

The target user is a developer comparing or looking for tech roles across
European borders (the personas are described in PRODUCT.md). The main pain
we solve is that salaries and contracts are not comparable from one European
country to the next. The core value is that every salary is converted to
euros, every contract type is unified, and every offer is flagged for
whether an EU work permit is required.

## Why

Japan-Dev and TokyoDev taught us that a job board wins by removing the one
biggest friction for a clearly defined audience, rather than by maximising
volume. For Japan that friction is language and visas. We decided the
European equivalent was comparability across borders, a problem that none of
the big players (LinkedIn, Indeed, EURES) solves well.

There is also a timing argument. The EU Pay Transparency Directive comes
into force in June 2026 and makes salary data mandatory in job adverts, so
the thing EuroTech depends on most, visible salaries, is becoming standard
exactly as we build.

## How

This product decision drove three concrete technical choices, each
documented in its own ADR. The Europe-only scope is covered in ADR-002,
through the 18-country geo-filter. The salary normalisation to euros is
covered in ADR-003, through currency conversion in the ingestion pipeline.
The unified contract types and the work-permit flag are also covered in
ADR-003, where the normaliser maps six languages of contract labels into a
single set of values and adds the eu_work_permit_required field.

## Trade-offs

We accepted fewer offers than a generalist board would carry, because
curation and comparability are the whole point rather than raw volume.

We accepted that normalisation is expensive. Converting currencies and
unifying six languages of contract vocabulary is roughly 60% of our backend
effort, but that work is the product, so it is worth it.

We accepted static exchange rates. They are simpler than live rates and
less precise, which is a reasonable compromise for a project at this scale.

## Rejected alternatives

We rejected a generalist global aggregator. Salaries from different economic
zones are not meaningfully comparable, and we would end up fighting LinkedIn
and Indeed on volume, which is a battle we cannot win.

We rejected a single-country board, for example France only. The
cross-border comparison is the unique value, and limiting it to one country
removes the whole idea.

We rejected a newsletter format like The Global Move. A newsletter cannot
offer searchable, filterable, side-by-side comparison, which is exactly what
our personas need most.
