---
title: Ray tracing in Rust
summary: A small 3D renderer written in Rust by following a C++ tutorial. It was my first larger Rust project, made to get more familiar with the language.
section: tech-sharing
date: May – Jun 2022
category: Rust / 3D graphics
tags: [Rust]
cover: /images/projects/ray-tracing.webp
links:
  github: https://github.com/hsinpa/RayTracing
---

## Why I made it

I like Rust, in the same way I like C++. But by 2022 I had only written small things in it, and I wanted to know the language better.

So I followed [Ray Tracing in One Weekend](https://raytracing.github.io/books/RayTracingInOneWeekend.html), a free book about making 3D pictures by calculating how light travels through a scene. Its code is in C++, and I wrote mine in Rust.

These are the main steps. I later adjusted the camera, ground color and image quality of the last picture:

![A sphere in rainbow colors on a bright green ground](/images/projects/ray-tracing-normals.webp "1. Spheres, colored by the direction of the surface")
![A gray sphere on a gray ground, with a soft shadow](/images/projects/ray-tracing-diffuse.webp "2. A matte surface with a soft shadow")
![A matte red sphere between two metal spheres](/images/projects/ray-tracing-metal.webp "3. Metal")
![A blue sphere between a glass sphere and a gold metal sphere](/images/projects/ray-tracing.webp "4. The finished version, with glass on the left")

## Drawing the pixels

The book saves the picture as an image file. I wanted to see it in a window, so I used [pixels](https://github.com/parasyte/pixels), a small Rust library that shows an array of pixel colors on the screen.

## Why I choose Rust

Rust and C++ are both fast, and C++ gives me more freedom. For a new project, I would choose Rust more often:

- **Null safety.** A C++ pointer can be null, and using it without a check can crash the program. Rust makes me handle the empty case before the code compiles.
- **Memory management.** C++ has smart pointers, which I like, but they are optional. Rust releases memory automatically by default.
- **Consistent code.** Rust code tends to follow the same patterns, so a teammate's code is easier to read. Other languages often need a linter, a tool that checks code style.
- **Package manager.** Cargo comes with Rust. C++ has vcpkg and Conan, but they don't have every library.

In 2026 I chose Rust again for my [agent harness](/projects/agent-harness), an AI agent that runs in the terminal. Python would be fast enough, but I like having the extra speed available.

## What I found difficult

The hard part was lifetimes: the way Rust checks that borrowed data still exists while it is in use. I ran into them when several spheres had to share one material. For example, the glass ball in the last picture is hollow, so its outer and inner spheres use the same glass.

**Problem.** At first, each sphere borrowed its material. Rust then requires a lifetime on the sphere, the `'a` below, and on the code that uses it. My program didn't compile.

```rust
// Simplified
struct Sphere<'a> {
    material: &'a Material,
}
```

**Solution.** I let the spheres own the material together, with a Rust type called `Rc` (reference counted).

```rust
struct Sphere {
    material: Rc<Material>,
}
```

**Result.** The lifetime is gone, and the material is released when the last sphere using it is gone.
