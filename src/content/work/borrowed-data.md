---
title: When the outside service stops answering
summary: What visitors see while an API you depend on is slow, broken or silent. Six ways compared on a real web server, and a small PHP library for Redis.
kind: demo
period: "2026"
role: My project
stack: [PHP, Redis, Lua, PHP-FPM, k6]
links:
  - { label: Source code and tests, url: "https://github.com/Vimpil/borrowed-data" }
  - { label: All measurements, url: "https://github.com/Vimpil/borrowed-data/blob/main/docs/RESULTS.md" }
figure: outage-result
order: 1
---

## Context

This is a demonstration project. The harbor office in the example is invented, and nobody uses the library in production.

Many pages show data that belongs to somebody else: tide times, exchange rates, parcel positions. That service is sometimes slow, sometimes broken, and it allows only a few requests per second.

## The challenge

Keep the website useful during the trouble, and do not make things worse for the service.

## Approach

- **Show the old value, ask after the page is sent.** Nobody waits for a refresh. The page can say how old the value is.
- **One visitor asks, the others wait for that answer.** Each question has a number, so a late answer cannot replace a newer one.
- **One allowance and one pause for all servers together.** After three failures nobody asks for a while. Then one visitor tries.
- **Never guess.** "The service has nothing under this name" and "we could not find out" are different answers.

## Validation

A real web server, visitors who keep arriving whether the site answers or not, and a service that can be slow, broken, limited or silent. Six ways, six situations, three runs each.

**The surprise was not the missing data.** With a silent service, a simple cache lost 61% of the visitors of a page that needs nothing from the service.

**The library does not win for the visitors.** Laravel's `Cache::flexible` served them just as well in every situation. The difference is on the other side: while the service answered with errors, Laravel sent it 830 requests in twelve seconds and this library 7. If you use Laravel, start with what it already has.

The project also breaks itself in 38 ways, one after the other, and its tests notice each one.

## What a failing test found

One test failed now and then. The reason was a real defect: when Redis answered too late, the late answer was taken for the answer to the next question, so a page for Calais could show the tide of Dover. The connection is now closed after such an error.

That was not enough. A connection that stays open between two pages can also carry the leftover answer of *other* code, which the library never sees. So every answer now has to repeat the mark of its own question.

## Limits

- The price is old data, up to 14 seconds in these measurements.
- The first visitor of a new name has nothing to see when the service is down.
- Without Redis, every answer is "unknown". A Redis cluster and a failover were not tested.
- One machine and one kind of traffic. The numbers show the shape, not what your site would do.
