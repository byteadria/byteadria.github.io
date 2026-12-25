---
title: An interactive 3D map for a resort
summary: A browser map of a resort complex, built from an architectural model that was never meant to run in real time.
kind: commercial
period: 2021 to 2022
role: 3D preparation and front-end code
stack: [Three.js, WebGL, glTF, Blender]
links:
  - { label: Source code and models, url: "https://github.com/youtubeshot/youtubeshot.github.io" }
figure: resort-map
order: 6
---

## Context

A resort needed a map that visitors could turn around in the browser to find entrances, parking, the playground and the sun terrace. The only source was an architectural model made in SketchUp.

## The challenge

Architectural models are made for drawings. This one carried thousands of separate objects, untidy materials and detail that nobody would see on a web page.

## Approach

I cleaned the model in Blender, replaced materials, arranged the scene, and exported it as two compressed glTF files. In the browser, Three.js loads them and places labels over real 3D positions.

## Implementation

- Draco-compressed geometry in two files that load independently.
- Eleven points of interest with Russian and English labels, tied to positions in the scene.
- Camera limits, so a visitor cannot get lost under the ground or too far away.
- Background colors that follow the visitor's light or dark setting.

## Validation

The original files still load and render. The picture above was rendered from them for this page, with new lighting and without the labels and the building sign.

## Outcome

The map, its code and its models are still public. By today's standards it is heavy: about 32 MB of models and roughly 4,000 draw calls per frame. I would now merge the repeated trees into instances, reduce the materials and show a still image first.
