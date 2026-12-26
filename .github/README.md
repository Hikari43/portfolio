# My Portfolio

## Updating the portfolio

Edit Bio, Education and other prose directly in `index.html`. Edit the shared bibliography in `contents/works/*.bib` and its categories in `contents/works/categories.js`.

For presentations in Japanese, keep the original title in `title` in `contents/works/non-refereed.bib`. Add the official English title or a translation in `titleen` and set `presentationlanguage={Japanese}`. The current site links the English heading to `url` when available and shows the Japanese title below it.

To add an item to News, set `notificationdate={YYYY-MM}` in its bibliography entry and record the source in `notificationsource` when available. Use the month of the acceptance or award notification. For conferences, the official final notification schedule can supply this month. News shows the latest ten dated journal articles, peer-reviewed international conference papers, awards, fellowships and eligible workshop papers. A workshop paper qualifies when Hikari Otsuka is the first author or is marked with an equal-contribution asterisk. The entry's `url`, when supplied, links its title in News.

Run the build from the repository root after each update, before previewing or committing:

```sh
node scripts/build-index.js
```

The build uses Node.js and has no package dependencies. It refreshes the marked News, publications and recognition regions in `index.html`. It also sets the footer date in Japan time when the generated content changes or Git detects edits to the current site. Clean builds preserve the date. Open `index.html` directly to preview the result. Commit the generated HTML with the source changes. GitHub Actions repeats the build on pushes and pull requests and checks for a stale index.
