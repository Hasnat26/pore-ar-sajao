<div align="center">

<a href="https://hasnat26.github.io/pore-ar-sajao/">
  <img src="assets/social/cover.svg" alt="Pore Ar Sajao: a Bengali reading game where children read a sentence and dress a doll" width="100%">
</a>

# Pore Ar Sajao · Read &amp; Dress

**A playful Bengali reading game for young children. Read the sentence, find the item and dress the doll.**

[![Play in browser](https://img.shields.io/badge/Play-In%20Your%20Browser-2563eb?style=for-the-badge&logo=githubpages&logoColor=white)](https://hasnat26.github.io/pore-ar-sajao/)
[![License: MIT](https://img.shields.io/badge/License-MIT-25324b?style=for-the-badge)](LICENSE)
[![Bengali learning game](https://img.shields.io/badge/Language-Bengali-168a78?style=for-the-badge)](#overview)

[Overview](#overview) · [Features](#features) · [Run locally](#run-locally) · [Change the sentences](#change-the-sentences)

</div>

---

## Overview

A short Bengali sentence appears with a doll. The child reads it, then drags the named item—such as a red hat or blue shoes—onto the doll. Correct choices move the story forward; finishing a level unlocks the next one.

## Features

- **100 story levels** following a doll on the way to a village fair
- **10 dress-up items** in eight colours, from shoes and bangles to an umbrella and flower
- **Growing reading challenge:** sentences progress from two words to longer class-one sentences; later levels ask for two items
- **Gentle adaptive difficulty:** clean rounds increase the challenge; mistakes ease it
- **Private and child-friendly:** no sound, microphone, sign-in or ads; progress stays in browser storage on that device
- **Responsive play:** works on phones, tablets and computers in modern browsers

## Run locally

The game uses plain HTML, CSS and JavaScript modules; there is no build step. From the repository root, start a static server:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). Do not open `index.html` directly: browsers block module and data loading from `file://`.

## Change the sentences

Edit levels, words, colours and items in [`data/levels.json`](data/levels.json). Item drawings are in [`src/stage.js`](src/stage.js).

## License

MIT. See [LICENSE](LICENSE).
