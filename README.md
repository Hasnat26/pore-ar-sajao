<div align="center">

[![পড়ো আর সাজাও গেমের দৃশ্য](assets/social/gameplay.jpg)](https://hasnat26.github.io/pore-ar-sajao/)

# পড়ো আর সাজাও

**বাংলা পড়ার মজার খেলা · বাক্য পড়ো, সঠিক জিনিস বাছো, পুতুল সাজাও।**

[![পড়ো আর সাজাও · ১০০ পর্ব](https://img.shields.io/badge/%E0%A6%AA%E0%A6%A1%E0%A6%BC%E0%A7%8B%20%E0%A6%86%E0%A6%B0%20%E0%A6%B8%E0%A6%BE%E0%A6%9C%E0%A6%BE%E0%A6%93-%E0%A7%A7%E0%A7%A6%E0%A7%A6%20%E0%A6%AA%E0%A6%B0%E0%A7%8D%E0%A6%AC-168a78?style=for-the-badge)](https://hasnat26.github.io/pore-ar-sajao/)
[![এখনই খেলুন](https://img.shields.io/badge/%E0%A6%8F%E0%A6%96%E0%A6%A8%E0%A6%87%20%E0%A6%96%E0%A7%87%E0%A6%B2%E0%A7%81%E0%A6%A8-%E0%A6%AC%E0%A7%8D%E0%A6%B0%E0%A6%BE%E0%A6%89%E0%A6%9C%E0%A6%BE%E0%A6%B0%E0%A7%87-2563eb?style=for-the-badge)](https://hasnat26.github.io/pore-ar-sajao/)
[![License: MIT](https://img.shields.io/badge/License-MIT-25324b?style=for-the-badge)](LICENSE)

[Overview](#overview) · [Features](#features) · [Architecture](#system-architecture) · [Run locally](#run-locally) · [Change the sentences](#change-the-sentences)

</div>

---

## Overview

A short Bengali sentence appears with a doll. Read it, then drag the matching item onto the doll or click the item and click the doll. Correct choices move the story forward; finishing a level unlocks the next one.

**[Play Pore Ar Sajao in your browser](https://hasnat26.github.io/pore-ar-sajao/)** — no installation or account needed.

On a laptop, type a doll name in Bengali or English and select **শুরু করি**. Use the mouse to drag or click, or use Tab and Enter to select an item and the doll. On a touchscreen, drag or tap.

Progress is saved in the current browser when storage is available. To transfer it to another device, hold **অভিভাবক** for two seconds and copy the progress code, then import it on the other device.

## Features

- **100 story levels** following a doll on the way to a village fair
- **10 dress-up items** in eight colours, from shoes and bangles to an umbrella and flower
- **Growing reading challenge:** sentences progress from two words to longer class-one sentences; later levels ask for two items
- **Gentle adaptive difficulty:** clean rounds increase the challenge; mistakes ease it
- **Private and child-friendly:** no microphone, sign-in or ads; progress stays in browser storage on that device
- **Desktop and touch controls:** mouse drag, click-to-select, keyboard and touchscreen play

## System architecture

The game runs in the browser using HTML, CSS and JavaScript modules. Level content is loaded from JSON, and progress is stored locally when browser storage is available.

```mermaid
flowchart TD
    Page["HTML + CSS"] --> Main["Browser entry point"]
    Levels["Level data · JSON"] --> Main
    Main --> Game["Game and screen flow"]
    Main --> Progress["Progress manager"]
    Game --> Content["Sentence generation and choices"]
    Game --> Difficulty["Adaptive difficulty"]
    Game --> Stage["SVG doll and drag-and-drop"]
    Main --> Sound["Web Audio sound effects"]
    Game --> Progress
    Progress <--> Storage[("Local browser storage")]

    classDef input fill:#0e7490,stroke:#67e8f9,color:#ffffff
    classDef engine fill:#166534,stroke:#86efac,color:#ffffff
    classDef art fill:#92400e,stroke:#fcd34d,color:#ffffff
    classDef data fill:#6b21a8,stroke:#d8b4fe,color:#ffffff
    class Page,Main input
    class Game,Content,Difficulty engine
    class Stage,Sound art
    class Levels,Progress,Storage data
```

Level definitions live in [data/levels.json](data/levels.json). The game assembles sentences, adjusts difficulty and renders the doll with SVG. Progress falls back to memory when local storage is unavailable. Sound effects are synthesized in the browser.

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
