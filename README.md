# Pore Ar Sajao (Read and Dress)

A free Bengali reading game for young children. A short Bengali sentence appears under a doll. The child reads it, then drags the item the sentence names (for example a red hat or blue shoes) onto the doll. A correct choice moves on to the next sentence; finishing a level opens the next one.

**Play:** https://hasnat26.github.io/pore-ar-sajao/

## What is in it

- 10 short story levels: the doll gets dressed up and goes to the village fair.
- Items: hat, dress, shoes, bangles, necklace, glasses, umbrella, balloon, ribbon and flower, in 8 colours.
- Sentences grow from two words to longer class-1 sentences, and later levels ask for two items at once.
- Difficulty rises after clean rounds and eases after mistakes.
- No sound, microphone, sign-in or ads. Progress is kept in the browser's local storage on that device.
- Works on phones, tablets and computers in any modern browser.

## Run it yourself

It is plain HTML, CSS and JavaScript modules with no build step. Serve the folder with any static web server, for example:

```
python3 -m http.server 8000
```

then open http://localhost:8000. Opening `index.html` directly from disk will not work, because browsers block module and data loading from `file://`.

## Change the sentences

Levels, words, colours and items are in `data/levels.json`. Item drawings are in `src/stage.js`.

## License

MIT, see [LICENSE](LICENSE).
