# Speaker test

A loudspeaker test that runs in the browser. All signals come from one short [Faust](https://faust.grame.fr) program.

[Try it on our website](https://akari-events.de/en/speaker-test/) · [auf Deutsch](https://akari-events.de/lautsprecher-testen/)

## Signals

| Signal | What it shows |
|---|---|
| Left and right | swapped cables, or one side that sounds different |
| Pink noise | the tone of each side, and spots in the room where it gets dull or boomy |
| Test tone, 20 Hz to 20 kHz | buzzing, rattling |
| Sweep, 20 Hz to 20 kHz in 30 seconds | gaps and things that rattle along |
| Bass steps | how low the system goes |
| Polarity | one loudspeaker wired the wrong way round |

Every signal has the same RMS level, so nothing jumps when you switch.

## How it works

`testtones.dsp` is compiled to a WebAssembly module of 8 KB. `speaker-test.js` runs it in an AudioWorklet and draws the controls, in English and German. If a browser has no AudioWorklet, the page builds the same signals from Web Audio nodes.

Open `index.html` through a web server to run it. `?lang=de` switches to German.

To compile the program yourself:

```sh
faust -lang wasm testtones.dsp -o testtones.wasm
```

`node test/measure.cjs` renders the signals and measures level, frequency, polarity and the spectrum of the pink noise.

## Use the signals in your own patch

```faust
import("stdfaust.lib");
process = component("testtones.dsp");
```

There is also a version for Audacity: [audacity-pa-check](https://github.com/akarievents/audacity-pa-check).

The program, the page and this text were written with the help of AI (Claude). We measured level and frequency of every signal.

MIT License. Made by [Akari Events](https://akari-events.de/en/), event equipment rental in Berlin.
