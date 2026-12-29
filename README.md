# stickerlife.org

A web archive of stickers in and around #infosec.

- `stickers/` holds one JSON file per sticker. The file name is the sticker's `id` and its web address (`/s/<id>/`), so it never changes once published.
- `site/` is the page itself. `build.mjs` puts the two together, and GitHub publishes the result when `main` changes.
- Pictures are not in this repository. They live in storage as `web/<id>.jpg` (up to 1280 px wide) and `thumb/<id>.jpg` (500 px wide), under the address in `config.json`.

Fields: `id`, `added`, `title`, `year`, `event`, `evs`, `location`, `place`, `path`, `creator`, `ck`, `mailed`, `credit`, `bg`, `extra`, `alt`, `w`, `h`. Only `id`, `added`, `title`, `alt`, `w` and `h` are required. Leave out what is not known.

Check the files with `node build.mjs --check`.

Bluesky posts wait in `bluesky/queue/` (see the note there).
