---
layout: ../../layouts/PostLayout.astro
title: 'Vector3'
author: 'Zach'
---

# Vector3
3D vector using floating point numbers

[//]: # (## Description)

[//]: # (## Tutorials)
## Properties

| Type  | Variable |
|-------|----------|
| float | x        |
| float | y        |
| float | z        |

## Constructors

| Return Type | Constructor      | Value           |
|-------------|------------------|-----------------|
| Vector3     | Vector3()        | (0.0, 0.0, 0.0) |
| Vector3     | Vector3(x, y, z) | (x, y, z)       |

## Methods

| Return Type | Method      |
|-------------|-------------|
| float       | length()    |
| Vector3     | normalize() |
|             |             |
|             |             |

## Operators
## Enumerations
## Constants
## Property Descriptions
## Constructor Descriptions
## Method Descriptions
## Operator Descriptions

[//]: # ()
[//]: # (> [YouTube]&#40;https://www.youtube.com&#41;)

[//]: # (> )

[//]: # (> [YouTube]&#40;https://www.youtube.com&#41;)

[//]: # (> )

[//]: # (>[YouTube]&#40;https://www.youtube.com&#41;)

[//]: # ()
[//]: # (```lua)

[//]: # (--This is a fenced code block)

[//]: # (local vec = Vector2.new&#40;10, 20&#41;)

[//]: # (```)

[//]: # ()
[//]: # (Use the <abbr data="A 2D vector using floating point coordinates">Vector2</abbr> method for grid placement.)

[//]: # (# List of every Binding)

[//]: # ()
[//]: # (| Method                         | Description                                                         |)

[//]: # (|:-------------------------------|:--------------------------------------------------------------------|)

[//]: # (| `Vector2.new&#40;x, y&#41;`            | Creates a new Vector2 with value of &#40;x, y&#41;                          |)

[//]: # (| `Vector3.new&#40;x, y, z&#41;`         | Creates a new Vector3 with value of &#40;x, y, z&#41;                       |)

[//]: # (| `Vector4.new&#40;x, y, z, w&#41;`      | Creates a new Vector4 with value of &#40;x, y, z, w&#41;                    |)

[//]: # (| `Vector2.length&#40;&#41;`             | Normalizes the vector2 in-place                                     |)

[//]: # (| `set_point_disabled&#40;id, bool&#41;` | Disables or enables a point for pathfinding &#40;useful for obstacles&#41;. |)

[//]: # ()
[//]: # (## Quick Workflow)

[//]: # (1.  **Setup**: Loop through your game grid and use `add_point&#40;&#41;` for every walkable coordinate.)

[//]: # (2.  **Connect**: Use `connect_points&#40;&#41;` to link neighboring tiles &#40;Up, Down, Left, Right&#41;.)

[//]: # (3.  **Navigate**: When an NPC needs to move, call `get_point_path&#40;start, end&#41;` and have the character follow the resulting list of positions.)

[//]: # ()
[//]: # (---)

[//]: # ()
[//]: # (## Implementation Note)

[//]: # (`AStar2D` is essentially a wrapper for `AStar3D` that enforces 2D coordinates, making it much easier to use for top-down or side-scrolling projects.)