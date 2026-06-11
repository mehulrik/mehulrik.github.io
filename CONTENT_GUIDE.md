# BrightBuild Content Guide

This site is designed so most updates happen in simple text files.

## Change Your Email

Open `_config.yml` and replace:

```yml
email: you@example.com
```

with your real contact email.

## Add An Education App

Open `_data/education.yml` and add a new item:

```yml
- title: Human Body Explorer
  subtitle: Biology App
  description: Learn about organs, body systems, and how they work together.
  url: /apps/human-body/
  tag: Biology
  date: 2026-06-12
  accent: science
  icon: flask
```

## Add An Entertainment Game

Open `_data/entertainment.yml` and add a new item:

```yml
- title: Puzzle Runner
  subtitle: Brain Game
  description: Solve quick puzzles while racing against time.
  url: /games/puzzle-runner/
  tag: Puzzle
  date: 2026-06-12
  accent: meteor
  icon: meteor
```

## Add A Blog Post

Create a new file in `_posts`.

The file name should look like this:

```text
2026-06-12-my-new-post.md
```

Start the file with:

```md
---
title: "My New Post"
category: Update
---

Write your article here.
```

## Change The Spotlight Pick

Open `_data/spotlight.yml` and update the title, description, link, and button text.

## Add Weekly Quotes

Open `_data/quotes.yml` and add a new quote:

```yml
- text: Learning never exhausts the mind.
  author: Leonardo da Vinci
```

