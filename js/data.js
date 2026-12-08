export const cars = [
  {
    id: "jesko",
    name: "Koenigsegg Jesko",
    short: "JESKO",
    tagline: "The 483 km/h missile with a gearbox that shifts at the speed of light.",
    accent: "#00e5ff",
    accent2: "#ff2d78",
    body: "#101c26",
    model: {
      path: "models/jesko.glb",
      len: 4.57,
      rotY: Math.PI / 2,
      paintMats: ["leather_red"],
      paintColor: "#b6c2cf",
      vpaint: true
    },
    stats: { power: 1600, zeroTo100: 2.5, topSpeed: 483, weight: 1420 },
    blueprint: {
      side: {
        body: "M 60 268 C 54 250 58 240 78 232 L 200 224 C 250 220 282 216 312 212 C 352 164 402 132 460 124 C 506 118 542 130 578 152 L 642 182 C 702 192 762 192 832 186 L 930 176 C 950 174 958 186 958 204 L 958 250 C 958 260 950 268 936 268 L 828 268 A 58 58 0 0 1 712 268 L 338 268 A 58 58 0 0 1 222 268 L 76 268 Z",
        canopy: "M 330 210 C 362 168 404 138 458 131 C 500 126 534 137 566 158 L 610 178 L 344 212 Z",
        wing: "M 778 186 L 792 148 M 872 184 L 884 148 M 764 146 L 944 136 L 948 150 L 768 160 Z",
        details: [
          "M 84 232 L 74 244 L 96 244 Z",
          "M 200 224 L 214 208 L 268 208 L 292 218",
          "M 640 186 L 700 206 L 780 202",
          "M 958 214 L 940 218 L 940 238 L 958 242",
          "M 460 124 L 470 116 L 486 116",
          "M 690 240 L 730 240 M 690 250 L 726 250"
        ],
        intakes: "M 560 158 L 600 150 L 626 164 L 586 172 Z",
        wheels: { front: 280, rear: 770, r: 46 }
      },
      top: { halfWidth: 62, lengthX: [70, 950] },
      callouts: [
        { n: 1, x: 470, y: 112, tx: 300, ty: 60, label: "5.0L TWIN-TURBO V8 · 1,600 HP (E85) · 8,500 RPM" },
        { n: 2, x: 850, y: 128, tx: 700, ty: 84, label: "ACTIVE REAR WING · UP TO 1,400 KG DOWNFORCE" },
        { n: 3, x: 640, y: 214, tx: 560, ty: 300, label: "9-SPEED LIGHT SPEED TRANSMISSION (LST)" },
        { n: 4, x: 280, y: 268, tx: 150, ty: 322, label: "CARBON MONOCOQUE · 65,000 NM/DEG STIFFNESS" }
      ]
    },
    three: {
      sections: [
        { x: -2.47, w: 0.30, b: 0.36, t: 0.58, n: 2.4 },
        { x: -2.35, w: 0.52, b: 0.24, t: 0.60, n: 2.6 },
        { x: -2.05, w: 0.68, b: 0.17, t: 0.63, n: 2.8 },
        { x: -1.55, w: 0.75, b: 0.15, t: 0.66, n: 3.0 },
        { x: -1.05, w: 0.72, b: 0.14, t: 0.71, n: 3.0 },
        { x: -0.55, w: 0.78, b: 0.13, t: 0.99, n: 2.7 },
        { x: -0.05, w: 0.80, b: 0.13, t: 1.14, n: 2.5 },
        { x: 0.45, w: 0.78, b: 0.13, t: 1.09, n: 2.5 },
        { x: 0.95, w: 0.82, b: 0.14, t: 0.87, n: 2.7 },
        { x: 1.55, w: 0.88, b: 0.15, t: 0.77, n: 2.8 },
        { x: 2.10, w: 0.86, b: 0.18, t: 0.73, n: 2.6 },
        { x: 2.47, w: 0.66, b: 0.27, t: 0.66, n: 2.4 }
      ],
      canopy: [
        { x: -0.80, w: 0.55, b: 0.66, t: 0.86, n: 2.4 },
        { x: -0.40, w: 0.66, b: 0.68, t: 1.15, n: 2.1 },
        { x: 0.10, w: 0.68, b: 0.68, t: 1.17, n: 2.1 },
        { x: 0.50, w: 0.60, b: 0.66, t: 1.02, n: 2.2 },
        { x: 0.85, w: 0.46, b: 0.62, t: 0.84, n: 2.5 }
      ],
      wheels: { r: 0.335, front: -1.55, rear: 1.55, track: 0.80 },
      wing: { x: 2.15, y: 1.12, span: 1.95, chord: 0.50, tilt: 0.18 },
      features: ["fairings", "splitter", "fin"]
    },
    specs: {
      External: [
        ["Length", "4,950 mm"], ["Width", "2,040 mm"], ["Height", "1,210 mm"], ["Wheelbase", "2,700 mm"],
        ["Kerb weight", "≈ 1,420 kg"], ["Body", "Pre-impregnated carbon fibre"],
        ["Aerodynamics", "Active rear wing · up to 1,400 kg downforce"],
        ["Wheels", "Forged aluminium centre-lock, 21″ front / 22″ rear"]
      ],
      Internal: [
        ["Engine", "5.0L twin-turbo V8 (flat-plane, no flywheel)"],
        ["Power", "1,600 hp @ 8,500 rpm on E85 · 1,280 hp on petrol"],
        ["Torque", "1,500 Nm @ 5,100 rpm"],
        ["Transmission", "9-speed Light Speed Transmission — 9 clutches, no fixed gears"],
        ["Drivetrain", "Rear-wheel drive, electronic differential"],
        ["Chassis", "Carbon monocoque, 65,000 Nm/° torsional rigidity"],
        ["Redline", "8,500 rpm"]
      ],
      Performance: [
        ["0–100 km/h", "≈ 2.5 s"], ["Top speed", "≈ 483 km/h (Jesko Absolut, theoretical)"],
        ["Power-to-weight", "≈ 1,126 hp / tonne"], ["Brakes", "Carbon-ceramic, 410 mm front"],
        ["Tires", "Michelin Pilot Sport Cup 2, bespoke compound"]
      ]
    }
  },
  {
    id: "chiron",
    name: "Bugatti Chiron",
    short: "CHIRON",
    tagline: "1,500 metric horses from a quad-turbo W16 — the apex predator of Grand Touring.",
    accent: "#3d7bff",
    accent2: "#ff3b3b",
    body: "#0b1226",
    model: {
      path: "models/chiron.glb",
      len: 4.54,
      rotY: -Math.PI / 2,
      paintMats: ["paint_primary"],
      paintColor: "#1440a8"
    },
    stats: { power: 1500, zeroTo100: 2.4, topSpeed: 420, weight: 1995 },
    blueprint: {
      side: {
        body: "M 60 266 C 52 246 56 234 84 226 C 140 214 202 208 252 204 C 292 200 312 198 332 192 C 362 140 412 116 470 114 C 522 112 562 128 592 152 C 642 172 702 182 762 184 C 832 186 892 182 930 178 C 948 176 954 190 954 210 L 954 248 C 954 258 946 266 934 266 L 838 266 A 56 56 0 0 1 726 266 L 340 266 A 56 56 0 0 1 228 266 L 76 266 Z",
        canopy: "M 348 190 C 378 148 420 122 470 120 C 516 118 552 132 580 154 L 620 174 L 362 192 Z",
        cline: "M 486 264 C 476 204 506 152 566 132",
        wing: "M 856 184 L 866 158 M 900 182 L 908 158 M 848 156 L 926 152 L 928 164 L 850 168 Z",
        details: [
          "M 70 238 C 90 224 130 220 168 222 C 130 232 100 244 84 258 Z",
          "M 84 226 C 96 244 100 254 102 264",
          "M 640 186 L 700 202 L 760 200",
          "M 954 214 L 936 218 L 936 240 L 954 244",
          "M 240 262 L 300 262 M 250 252 L 292 252"
        ],
        intakes: "M 596 156 L 636 148 L 660 162 L 620 170 Z",
        wheels: { front: 284, rear: 782, r: 44 }
      },
      top: { halfWidth: 64, lengthX: [76, 944] },
      callouts: [
        { n: 1, x: 480, y: 104, tx: 300, ty: 60, label: "8.0L QUAD-TURBO W16 · 1,500 PS @ 6,700 RPM" },
        { n: 2, x: 880, y: 148, tx: 700, ty: 84, label: "DEPLOYABLE HYDRAULIC REAR WING" },
        { n: 3, x: 700, y: 266, tx: 560, ty: 300, label: "7-SPEED DSG · AWD · 1,600 NM @ 2,000 RPM" },
        { n: 4, x: 120, y: 232, tx: 120, ty: 322, label: "SIGNATURE C-LINE · FULL CARBON MONOCOQUE" }
      ]
    },
    three: {
      sections: [
        { x: -2.27, w: 0.34, b: 0.38, t: 0.62, n: 2.4 },
        { x: -2.10, w: 0.60, b: 0.24, t: 0.66, n: 2.6 },
        { x: -1.70, w: 0.74, b: 0.18, t: 0.72, n: 2.8 },
        { x: -1.25, w: 0.80, b: 0.16, t: 0.78, n: 3.0 },
        { x: -0.75, w: 0.78, b: 0.15, t: 0.84, n: 3.0 },
        { x: -0.25, w: 0.82, b: 0.14, t: 1.10, n: 2.6 },
        { x: 0.30, w: 0.82, b: 0.14, t: 1.12, n: 2.6 },
        { x: 0.85, w: 0.80, b: 0.15, t: 0.98, n: 2.7 },
        { x: 1.45, w: 0.82, b: 0.16, t: 0.86, n: 2.8 },
        { x: 1.95, w: 0.80, b: 0.20, t: 0.80, n: 2.6 },
        { x: 2.27, w: 0.62, b: 0.30, t: 0.74, n: 2.4 }
      ],
      canopy: [
        { x: -0.60, w: 0.60, b: 0.78, t: 0.95, n: 2.3 },
        { x: -0.20, w: 0.70, b: 0.80, t: 1.13, n: 2.1 },
        { x: 0.30, w: 0.72, b: 0.80, t: 1.15, n: 2.1 },
        { x: 0.70, w: 0.64, b: 0.78, t: 1.02, n: 2.2 },
        { x: 1.05, w: 0.50, b: 0.74, t: 0.88, n: 2.4 }
      ],
      wheels: { r: 0.34, front: -1.45, rear: 1.45, track: 0.82 },
      wing: { x: 2.00, y: 0.95, span: 1.35, chord: 0.35, tilt: 0.12 },
      features: ["cline", "horseshoe"]
    },
    specs: {
      External: [
        ["Length", "4,544 mm"], ["Width", "2,038 mm"], ["Height", "1,212 mm"], ["Wheelbase", "2,711 mm"],
        ["Kerb weight", "≈ 1,995 kg"], ["Body", "Carbon fibre over aluminium monocoque"],
        ["Aerodynamics", "Deployable rear wing, 4-mode aero"],
        ["Wheels", "Forged aluminium, 21″ front / 21″ rear"]
      ],
      Internal: [
        ["Engine", "8.0L quad-turbo W16"],
        ["Power", "1,500 PS (1,479 hp) @ 6,700 rpm"],
        ["Torque", "1,600 Nm @ 2,000–6,000 rpm"],
        ["Transmission", "7-speed dual-clutch DSG"],
        ["Drivetrain", "Permanent all-wheel drive"],
        ["Chassis", "Carbon fibre monocoque"],
        ["Redline", "6,800 rpm"]
      ],
      Performance: [
        ["0–100 km/h", "2.4 s"], ["Top speed", "420 km/h (electronically limited for the tires)"],
        ["Power-to-weight", "≈ 752 hp / tonne"], ["Brakes", "Carbon-ceramic, 420 mm front / 400 mm rear"],
        ["Tires", "Michelin Pilot Sport Cup 2 — 285/30 R21 · 355/25 R21"]
      ]
    }
  },
  {
    id: "zonda",
    name: "Pagani Zonda Tricolore",
    short: "ZONDA TRICOLORE",
    tagline: "1 of 3. A 7.3-litre AMG V12 scream wrapped in the Italian flag — art on carbon-titanium bones.",
    accent: "#00e676",
    accent2: "#ffd600",
    body: "#0d1a14",
    model: {
      path: "models/zonda.glb",
      len: 4.43,
      rotY: -Math.PI / 2
    },
    stats: { power: 670, zeroTo100: 2.6, topSpeed: 350, weight: 1070 },
    blueprint: {
      side: {
        body: "M 60 270 C 54 252 58 240 80 234 L 190 228 C 240 224 282 220 316 214 C 350 158 400 128 460 122 C 512 116 552 132 588 158 C 632 178 692 186 752 186 L 900 180 C 935 178 950 186 952 204 L 952 252 C 952 262 944 270 930 270 L 836 270 A 58 58 0 0 1 720 270 L 342 270 A 58 58 0 0 1 226 270 L 74 270 Z",
        canopy: "M 336 212 C 366 162 408 132 462 126 C 508 122 546 136 578 160 L 616 178 L 350 214 Z",
        wing: "M 792 182 L 806 138 M 880 180 L 892 138 M 778 136 L 950 126 L 954 142 L 782 152 Z",
        details: [
          "M 84 234 L 72 248 L 96 248 Z",
          "M 890 232 L 918 232 M 890 242 L 918 242 M 890 252 L 918 252",
          "M 640 188 L 700 208 L 780 204",
          "M 952 214 L 934 218 L 934 240 L 952 244",
          "M 250 262 L 306 262"
        ],
        intakes: "M 584 160 L 626 152 L 650 166 L 610 174 Z",
        tricolore: "M 380 190 C 400 160 430 140 470 134 M 400 196 C 420 168 448 150 486 142 M 420 202 C 440 176 466 160 502 150",
        wheels: { front: 276, rear: 774, r: 46 }
      },
      top: { halfWidth: 60, lengthX: [70, 950] },
      callouts: [
        { n: 1, x: 470, y: 110, tx: 300, ty: 60, label: "7.3L NATURALLY-ASPIRATED AMG V12 · 670 HP" },
        { n: 2, x: 862, y: 118, tx: 700, ty: 84, label: "FIXED CARBON REAR WING · PAGANI AERO" },
        { n: 3, x: 904, y: 244, tx: 620, ty: 300, label: "CENTRE-EXIT QUAD TITANIUM EXHAUST" },
        { n: 4, x: 300, y: 270, tx: 150, ty: 322, label: "CARBO-TITANIUM MONOCOQUE · 1 OF 3 BUILT" }
      ]
    },
    three: {
      sections: [
        { x: -2.44, w: 0.30, b: 0.32, t: 0.55, n: 2.4 },
        { x: -2.30, w: 0.50, b: 0.20, t: 0.58, n: 2.6 },
        { x: -1.95, w: 0.66, b: 0.15, t: 0.62, n: 2.8 },
        { x: -1.54, w: 0.78, b: 0.14, t: 0.68, n: 2.9 },
        { x: -1.05, w: 0.70, b: 0.13, t: 0.70, n: 3.0 },
        { x: -0.50, w: 0.76, b: 0.13, t: 1.02, n: 2.6 },
        { x: 0.05, w: 0.78, b: 0.13, t: 1.10, n: 2.4 },
        { x: 0.60, w: 0.74, b: 0.13, t: 1.00, n: 2.5 },
        { x: 1.05, w: 0.78, b: 0.14, t: 0.84, n: 2.7 },
        { x: 1.54, w: 0.86, b: 0.14, t: 0.76, n: 2.8 },
        { x: 2.10, w: 0.84, b: 0.18, t: 0.72, n: 2.6 },
        { x: 2.44, w: 0.62, b: 0.28, t: 0.68, n: 2.4 }
      ],
      canopy: [
        { x: -0.65, w: 0.52, b: 0.66, t: 0.88, n: 2.1 },
        { x: -0.25, w: 0.64, b: 0.68, t: 1.10, n: 1.9 },
        { x: 0.20, w: 0.66, b: 0.68, t: 1.12, n: 1.9 },
        { x: 0.60, w: 0.58, b: 0.66, t: 0.98, n: 2.0 },
        { x: 0.95, w: 0.44, b: 0.62, t: 0.82, n: 2.2 }
      ],
      wheels: { r: 0.335, front: -1.54, rear: 1.54, track: 0.80 },
      wing: { x: 2.20, y: 1.18, span: 1.85, chord: 0.46, tilt: 0.20 },
      features: ["exhaust4", "canards", "scoop"]
    },
    specs: {
      External: [
        ["Length", "≈ 4,885 mm"], ["Width", "≈ 2,014 mm"], ["Height", "≈ 1,041 mm"], ["Wheelbase", "≈ 2,950 mm"],
        ["Dry weight", "≈ 1,070 kg"], ["Body", "Carbo-titanium weave, exposed"],
        ["Livery", "Tricolore — inspired by the Frecce Tricolori aerobatic team"],
        ["Production", "3 units · 150th anniversary of Italian unification (2011)"]
      ],
      Internal: [
        ["Engine", "7.3L naturally-aspirated Mercedes-AMG V12"],
        ["Power", "670 hp @ ≈ 8,000 rpm"],
        ["Torque", "780 Nm"],
        ["Transmission", "6-speed sequential, cross-gate lever"],
        ["Drivetrain", "Rear-wheel drive"],
        ["Chassis", "Carbon-titanium monocoque"],
        ["Redline", "≈ 8,200 rpm"]
      ],
      Performance: [
        ["0–100 km/h", "≈ 2.6 s"], ["Top speed", "≈ 350 km/h"],
        ["Power-to-weight", "≈ 626 hp / tonne"], ["Brakes", "Brembo carbon-ceramic"],
        ["Exhaust", "Centre-exit quad titanium pipes"]
      ]
    }
  }
];
