One file per post, named `<sticker id>.json`:

    { "at": "2027-01-05T20:00:00Z", "text": "What the post says" }

- `at` is when to post, in UTC. Posts must be at least 2 hours apart.
- `text` is the whole message. The sticker's link, picture and alt text are added automatically.
- To tag someone, write their full Bluesky handle, such as `@0xda.de` or `@name.bsky.social`.
- A post goes out only after its file is on `main`, only once, and up to a few hours late if GitHub is busy.
- To cancel a post, delete its file before it goes out.
