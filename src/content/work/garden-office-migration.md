---
title: Replacing an old PHP application while it runs
summary: Recorded behavior, pages replaced one at a time, and a database change that happens while the old and the new code are both writing.
kind: demo
period: "2026"
role: My project
stack: [PHP, MariaDB, MySQL, PHPUnit]
links:
  - { label: Source code and tests, url: "https://github.com/Vimpil/garden-office-migration" }
  - { label: The list of deliberate differences, url: "https://github.com/Vimpil/garden-office-migration/blob/main/DECISIONS.md" }
figure: migration-stages
order: 1
---

## Context

This is a demonstration project. The garden association is invented, and its "old" application was written for the project in the style of 2009. Dates are typed by hand and stored as text, one column holds a comma list, and there are no tests.

## The challenge

Replace the code and repair the database without a day on which everything changes at once.

## Approach

1. **Record what the old application does,** including its mistakes, before touching it.
2. **Put a switch in front.** Each page is served by the old or the new code, and going back is a setting.
3. **Compare both on random data.** Eight differences are deliberate and written down. Any other difference fails the test.
4. **Change the database in stages.** Add the new columns, fill them in small batches, compare both sides, change the direction, and remove the old columns last.

## Validation

Four processes keep changing plots over HTTP, through the old and the new code, while the structure grows. Two of them continue while the direction changes 31 times. In the end, every change that was confirmed must be in the database.

Every step may die at any point. The tests cut the connection before each single statement, let the office go on working, repeat the step and compare both sides. They pass on two versions each of MariaDB and MySQL.

## What the tests found

- **The first version of the switch could die half way.** It replaced the triggers with 17 statements, one after the other. If it stopped in between, nobody copied the changes any more, and nothing reported it. Now the triggers know both directions from the start, and the switch changes one row.
- **A new PHP version changes old bills.** On PHP 8.4 the untouched old page prints 26.42 where it printed 26.43 before, because half cents are rounded differently.
- Two people changing neighboring plots could block each other inside a database trigger. The old code could not be changed, so the triggers now take turns.
- MariaDB and MySQL treat 31 February differently. The comparison noticed, because it converts dates with separate code.
- A member whose date was typed without a zero got a ten-year discount in the first year. In a real project, a question like this goes to the customer before anything changes.

## Limits

Three pages and two tables. In a real takeover, most of the work is finding out what is used and by whom. The switch needs the old code to have stopped writing dates and extras, and the last step cannot be undone.
