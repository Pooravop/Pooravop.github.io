# pooravop.github.io

My portfolio: https://pooravop.github.io

Plain HTML, CSS and JavaScript, with a small Node script that puts it together. No packages to install.

```
node scripts/fetch-prs.mjs   # get my pull requests from GitHub
node --test
node scripts/build.mjs       # writes dist/
```

## The repair log

The list of pull requests updates itself.

1. My [profile tracker](https://github.com/Pooravop/Pooravop) runs every six hours and saves the list as `prs.json`.
2. This site rebuilds 20 minutes later, so search engines and AI tools get a current page too.
3. When you open the page, it also asks GitHub directly. If GitHub says no, it reads the tracker's file.

A new pull request shows up with its GitHub title. To give it a plain English description, add a line to `data/notes.json`.

## Where things are

| File | What it does |
|---|---|
| `src/index.html` | The page |
| `src/log.js` | Draws the repair log, for the build and for the browser |
| `src/checkout.js` | The model behind "Try to break my checkout" |
| `src/letters.js` | My name in cut paper |
| `src/documents.js` | Resume, `resume.json` and `llms.txt` |
| `scripts/og.mjs` | The page `static/og.png` is a screenshot of |

Fonts are Khand, Mukta and Kalam, under the SIL Open Font License.
