# Turtlez.co

Turtlez.co is my personal website, software development portfolio,
and independent creative platform.

I wanted to build a website that felt like an extension of my
personality rather than a traditional portfolio template.
The website itself is an ongoing software project, combining
interactive design, animation, and experimental web mechanics
with a collection of my previous and current work.

The long-term goal of Turtlez is to create a home for everything
I make, including software, games, and other creative projects.

**[Visit Turtlez.co](https://turtlez.co)**

![Turtlez.co interactive homepage](docs/homepage.webp)

## Features

- Interactive homepage with draggable stickers
- Custom momentum-based sticker movement and boundary collisions
- Alpha-based image hit detection
- Transformation-aware pointer coordinate mapping
- Mouse and touchscreen interaction
- Animated sticker pickup and release effects
- Interactive hover effects and idle animations
- Animated navigation with reusable GSAP timelines
- Responsive layouts
- Software and application portfolio
- Playable game archive
- Lavender Engine API documentation
- Reusable Astro components and page layouts

## Technology Stack

| Technology   | Purpose                                   |
| ------------ | ----------------------------------------- |
| Astro        | Web framework and page rendering          |
| TypeScript   | Client-side logic and interaction systems |
| Tailwind CSS | Styling and responsive layouts            |
| GSAP         | Animations and interactive effects        |
| HTML Canvas  | Image alpha sampling                      |
| DOMMatrix    | Coordinate transformations                |
| Markdown     | Technical documentation                   |
| Vite         | Development and build tooling             |
| Netlify      | Hosting and deployment                    |

## Architecture

Turtlez.co separates page rendering, presentation, animation,
and interaction logic into independent systems.

Astro provides the page structure and reusable components,
while TypeScript modules manage interactive behavior on
the client.

Most of the website consists of content-driven pages that
do not require a persistent client-side application framework.
JavaScript is used primarily where interactive behavior is needed.

### Project Structure

```text
Turtlez.co/
├── public/
│   └── Static assets
├── src/
│   ├── assets/
│   ├── components/
│   ├── layouts/
│   ├── pages/
│   │   ├── docs/
│   │   ├── index.astro
│   │   ├── about.astro
│   │   ├── projects.astro
│   │   └── games.astro
│   ├── scripts/
│   │   ├── home.ts
│   │   ├── home-animations.ts
│   │   ├── home-navigation.ts
│   │   └── stickers/
│   │       ├── sticker-animations.ts
│   │       ├── sticker-controller.ts
│   │       └── sticker-hit-test.ts
│   └── styles/
│       ├── global.css
│       └── portfolio.css
├── astro.config.mjs
├── package.json
└── README.md
```

### Application Systems

| System              | Responsibility                                          |
| ------------------- | ------------------------------------------------------- |
| Home Controller     | Initialization of homepage systems                      |
| Home Animations     | Entrance sequences and visual effects                   |
| Home Navigation     | Menu state and animated navigation                      |
| Sticker Controller  | Pointer input, interaction state, and sticker selection |
| Sticker Animations  | Movement, rotation, momentum, and visual feedback       |
| Sticker Hit Testing | Image alpha sampling and coordinate transformation      |
| Portfolio Layout    | Shared page structure and navigation                    |
| Project Components  | Reusable presentation of software and games             |
| Documentation       | Markdown-based technical reference pages                |

## Interactive Sticker System

One of the primary technical features of Turtlez.co is its
interactive sticker playground.

Rather than treating images as ordinary draggable HTML
elements, the website implements its own interaction
and movement systems.

The stickers support:

- Pointer-based dragging
- Touchscreen dragging
- Animated pickup and release
- Momentum-based movement
- Boundary collisions
- Dynamic stacking order
- Randomized rotation
- Hover effects
- Idle animations

The system is divided into three independent TypeScript
modules responsible for input, animation, and hit detection.

### Alpha-Based Hit Detection

Transparent images normally respond to pointer events
within their rectangular bounding boxes, including areas
where no visible image exists.

For the sticker playground, I wanted interaction to occur
only when the pointer was over a visible part of a sticker.

The hit detection system uses the HTML Canvas API to
sample and cache image pixel data.

When a pointer interaction occurs, the system converts
the pointer's viewport coordinates into the sticker's
local coordinate space and samples the corresponding
alpha channel.

```text
Pointer coordinates
        |
        v
Viewport-to-local transformation
        |
        v
Image pixel coordinates
        |
        v
Cached alpha channel lookup
        |
        v
Interaction result
```

CSS transformations are accounted for using the browser's
DOMMatrix and DOMPoint APIs, allowing hit detection to
remain consistent when stickers are rotated, scaled,
or translated.

Caching the image data avoids repeatedly drawing images
to a canvas during pointer movement.

For overlapping stickers, the system considers their
stacking order when determining which sticker should
receive the interaction.

### Movement and Animation

Sticker movement is managed independently from pointer
input.

The animation system handles dragging, release velocity,
rotation, boundary responses, and visual feedback.

When a sticker is released, its movement can continue
based on the preceding pointer interaction, giving it
a more physical and playful feeling than conventional
HTML drag-and-drop behavior.

GSAP is used to manage animated transitions and
visual effects.

## Navigation System

The homepage navigation is designed as part of the
interactive experience rather than as a conventional
navigation bar.

The TURTLEZ title functions as an animated menu trigger.

Its navigation system includes:

- Layered title typography
- Animated outline transformations
- Underline reveal animations
- Staggered menu item transitions
- Reversible animation timelines
- Automatic introduction sequences

The navigation timeline is reusable, allowing the menu
to transition between its open and closed states without
constructing a new animation for every interaction.

## Website Design

The visual identity of Turtlez.co is intentionally playful,
with inspiration from independent websites, internet culture,
game interfaces, and expressive typography.

The design combines:

- Oversized typography
- High-contrast colors
- Hot pink accents
- Slanted and outlined text
- Asymmetrical compositions
- Interactive visual elements
- Custom animation sequences

The homepage serves as the experimental side of the
website, while the interior pages provide a more structured
presentation of my work.

Both share a consistent visual identity.

## Website Pages

| Route             | Description                                          |
| ----------------- | ---------------------------------------------------- |
| `/`               | Interactive homepage                                 |
| `/projects`       | Software development portfolio                       |
| `/games`          | Games, prototypes, and playable experiments          |
| `/about`          | Personal introduction and frequently asked questions |
| `/docs/Dashboard` | Lavender Engine documentation                        |

### Software Portfolio

The projects page contains a selection of my software
development work, including native applications, game
development frameworks, collaborative projects, and
programming experiments.

Featured projects include:

- Loft Notes — Native iOS and iPadOS application
- Lavender — C++ and Lua game development framework
- Seamless — Collaborative .NET MAUI application
- Turtlez.co — Interactive web development project
- Daisy — Experimental Go game development framework
- Chess Encryption — C++ encoding and encryption experiment

### Game Archive

The games page preserves earlier game development
projects and playable experiments.

These projects represent different stages of my
development experience, from early prototypes to
games built using my own development frameworks.

Additional games are available on my
[itch.io page](https://0turtlez.itch.io/).

### Technical Documentation

Turtlez.co also hosts the API documentation for
[Lavender Engine](https://github.com/0Turtlez/LavenderEngine),
my experimental C++ game engine.

The documentation covers the engine's Lua scripting API,
including:

- Scene and object management
- Sprites and textures
- Keyboard input
- Audio
- Vectors and transformations
- Rotation and scaling
- Mathematical utilities

[View Lavender Engine Documentation](https://turtlez.co/docs/Dashboard)

## Local Development

### Prerequisites

- Node.js
- npm
- Git

### Clone the Repository

```bash
git clone https://github.com/0Turtlez/Turtlez.co.git
cd Turtlez.co
```

### Install Dependencies

```bash
npm ci
```

If a package lockfile is not available, use:

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

The website should be available at:

```text
http://localhost:4321
```

### Production Build

```bash
npm run build
```

### Preview the Production Build

```bash
npm run preview
```

## Available Commands

| Command           | Description                            |
| ----------------- | -------------------------------------- |
| `npm install`     | Install project dependencies           |
| `npm ci`          | Install dependencies from the lockfile |
| `npm run dev`     | Start the development server           |
| `npm run build`   | Generate the production build          |
| `npm run preview` | Preview the production build           |
| `npm run astro`   | Execute Astro CLI commands             |

## Deployment

Turtlez.co is hosted on Netlify.

The production build is generated through Astro using
the Netlify integration.

```text
Source Repository
        |
        v
Dependency Installation
        |
        v
Astro Production Build
        |
        v
Netlify Deployment
        |
        v
Turtlez.co
```

## What I Learned

Turtlez.co has been an opportunity to explore web
development beyond traditional static content websites.

Throughout development, I have worked with:

- TypeScript application architecture
- Browser event handling
- Pointer and touchscreen input
- Two-dimensional coordinate transformations
- Pixel-level image sampling
- Canvas-based image processing
- Animation timelines and state management
- Momentum-based interactive movement
- Responsive web design
- Component-based development
- Static and server-rendered web architecture
- Production build configuration
- Web hosting and deployment

The website has helped me better understand how the
browser's native APIs can be combined with modern
frameworks to create custom interactive experiences.

## Project Status

**Active Development**

Turtlez.co is an ongoing project that evolves alongside
my interests and development experience.

The current focus is establishing a cohesive platform
for my software development projects, game releases,
and technical documentation.

Future additions may include:

- Expanded project documentation
- Development articles and retrospectives
- Additional interactive web experiments
- New game releases
- Creative media and independent productions
- Additional accessibility and performance improvements

The goal is not to build a website that is permanently
finished, but to build a platform that can grow with
everything I create.

## About the Developer

**Zachary Davis**

Software developer, game developer, and founder of
Turtlez LLC.

My interests include software engineering, game
development, interactive design, and the technology
behind creative experiences.

I enjoy experimenting with different technologies,
building systems from the ground up, and learning
through practical projects.

- [Website](https://turtlez.co)
- [GitHub](https://github.com/0Turtlez)
- [itch.io](https://0turtlez.itch.io/)

---

Built with curiosity by Turtlez.
