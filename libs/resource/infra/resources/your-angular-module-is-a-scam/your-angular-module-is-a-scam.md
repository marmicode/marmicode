---
type: blog-post
title: Your Angular Module is a SCAM!
summary: |-
  Angular modules can bring some complexity to your app.
  Choosing the right modules architecture is tricky... but wait, do we really need modules?
releasedAt: 2019-03-13T00:00+01:00
duration: 4
picture: ./your-angular-module-is-a-scam.webp
topics: [angular, architecture]
---
Every time I am about to add a component to an Angular application, I feel like there is a bunch of people arguing in my head.
- Does it deserve a new NgModule?
- Will we re-use it soon?
- Who cares, we will refactor that when needed anyway.
- Yeah! But even with a great IDE, how straightforward is the refactoring?

---

# TL;DR

There’s a [new schematic](https://github.com/wishtack/wishtack-steroids/tree/master/packages/schematics) to generate Single Component Angular Modules.

```shell
yarn add @wishtack/schematics
yarn ng g @wishtack/schematics/scam hello-world
```

# Where It All Started

A while ago, I caught this Pull Request [https://github.com/angular/angular/pull/27481](https://github.com/angular/angular/pull/27481) from [Minko Gechev](https://twitter.com/mgechev) which shows that the Angular team might make NgModules optional in the future.

It inspired me to experiment a new [tagged template based syntax](/blog/a-new-syntax-for-angular-templates).

![ng-markup](./ng-markup.png)

The current problem with this approach is that in addition to involving a new syntax, we will have to wait for optional modules support.

By the way, here’s [Igor Minar](https://twitter.com/igorminar)’s reaction about my previous post and optional modules:

![New Template Syntax - Igor Minar Feedback](./new-template-syntax-igor-minar-feedback.png)

In the meantime, we have to consider another way to solve this situation.

# `NgModule` Refactoring Hell

One of the main challenges with `NgModule` is refactoring.

Given the following cute and tiny little module:

```javascript
@NgModule({
  declarations: [
    SandwichFormComponent,
    SandwichPreviewComponent
  ],
  imports: [
    MatButtonModule,
    MatCardModule,
    ReactiveFormsModule
  ]
})
export class CuteLittleSandwichModule {}
```

It is already a challenge to move [`SandwichFormComponent`](highlight://3) to another module.

For instance, it is hard to tell if [`MatButtonModule`](highlight://7) & [`MatCardModule`](highlight://8) should be kept, moved, or duplicated to the new module.

# SCAM!!!

What if we created one module for each component?

That is what the SCAM [backronym](https://en.wikipedia.org/wiki/Backronym) means. It stands for **Single Component Angular Module**.

> SCAM stands for Single Component Angular Module

As far as I know, this term was coined by [Lars Gyrup Brink Nielsen](https://twitter.com/LayZeeDK) in his article about [Tree-Shakable Component and Optional NgModules](https://blog.angularindepth.com/angular-revisited-tree-shakable-components-and-optional-ngmodules-329a4629276d).

I loved the concept so much that I created a simple schematic for that.

You can use it right away like this:

```shell
yarn add @wishtack/schematics
yarn ng g @wishtack/schematics:scam sandwich/sandwich-preview
```

This will generate the following file structure:

```
app/
  sandwich/
    sandwich-preview/
      sandwich-preview.component.ts|html|...
```

*`sandwich` directory is just for regrouping components, **there is no sandwich.module.ts** !*
*`SandwichPreviewModule` is inside `sandwich-preview.component.ts`.*

# 🧹 Say bye to `.module.ts`

In a response to this article, [Alex Rickabaugh](https://twitter.com/synalx) from the Angular Core Team suggested to just move the `NgModule` to the `.component.ts` file and simply get rid of the `.module.ts`.

It totally makes sense for two reasons:
- The component’s directory will be less cluttered.
- It should naturally discourage us from adding anything else to the module.
- Using IVy, when importing the component we will also trigger the build of the module without having to explicitly import it.

# What about directives & pipes

Well, same applies for directives & pipes. SDAM & SPAM?

# WebStorm Auto-Import

For those who are worried about having to import lots of modules, you should definitely try the latest version of WebStorm as it will automatically auto-import modules while you are writing your template. *Ain’t that crazy... when you think back to that time when selector auto-completion was something!* 😱

![WebStorm Angular Module Auto-Import](./webstorm-angular-module-auto-import.gif)

For the moment, I am not aware of any similar feature on VSCode but I am sure it will come soon 😊

---

The source code & documentation are here: [https://github.com/wishtack/wishtack-steroids/tree/master/packages/schematics](https://github.com/wishtack/wishtack-steroids/tree/master/packages/schematics).
