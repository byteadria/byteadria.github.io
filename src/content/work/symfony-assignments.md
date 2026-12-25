---
title: Three APIs built to a specification
summary: Two Symfony services and one Laravel service written as technical assignments, with notes on their tests and on what they leave out.
kind: assignment
period: 2025 to 2026
role: Author
stack: [PHP, Symfony, Laravel, Doctrine, Docker]
links:
  - { label: Library API, url: "https://github.com/Vimpil/library-api" }
  - { label: Order management API, url: "https://github.com/Vimpil/order-management-api-symfony" }
  - { label: Betting mini-service, url: "https://github.com/Vimpil/laravel-vue-dashboard" }
order: 5
---

## Context

These are technical assignments. Someone else set the requirements, and none of them ran in production. They are useful for one thing: you can read my PHP.

## Library API: Symfony 7.4, SQLite

Books and authors with filtering, sorting and pagination. The specification asked for automatic request mapping and for every write to go through Symfony Messenger, so controllers stay thin and each write has its own handler.

97 tests with 229 assertions cover validation, partial updates, relations and error cases.

## Order management API: Symfony, MySQL, Manticore Search

Order statistics grouped by day, month or year, order import from XML, full-text search, and prices fetched from an outside website. When that website is unavailable, the API returns a defined fallback instead of an error.

11 controller tests with 65 assertions run against mocked services. They check the controllers, not the database queries.

## Betting mini-service: Laravel, Vue

Placing a bet changes a balance, so the interesting part is money under concurrency. The code uses a request key to recognize a repeated bet, and a row lock so that two simultaneous bets do not spend the same balance.

The public code is the first version, from October 2025, and the repository is archived. It has a serious mistake: it takes the money twice for each bet. The test that should catch it stops with a setup error. I have repaired both since then, but the repaired version is not published.
