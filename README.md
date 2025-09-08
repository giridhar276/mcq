# MCQ Quiz (Static Site)

A tiny static quiz you can host for free on GitHub Pages, Netlify, Vercel, or Cloudflare Pages.

## Files
- `index.html` — main page
- `script.js` — quiz logic; **supports both schemas**:
  - `{ id, question, options:[...], answer:'A' }`
  - `{ id, question, choices:[...], answerIndex:int, explanation?:string }`
- `style.css` — basic styling
- `questions.json` — your MCQs (must be next to `index.html`)

## Deploy to GitHub Pages
1. Create a new **public** repository (e.g., `mcq`).
2. Upload all these files at the repo **root** (where `index.html` is).
3. Go to **Settings → Pages** → Source: *Deploy from a branch*; Branch: `main` (root). Save.
4. Open the URL shown (like `https://<your-username>.github.io/mcq/`).

## Edit Questions
Keep it an array of question objects. Example (choices + answerIndex form):

```json
[
  {
    "id": "Q1",
    "question": "Which HTML tag creates a hyperlink?",
    "choices": ["<link>", "<a>", "<href>", "<url>"],
    "answerIndex": 1,
    "explanation": "<a> defines a hyperlink."
  }
]
```

Or the alternative (options + answer form):

```json
[
  {
    "id": "Q1",
    "question": "Which HTML tag creates a hyperlink?",
    "options": ["<link>", "<a>", "<href>", "<url>"],
    "answer": "B"
  }
]
```

> Note: The app reads `questions.json` from the same folder as `index.html`.
