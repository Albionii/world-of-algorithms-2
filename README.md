# World of Algorithms 2

> A tribute to the original *World of Algorithms* — picked up where it left off. An interactive, step-by-step algorithm visualiser: pick an algorithm, edit the graph, and watch it run in this demo below.

**[Live Demo →](https://albionii.github.io/world-of-algorithms-2)**

---

## Overview

**World of Algorithms 2** is a browser-based visualisation tool for classic computer-science algorithms spanning graph traversal, shortest paths, minimum spanning trees, string search, compression, tries, and regular expressions and more to be created in the future. Every algorithm plays out one instruction at a time — with the active code line highlighted — so you can build real intuition for how each one works.

This project is the predecessor to the original *World of Algorithms*, which was left unfinished.

---

## Features

- **Step-by-step playback** — play, pause, step forward/back, or jump to any point on the progress bar
- **Live-editable graph canvas** — drag nodes, add/delete nodes and edges, edit weights in-place; the algorithm recomputes instantly
- **Code drawer** — view the actual Java implementation behind each algorithm with the active line highlighted at every step
- **Real-time state panel** — side panel reflects internal algorithm state (distance table, MST edges, topological order, etc.) at every step
- **Directed / undirected & weighted / unweighted** — toggle modes on the fly via the Tweaks panel
- **Randomise** — generate a fresh random 8-vertex graph with one click
- **Light & dark themes** — change themes via the Tweaks panel
- **Playback speeds** — 0.5×, 1×, 2×, 4×

---

## Algorithms

| Category | Algorithms |
|---|---|
| **Graphs** | Breadth-First Search (BFS), Depth-First Search (DFS), Connected Components, Topological Sort |
| **Shortest Paths** | Dijkstra, A\* (Euclidean heuristic), Bellman-Ford |
| **Minimum Spanning Tree** | Kruskal, Prim (Lazy), Prim (Eager) |
| **String Search** | Boyer-Moore, Knuth-Morris-Pratt (KMP), Rabin-Karp |
| **Tries** | Ternary Search Trie (TST) |
| **Compression** | Huffman Coding, LZW |
| **Regex / NFA** | ε-NFA Simulation (Princeton-style) |

---

## How to Use

### Run locally

To use this locally, you need to have `npx` installed, which comes with `npm` package manager.

```bash
# Clone the repo
git clone https://github.com/albionii/world-of-algorithms-2.git
cd world-of-algorithms-2

# Open in browser (Linux/macOS)
npx serve
```

### Canvas controls

| Action | Result |
|---|---|
| `scroll` | Zoom in / out (anchored at cursor) |
| `shift` + `drag` | Pan the canvas |
| `drag` node | Move it (edges follow) |
| `double-click` node | Set as source vertex |
| `right-click` node / edge | Delete it |
| `click` edge weight | Edit in place |
| **+ Node** button → click canvas | Drop a new vertex |
| **+ Edge** button → click two nodes | Connect them |
| **1:1** button | Reset zoom & pan |

### Playback controls

| Control | Action |
|---|---|
| ▶ / ⏸ | Play / Pause |
| ◀ / ▶ | Step back / forward one instruction |
| Progress bar | Click to jump to any step |
| Speed pill | 0.5×, 1×, 2×, 4× |

---

## Project Structure

```
world-of-algorithms/
├── index.html              # Entry point — loads all scripts, splash screen
├── assets/
│   ├── app.css             # All styling (light + dark themes)
│   └── woa-logo.png        # Brand logo
└── src/
    ├── app.jsx             # Root React component, categories & routing
    ├── graph.jsx           # Interactive SVG graph canvas
    ├── panels.jsx          # State tables for each algorithm
    ├── tweaks-panel.jsx    # Settings panel (theme, speed, directed/weighted)
    ├── tweaks-host.jsx     # Tweaks panel host / message bridge
    └── algorithms/
        ├── shared.jsx          # Shared graph utilities
        ├── bfs.jsx             # Breadth-First Search
        ├── dfs.jsx             # Depth-First Search
        ├── connected-components.jsx
        ├── topological.jsx     # Topological Sort
        ├── dijkstra.jsx        # Dijkstra's algorithm
        ├── astar.jsx           # A* Search
        ├── bellman-ford.jsx    # Bellman-Ford
        ├── kruskal.jsx         # Kruskal's MST
        ├── prim-lazy.jsx       # Prim's (lazy)
        ├── prim-eager.jsx      # Prim's (eager)
        ├── boyer-moore.jsx     # Boyer-Moore string search
        ├── kmp.jsx             # Knuth-Morris-Pratt
        ├── rabin-karp.jsx      # Rabin-Karp
        ├── tst.jsx             # Ternary Search Trie
        ├── huffman.jsx         # Huffman Coding
        ├── lzw.jsx             # LZW Compression
        └── nfa.jsx             # ε-NFA Regex Simulation
```

---

## Tech Stack

| Technology | Role |
|---|---|
| HTML + CSS | Structure & styling (light/dark themes, animations) |
| React 18 (CDN) | UI components & state management |
| Babel Standalone (CDN) | In-browser JSX transpilation |
| Plain JavaScript | Algorithm logic, canvas rendering |

No bundler, no npm, no build step.

---

## Credits

Algorithm pseudocode and data structures are based on [*Algorithms, 4th Edition*](https://algs4.cs.princeton.edu/) by Robert Sedgewick & Kevin Wayne (Princeton University).
