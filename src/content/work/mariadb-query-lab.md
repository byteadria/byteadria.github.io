---
title: MariaDB query optimization lab
summary: Five repeatable experiments on slow SQL, with full plans, measured times and tests that prove the rewritten queries return the same rows.
kind: open-source
period: "2026"
role: Author
stack: [MariaDB, SQL, Python, Docker]
links:
  - { label: Source code and results, url: "https://github.com/Vimpil/mariadb-query-optimization-lab" }
figure: index-result
order: 3
---

## Context

Advice about SQL is easy to find and hard to trust. "Use a temporary table", "avoid subqueries" and "add an index" are each right in some cases and wrong in others.

## The challenge

Build a setup where five common questions can be answered by measurement, including the cases where the popular answer loses.

## Constraints

- All data is synthetic: 2 million orders and 4.6 million order lines, generated from a fixed seed.
- One machine, one MariaDB version, warm cache. The numbers show mechanisms. They do not predict your production system.

## Approach

Each experiment runs the variants in turn, 15 times each, and records the spread as well as the median. Differences inside the noise are reported as noise.

A faster query that returns different rows is a bug, so every variant's full result is compared with the original. Some variants are wrong on purpose, to prove that the comparison catches them.

## Results

| Question | Original | Alternative | Reading |
|---|---:|---:|---|
| Join on a column without an index | 4,147.6 ms | 72.6 ms | A covering index removes a scan of 4.6 million rows |
| First and last date per status | 505.4 ms | 0.64 ms | With the right index, six short lookups replace a full scan |
| UNION or UNION ALL, separate branches | 1,610.0 ms | 1,113.7 ms | Faster, but wrong as soon as the branches overlap |
| IN list or temporary table, 10 ids | 1.12 ms | 2.62 ms | The "optimization" is slower |
| GROUP BY with a forced index | 1,792.5 ms | 3,669.5 ms | The forced index is about twice as slow |

## Validation

All 67 comparisons behaved as expected: 62 equal, and 5 deliberately wrong variants detected. The comparison tool has its own tests.

## Outcome

The largest gains came from giving the database a better way to reach the rows. Changing the wording of the query mattered much less. Indexes are not free. In a separate measurement on another machine, one extra covering index made inserts 1.5 to 1.8 times as slow, and five made them 2.6 to 3.1 times as slow.

The longer argument is in [Read the plan before you rewrite the query](/writing/read-the-plan/).
