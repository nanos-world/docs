# nanos world Documentation

Source of [docs.nanos-world.com](https://docs.nanos-world.com), built with [Docusaurus](https://docusaurus.io/). Contributions are very welcome, from typo fixes to whole new guides!

## Quick Edits

For a small change, you don't need to run anything locally: press **Edit this page** at the bottom of any page on the website, make your change on GitHub and open a Pull Request.

## Running Locally

You need [Node.js](https://nodejs.org/) 22, [Yarn](https://classic.yarnpkg.com/) and [Git LFS](https://git-lfs.com/) (images are stored in LFS).

Fork this repository, then clone your fork **with its submodules** (the scripting API is a submodule):

```bash
git clone --recurse-submodules https://github.com/<your-username>/docs.git
cd docs
yarn
yarn start
```

The docs open at `http://localhost:3000` and reload as you edit the files. Only the English version is served locally.

If you already cloned without the submodules, run `git submodule update --init --recursive`.

Some videos are hosted outside the repository, so they don't load locally. That's expected and does not affect your changes.

## Where to Edit

- `docs/`: the **bleeding-edge** docs, matching the latest game updates. Most changes go here.
- `versioned_docs/version-latest/`: the **stable** docs. Only edit them to fix something that is also wrong in the current stable game version.
- `blog/`: news posts.
- `static/img/`: images (prefer `.webp`).
- `src/api/`: the Scripting Reference, a submodule of [nanos-world/api](https://github.com/nanos-world/api). To fix a description or a typo there, open the Pull Request in that repository instead.

## Writing Tips

- Every heading ends with an explicit anchor, like `## My Heading {/* #my-heading */}`, so links keep working in translated pages. Run `yarn write-heading-ids` to generate them.
- Link to other pages by their file path, e.g. `[Packages Guide](/core-concepts/packages/packages-guide.mdx)`.
- Reference the API with the built-in components, such as `<Classes.Character />`, `<StaticClasses.Server />` or `<MethodReference type="Class" class_name="Actor" method_name="SetLocation" />`.
- Add the side to the title of Lua code blocks (e.g. ```` ```lua title="Server/Index.lua" ````), so readers know where the code runs.
- To add a new video, attach it to your Pull Request and we will upload it.

## Checking Your Changes

Before opening a Pull Request, you can build the English version the same way our CI does:

```bash
yarn preprocess-api
BUILD_EN_ONLY=true yarn build
```

Every Pull Request also runs this build automatically. Once merged, the changes go live on the website.

## Translations

Translations are not edited in this repository. They are made on [Crowdin](https://crowdin.com/project/nanos-world-docs), where anyone can help translate the docs. Want a new language? Let us know!

## More

See [Contributing to the Docs](https://docs.nanos-world.com/docs/contributing-to-the-docs) for a longer guide.
