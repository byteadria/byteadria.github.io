---
title: Events that arrive twice, late, or during a crash
summary: A small PHP service for parcel lockers with bad connections. Its tests kill the workers at random moments, and the result must still be right.
kind: demo
period: "2026"
role: My project
stack: [PHP, MariaDB, MySQL, PHPUnit]
links:
  - { label: Source code and tests, url: "https://github.com/Vimpil/parcel-locker-events" }
figure: event-lanes
order: 3
---

## Context

This is a demonstration project. The lockers and the data are invented, and it has never run in production.

Parcel lockers report what happens to them over a poor mobile connection. They repeat a message until it is answered, messages overtake each other, and the programs that process them can stop at any time. The person waiting for a parcel must still get the right message.

## The challenge

Keep the list of parcels correct and announce every change, whatever arrives and whatever crashes.

## Approach

- **Store first, process later.** The locker gets its answer after one insert. The event's number is part of the primary key, so a repeat does nothing.
- **Strict order inside a locker, none between lockers.** Event 3 waits for event 2. Other lockers continue, and a command lists who is waiting for what.
- **A defect stops one locker, not all.** If our own code fails for an event, only that locker waits, and a command shows it. A person can skip the event, and the decision is recorded.
- **One transaction for the effect, the position and the outgoing message.** A crash leaves all three or none.
- **No transaction stays open during a network call.** The sender takes a message for 30 seconds. If it dies, the message becomes free again by itself.

## Validation

The main test starts seven separate processes, sends 360 events shuffled and repeated, and kills workers with `SIGKILL`. A short model without a database calculates what a perfect run would give, and both must agree.

In 40 runs, 1,390 workers were killed and every result was correct. A second script removes 21 safeguards one at a time and checks that the tests notice each one.

## What a review found

The first version passed all its tests and was still wrong. **When the database was down, PHP printed the error and answered "200 OK".** The locker takes that for "stored" and forgets the event. Now the endpoint says "not stored" before it does anything else, and only a finished insert changes that.

A measurement found another one. With 10,000 registered lockers, workers locked every locker they passed and stood in each other's way. One worker applied 344 events per second then and 722 now, on the same machine.

## Limits

A database and a remote system cannot commit together, so a message can be sent twice after a crash. It then carries the same id, and the receiver can recognize it. The runs produced 72 such repeats in 1,818 messages.

Nothing removes old records yet, and `status` needs something that calls it, such as a cron job.
