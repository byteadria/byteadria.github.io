---
title: Read the plan before you rewrite the query
summary: What five MariaDB experiments showed about indexes, UNION ALL, temporary tables and forced plans, including the cases where the advice failed.
date: 2026-12-25
basis: Based on measurements from my public MariaDB lab. One machine, synthetic data, warm cache.
---

When a query is slow, the tempting move is to rewrite it. Swap the subquery for a join. Swap the long `IN` list for a temporary table. I wanted to know how often that helps, so I built [a small lab](https://github.com/Vimpil/mariadb-query-optimization-lab): 2 million orders, 4.6 million order lines, MariaDB 11.4 and 15 runs for each variant.

The numbers below come from one virtual machine with a warm cache. Read them as examples of a mechanism. Do not use them as a forecast.

## Different text, same plan

One experiment wrote the same filter in three ways: in a flat query, inside a derived table, and outside one. The times were the same, within the noise, because the plans were the same. MariaDB merged the derived table and pushed the condition down by itself.

When I switched that pushdown off, a grouped query from the same experiment became about 42 times slower. The feature matters a great deal. Doing its job by hand added nothing.

If two versions have the same plan, stop comparing them.

## The big wins were access paths

A five-table join filtered by product category took 4,147.6 ms. The column joining order lines to products had no index, so the database read all 4.6 million lines and looked up a product for each one.

With a covering index, which holds every column the query needs, it took 72.6 ms. A plain index on the same column gave a much smaller gain, because each match still required a visit to the table.

Another query asked for the first and last order date for each status. Without a suitable index it read 2 million rows. With an index on status and date, the database jumped to both ends of each group: six groups, a handful of reads, under a millisecond.

Neither query needed new wording.

## Popular advice that lost

**Temporary tables instead of long `IN` lists.** For 10 ids, the temporary table was more than twice as slow (2.62 ms against 1.12 ms), because creating and dropping it costs something. For 1,000 to 50,000 ids, the differences were inside the noise.

**Forcing an index.** A grouping query took 1,792.5 ms. Forcing an index that gave the right order but did not cover the query made it 3,669.5 ms.

**The optimizer always knows best.** In two of three join scenarios it chose the fastest order I measured. In the third, a forced order was about 25% faster. It works from estimates, and mine showed one of them off by a factor of two.

## Faster and wrong

`UNION ALL` took about 0.7 times as long as `UNION`, because it skips removing duplicates. That is only a gain if there are none. In one test the branches overlapped, and `UNION ALL` returned 18,493 extra rows.

Counting rows would not have caught every mistake. In another test, a join against a table with repeated ids returned exactly as many rows as the correct query, with every total doubled.

So the lab compares complete results, and includes queries that are wrong on purpose. If the comparison passes a wrong query, the comparison is broken.

## What I do now

1. Read the plan with `ANALYZE`, which shows real row counts beside the estimates.
2. Find the step that touches far more rows than it returns.
3. Ask whether an index could avoid those rows. Consider a covering index if the query is important enough to pay for one on every write.
4. Change one thing and measure it several times.
5. Compare the full results before believing the time.

Indexes also cost something on every write. In a separate measurement, one extra covering index made inserts 1.5 to 1.8 times as slow, and five made them 2.6 to 3.1 times as slow.

What the lab did not measure: many users at once, or a cold cache. On a real system, those can decide the matter.
