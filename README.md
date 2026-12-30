<p>
<img width="79%" alt="The stickerlife.org home page on a computer, a wall of scanned stickers with a small menu on the left" src=".github/screenshot.jpg">
<img width="19.3%" alt="The stickerlife.org home page on a phone, one column of stickers with the menu on top" src=".github/screenshot-phone.jpg">
</p>

Location: https://stickerlife.org/

stickerlife.org
========

This is a web archive of stickers in and around the #infosec community, whether they came from cons, from the creators themselves, or from hackerspaces. You can search all of them, or browse by year, event, location, and creator. Some details are blank, because I would rather leave a gap than guess.

It used to live on Tumblr. Now it's a little GitHub page like my other projects.

How To Submit
===============

If you made one of these stickers, or know the story behind one, please tell me! You can:

- Message [@stickerlife.org](https://bsky.app/profile/stickerlife.org) on Bluesky

- Email admin@stickerlife.org

- Create an issue here

How It Works
===============

- `stickers/` - One JSON file per sticker. The file name is the sticker's `id` and its web address (`/s/<id>/`), so it never changes once published

- `site/` - The page itself

- `build.mjs` - Puts the two together. GitHub publishes the result when `main` changes

- `config.json` - The site's address and where the pictures live

- `bluesky/` - Posts waiting to go out on Bluesky, see [the note there](bluesky/queue/README.md)

Pictures are not in this repo. They live at images.stickerlife.org as `web/<id>.jpg` (up to 1280 px wide) and `thumb/<id>.jpg` (500 px wide). That address is set in `config.json`.

Sticker Fields
===============

Only these are required:

- `id`, `added`, `title`, `alt`, `w`, `h`

Everything else is optional, so leave out what is not known:

- `year`, `event`, `evs`, `location`, `place`, `path`, `creator`, `ck`, `mailed`, `credit`, `bg`, `extra`

Long stories (`bg` plus `extra` over 400 characters) are shortened in the lists with a "Keep reading" link. The sticker's own page always shows everything.

`event` is where a sticker was found. If it was made for a different con, add that con to `evs` too, so it shows in the Index, and name it in `bg`. The name becomes a link to that con's stickers.

`place` is how the city reads (`Portland, OR`), and `path` is the whole way down to it (`United States/Oregon/Portland`), so cities that share a name stay apart. A sticker with a `place` always needs a `path`.

To check the files, run:

```bash
node build.mjs --check
```

Future
===============

More stickers and more context! Maybe some Instagram or TikTok posts to go with the Bluesky ones.

Support
===============

If you like the archive, you can [donate here](https://donorbox.org/support-stickerlife-org).
