---
title: A CHIP-8 emulator in Rust
summary: A small virtual machine with an isolated core, a terminal front end and tests that compare the screen with known results.
kind: open-source
period: "2026"
role: Author
stack: [Rust]
links:
  - { label: Source code, url: "https://github.com/Vimpil/chip8-emulator-rs" }
figure: framebuffer
order: 4
---

## Context

CHIP-8 is a tiny virtual machine from the 1970s: 4 KB of memory, 16 registers, a 64 by 32 pixel screen. It is a good size for practicing systems programming properly, because every instruction has a right answer.

## The challenge

Most emulators "work" once a game appears on the screen. I wanted to know that each instruction was right, including the cases games rarely reach.

## Constraints

- The core has no external dependencies and knows nothing about terminals or graphics.
- Invalid programs return errors. They must not crash the host.

## Architecture

Two crates. `chip8-core` holds memory, registers, stack, decoder, CPU, timers, display and keypad. `chip8-cli` loads a program and draws the screen in a terminal. Instructions are decoded into a typed value first and executed second, so each half can be tested alone.

The command-line tool also has a mode without a screen that prints a trace of every instruction, which is how I debug it.

## Validation

- 160 automated tests cover the decoder, CPU, memory limits, display and keypad.
- Real test programs run to a known end state, and the screen is compared with a reference drawn by a separate Python renderer.
- One larger external test suite is licensed separately. Its cases run only when you download that suite, and are skipped otherwise.

## Outcome

The core is complete. A debugger and a graphical front end are not built yet. The figure above is the emulator's own output: the test program prints OK beside every instruction it has checked.
