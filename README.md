# Game dev video series

33 short videos (code ladder 1–17, craft ladder C1–C16), drawn in code and synced to the narration.

- `out/vertical/` 1080×1920, for Shorts, Reels and TikTok
- `out/horizontal/` 1920×1080, for a YouTube playlist

## Run

Needs Node 22 or newer. The rendered videos are in the repository.

```sh
npm install
npm start -- --open
```

On a Mac, after `npm install`, you can double-click `Abrir aulas.command` instead. The course opens at http://127.0.0.1:5190 and only on that machine. The page is in Portuguese, the videos in English.

Each lesson has a tutor chat. It uses the `claude` command installed and logged in on this machine, so questions count against that subscription. The lesson's narration, the point where the video stopped and the conversation go to Claude with each question. Set `TUTOR_MODEL` to use another model.

Without [Claude Code](https://claude.com/claude-code) logged in, everything but the chat still works. So does opening `index.html` directly.

## Change something

| What | Where |
| --- | --- |
| Narration, titles | `content/scripts.json` |
| A video's animation | `src/videos/<level>.js` |
| Layout, captions, colors | `src/draw.js` |

Scenes start on spoken phrases, so if you edit a narration, keep the cue phrases used in that video's file or update them there.

## Commands

Rendering needs `ffmpeg`. The free local voice needs Python 3.12:

```sh
python3.12 -m venv .venv && .venv/bin/pip install torch==2.6.0 kokoro==0.9.4 soundfile
```

For ElevenLabs, copy `.env.example` to `.env` and add your key.

```sh
npm run voice -- all --engine eleven   # ElevenLabs narration, reads ELEVEN_LABS_KEY from .env, skips finished videos
npm run voice -- 3 --engine kokoro --force   # free local voice
npm run render -- all --both           # both formats
npm run render -- 3 C7                 # only these, vertical
npm run gallery                        # rebuild index.html (render already does this)
npm run sheet -- 3                     # contact sheet in out/sheets
```

When a video has both voices, the render uses ElevenLabs. The voice command checks the balance before each video and stops if it is too low.

The games mentioned belong to their owners. All scenes are original drawings, not captures.
