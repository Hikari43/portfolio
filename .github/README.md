# My Portfolio

## Updating the portfolio

Edit Bio, News, Education and other prose directly in `index.html`. Edit the shared bibliography in `contents/works/*.bib` and its categories in `contents/works/categories.js`.

Run the build from the repository root after each update, before previewing or committing:

```sh
node scripts/build-index.js
```

The build uses Node.js and has no package dependencies. It refreshes the three marked regions in `index.html` for publications, awards and fellowships, and other work. Open `index.html` directly to preview the result. Commit the generated HTML with the source changes. GitHub Actions repeats the build on pushes and pull requests and checks for a stale index.
