---
layout: ../../layouts/PostLayout.astro
title: 'Vector2'
author: 'Zach'
---

# Vector2
## Description
## Tutorials
## Properties
## Constructors
## Methods
## Operators
## Enumerations
## Constants
## Property Descriptions
## Constructor Descriptions
## Method Descriptions
## Operator Descriptions

> [YouTube](https://www.youtube.com)
> 
> [YouTube](https://www.youtube.com)
> 
>[YouTube](https://www.youtube.com)

```lua
--This is a fenced code block
local vec = Vector2.new(10, 20)
```

Use the <abbr data="A 2D vector using floating point coordinates">Vector2</abbr> method for grid placement.
# List of every Binding

| Method                         | Description                                                         |
|:-------------------------------|:--------------------------------------------------------------------|
| `Vector2.new(x, y)`            | Creates a new Vector2 with value of (x, y)                          |
| `Vector3.new(x, y, z)`         | Creates a new Vector3 with value of (x, y, z)                       |
| `Vector4.new(x, y, z, w)`      | Creates a new Vector4 with value of (x, y, z, w)                    |
| `Vector2.length()`             | Normalizes the vector2 in-place                                     |
| `set_point_disabled(id, bool)` | Disables or enables a point for pathfinding (useful for obstacles). |

## Quick Workflow
1.  **Setup**: Loop through your game grid and use `add_point()` for every walkable coordinate.
2.  **Connect**: Use `connect_points()` to link neighboring tiles (Up, Down, Left, Right).
3.  **Navigate**: When an NPC needs to move, call `get_point_path(start, end)` and have the character follow the resulting list of positions.

---

## Implementation Note
`AStar2D` is essentially a wrapper for `AStar3D` that enforces 2D coordinates, making it much easier to use for top-down or side-scrolling projects.