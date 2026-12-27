---
title: A rehearsal for database changes
summary: A command that runs a MySQL or MariaDB migration on a throwaway server and reports what it blocks, what it breaks and which data it loses.
kind: demo
period: "2026"
role: My project
stack: [PHP, MySQL, MariaDB, Laravel, Doctrine]
links:
  - { label: Source code and tests, url: "https://github.com/Vimpil/migration-rehearsal" }
  - { label: All measurements, url: "https://github.com/Vimpil/migration-rehearsal/blob/main/docs/RESULTS.md" }
figure: length-result
order: 2
---

## Context

A migration can be correct SQL, pass on an empty test database and still stop an application for minutes. More of these files are written by AI tools now, and they look right too.

## The challenge

Find out before the release what a change does to everybody else. Not from the text of the SQL, because the same line behaves differently on different servers.

## Approach

1. **Fill the tables with awkward data.** The longest text, the largest number, repeated values, empty fields.
2. **Let the server answer.** The tool asks for one method after the other until the server agrees. This shows whether writes can go on.
3. **Run the queries of the old release after every statement.** For a while, the old code and the new tables live together.
4. **Compare every value before and after.** Rounded prices and cut texts are found this way.
5. **Try the way back** and check what it did not restore.

It reads plain SQL, Laravel migrations and the SQL files of Doctrine. A build can stop when it finds a problem, with the exception named under Limits.

## Validation

A second program kept writing while 25 common changes ran on four servers, three times each. The measurement can only judge a change that takes more than 150 ms, and 53 of the 100 combinations did. In those 53 the corrected tool and the second program agree. The other 47 were too short to show anything either way.

The first version was wrong in one combination. MariaDB can add a fulltext index while others write, but only if the statement asks for it. The tool had reported what is possible, not what happens. It is corrected.

The project also breaks itself in 30 ways, one after the other, and expects its tests to notice every one.

## What a review of the tool found

The SQL of a migration may only touch the databases that the tool creates itself. The first protection read the SQL and refused names of other databases. A later review got around it in eleven ways. Reading SQL is guessing what a server will do with it.

Now the SQL runs with a temporary account that has no rights anywhere else, so the server itself refuses. All eleven attempts fail.

## Limits

- A Laravel migration is a program. The account limits its SQL, not what else it does. The file runs inside the tool's process and can end it with any exit code, so a passing build proves nothing about a file that nobody has read.
- It knows only the queries that you give it.
- It cannot say how long a change takes on your server.
- Invented rows do not find what is special about your data.
- No use on a real system is recorded.
