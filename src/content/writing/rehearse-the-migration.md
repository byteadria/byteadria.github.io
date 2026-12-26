---
title: Your migration passed on an empty database
summary: Two lines of SQL that look the same, one that stops every write, and what a rehearsal on a real server finds before the release does.
date: 2026-12-25
basis: Based on 300 measured runs in the public project migration-rehearsal. One virtual machine, invented data, tables of 100,000 rows.
---

Here are two changes for a table in MySQL 8.4. The column is a `VARCHAR(50)`.

```sql
ALTER TABLE items
  MODIFY name VARCHAR(60) NOT NULL;

ALTER TABLE items
  MODIFY name VARCHAR(100) NOT NULL;
```

While each one ran, a second program kept changing rows in the same table. During the first change no write waited longer than 5 ms in any of three runs. During the second a write waited 637 ms, which is the whole time the change took (middle of three runs). The table had 100,000 rows. With more rows, only the second number grows.

The reason is one byte. MySQL stores the length of a text in front of it. With the character set `utf8mb4`, 60 characters need up to 240 bytes, and that length fits into one byte. 100 characters need up to 400, and that does not. So every row has to be written again.

No review of the SQL shows this, unless the reader happens to know the rule. An empty test database does not show it either, because copying nothing takes no time.

## The same line, another server

The project measured 25 common changes on four servers. `INT` to `BIGINT` is one of them:

| Server | Longest wait of the other program | Time for the change |
|---|---:|---:|
| MySQL 8.4 | 611 ms | 612 ms |
| MySQL 8.0 | 700 ms | 701 ms |
| MariaDB 10.11 | 398 ms | 399 ms |
| MariaDB 11.4 | 12 ms | 364 ms |

Since version 11.2, MariaDB can copy a table while others write to it. The change takes just as long there, but nobody has to wait. Advice about "safe migrations" is only worth something together with a version number.

## Blocking is only one of the risks

**The old release is still running.** A new required column without a default value is added at once. Then every `INSERT` of the old code fails, until the new code is everywhere.

**Data changes quietly.** `DECIMAL(10, 4)` to `DECIMAL(10, 2)` rounds every price. The server may leave a note about it, but the migration counts as a success.

**It stops half way.** MySQL and MariaDB save each structure change at once. If the sixth statement meets two members with the same address, the first five stay.

**The way back is not one.** If you drop a column and add it again, the column is there and its content is not.

An empty database hides all four.

## Ask the server

Rules for all this exist, and good tools check them. For answers that stay right with the next version, the tool lets the server decide. MySQL and MariaDB accept a demand such as `ALGORITHM=INSTANT` or `LOCK=NONE` at the end of the statement. If they cannot do it that way, they refuse and change nothing.

That is useful without any tool. Write the demand into your migration:

```sql
ALTER TABLE items
  MODIFY name VARCHAR(100) NOT NULL,
  ALGORITHM=INPLACE, LOCK=NONE;
```

MySQL refuses this one. An error in the test run is much better than a table that stands still on Monday morning.

## Where the first version was wrong

The first version tried the most harmless method first and reported it. In one combination of change and server it disagreed with the second program. MariaDB 11.4 can add a fulltext index while others write, but it only does so on demand. By itself it chose a method that blocks. The other program waited 416 of 418 ms, while the tool had said that writes go on.

Reading the code did not show this. The tool did exactly what it had been asked to do. The question was wrong.

The measurement has a limit of its own. It counts writes as blocked only when the change takes more than 150 ms. 53 of the 100 combinations took that long, and the corrected tool agrees with the second program in all of them. The other 47 are too short to show anything either way.

The useful question for a tool like this is not whether it looks right, but what would prove it wrong. Then run that.

## What no rehearsal shows

Even an immediate change needs a short moment alone with the table. If a long transaction is open at that moment, the change waits for it, and everybody else waits behind the change. Set `lock_wait_timeout` to a few seconds and try again if it fails.

A rehearsal also does not tell you how long the change takes on your server, or what is special about your data. For that you need a copy of the data, without the personal parts.

The tool is on GitHub: [migration-rehearsal](https://github.com/Vimpil/migration-rehearsal), with all measurements and a list of what was not tested.
