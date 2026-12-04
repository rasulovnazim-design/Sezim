# Sezim Air ✈

A small single-player web game, made as a gift. Sezim is new cabin crew at a
fictional airline, Sezim Air, and works six flights from London to Bishkek:

| Flight | Route | Topic |
|---|---|---|
| 101 | London → Paris | Airport and city codes |
| 102 | Paris → Istanbul | Phonetic alphabet |
| 103 | Istanbul → Dubai | Time zones and the 24-hour clock |
| 104 | Dubai → Tashkent | Cabin safety basics |
| 105 | Tashkent → Almaty | Service and etiquette |
| 106 | Almaty → Bishkek | Destinations: greetings, currencies, landmarks |

Each flight is six questions; four correct answers are needed to land, and she
can retry as often as she likes. Every landing earns a passport stamp and a
sealed note from the passenger in seat 1A. Under each note is a clearly marked
**"Вопрос для тебя" (A question for you)** card with an answer box.
**To finish a flight she has to open the note, write her answer and tap
"Send on Telegram"**: until she does, "Next flight" stays greyed out, the next
flight stays locked, and the route map sends her back to the note. After the
last landing the passenger list reveals who was in 1A; the boarding pass
(the date invitation) also waits until she has answered the last note's
question. Then she earns her wings certificate. The home screen then counts down to
1 February 2027.

Russian is the default language; the **EN** button switches to English.

**The link she opens (once GitHub Pages is on):**
`https://<github-account-name>.github.io/Sezim/`, where `<github-account-name>`
is the account or organisation that owns this repository. GitHub Pages shows
the exact address under **Settings → Pages**.

---

## Turning on GitHub Pages

The repository is **private**. On a free GitHub account, Pages only works for
public repositories, so you need to make it public first.

> Making it public means anyone who finds the repository can read the code,
> including your notes in `js/content.js`. The game itself asks search engines
> not to index it, and the repository is not linked from anywhere, so in
> practice only people you send a link to will find it.

1. Open this repository on GitHub and tap **Settings**.
2. Scroll to the bottom, **Danger Zone** → **Change visibility** → **Change to public**, and confirm.
3. In the left menu open **Pages**.
4. Under **Build and deployment**: Source = **Deploy from a branch**, Branch = **main**, folder = **/ (root)**, then **Save**.
5. Wait 1 to 2 minutes, refresh the Pages settings page, and it shows
   "Your site is live at ..." with the link to send her.

(With a paid GitHub plan you can publish Pages from a private repository
instead; the website itself is still reachable by anyone with the link.)

Every time you change a file on `main`, the site updates by itself within a
minute or two. If she already has the game open in a tab, it reloads itself
with the new version the next time she comes back to that tab (never in the
middle of a flight).

---

## Editing the content

**Everything she reads is in one file: [`js/content.js`](js/content.js).**
You never need to touch the other files to change words.

### From your phone or browser

1. Open `js/content.js` in this repository on GitHub.
2. Tap the pencil icon (**Edit this file**).
3. Change the text between the quotes.
4. Tap **Commit changes**. The live site updates in a minute or two.

### What lives where in `content.js`

| Section | What it controls |
|---|---|
| `her`, `me` | First names (Russian and English spelling). |
| `invitation` ★ | **The date and plan, on one clearly marked line.** `date` is printed on the boarding pass ("Февраль 2027"); `plan` is the invitation text. |
| `countdownTo` | When the home-screen countdown ends (1 February 2027, Bishkek time). |
| `telegramUsername` ★ | Your Telegram username (without @). When set, every Telegram button opens your chat directly. Leave `""` to let her pick the chat. |
| `replyMessage` | The message pre-filled when she taps "Reply on Telegram" on the boarding pass. |
| `answerMessage` | The layout of the message she sends when she answers a note's question. |
| `passMark` | Correct answers needed to land (4). |
| `flights` | The six flights. Each has a `topic`, six `questions` and your `note`. |
| `ui` | Button labels and small interface text, in both languages. |

### Rules that keep it working

- **The correct answer is always the first one in each `a: [...]` list.** The
  game shuffles the answers before showing them.
- Keep the Russian (`ru`) and English (`en`) answers in the same order.
- Each note has `text` (the message) and `question` (shown in the
  "Вопрос для тебя" card under the note, with the answer box).
- Only change text inside the quotes. If you need a quote mark inside your text,
  use «ёлочки» or 'single quotes'.
- If the page goes blank after an edit, a comma or quote is probably missing.
  GitHub's file history (the **History** button on the file) lets you see and
  undo the last change.

---

## How her answers reach you

**Answers to your note questions.** Under each note she types her answer and
taps **Send on Telegram**. Telegram opens with a message ready to send,
for example:

```
✈️ Sezim Air · рейс 101, Париж

Вопрос: Какие у тебя планы на Новый год? И что загадаешь под бой курантов?

Мой ответ: …her answer…
```

If `telegramUsername` is set, it opens your chat directly and she just taps
Send; otherwise she picks your chat first. Her answer is also kept on her phone, so
she can reopen it from the Passport and send it again. You can change the
message layout in `answerMessage` in `js/content.js`.

**The final invitation.** "Reply on Telegram" on the boarding pass opens
Telegram with "Да, я поднимаюсь на борт ✈️" ready to send.

The only contact detail the game can hold is the Telegram username in
`content.js`, and it is visible to anyone who reads the repository. No phone
number is stored. The game has no server, so answers only reach you as these
Telegram messages.

## Progress and privacy

- Progress (unlocked flights, best scores, stamps, her typed answers, language, sound) is saved
  only on her device, in the browser's local storage. Nothing is sent anywhere:
  no accounts, no analytics, no tracking, no external fonts or scripts.
- If her browser blocks storage (some private modes), the game still works and
  shows a small notice that progress won't be kept.
- **Settings** (the slider icon, top right) has language, sound (off by default)
  and **Reset progress**.

## Trying it yourself without spoiling her copy

Progress is saved per browser, so playing on your own phone doesn't affect hers.
Use **Settings → Reset progress** afterwards if you want to start fresh.

You can also open `index.html` straight from your computer; it runs without
a server.

## Files

```
index.html          the page
css/style.css       the look (colours, layout, animations)
js/content.js       ALL the words: questions, notes, invitation, labels
js/app.js           the game logic
icons/icon.svg      the Sezim Air emblem (browser tab icon)
.nojekyll           tells GitHub Pages to serve the files as they are
```

Sezim Air is a fictional airline. The questions are general aviation knowledge,
not any real airline's official procedures.
