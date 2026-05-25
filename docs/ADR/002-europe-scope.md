# ADR 002 — Europe Scope

## Context

The project is named "Job Aggregator Europe". We need to decide which countries to include and how to detect the location of a job offer from the WeLoveDevs API.

## Decision

We filter offers to 18 countries: FR, DE, NL, BE, ES, PT, PL, GB, SE, IT, CH, IE, DK, FI, NO, AT, CZ, RO.

GB (United Kingdom) and CH (Switzerland) are included even though they are not EU members, because they are major European tech markets relevant to our users.

The list is stored in the `EU_COUNTRY_CODES` env variable (default in `config.py`) so it can be changed without code modification.

Location is extracted from the `formattedPlaces` field of the WeLoveDevs API response using the `pycountry` library for fuzzy country name matching.

## Consequences

- Offers without a recognisable country are rejected by the geo-filter
- Fully remote offers with no country info are also rejected
- The country list can be updated through the environment without redeployment
