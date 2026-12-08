# TRIAD // ARCHIVE — The Hypercar Blueprint Archive

An interactive hypercar showcase featuring the **Koenigsegg Jesko**, **Bugatti Chiron** and **Pagani Zonda Tricolore**, with:

- Real-time **3D viewer** (Three.js) with orbit controls and a neon wireframe "blueprint mode"
- **Real detailed GLB car models** (Draco-compressed, loaded via GLTFLoader) with a hologram "blueprint mode"
- **Animated drafting sheets** — side elevations + plan views with dimensions and callouts
- Full **internal & external specifications** per car with animated stat counters

## 3D model credits

The `models/` folder contains third-party fan-made car models, compressed for the web:

- **Koenigsegg Jesko** — from [mananrh/koegnigsegg-jesko](https://github.com/mananrh/koegnigsegg-jesko)
- **Bugatti Chiron** — from [1337Impact/bugatti-chiron-showroom](https://github.com/1337Impact/bugatti-chiron-showroom) (MIT)
- **Pagani Zonda** — Zonda Revolucion model from [vip007vishal/AutoSphere](https://github.com/vip007vishal/AutoSphere)

All trademarks and vehicle designs belong to their respective owners (Koenigsegg, Bugatti, Pagani). Models are used here for non-commercial, educational display. If you are a rights holder and want a model removed, open an issue.

## Run locally

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

or serve with any static file server. No build step — pure HTML/CSS/JS with Three.js from CDN.
