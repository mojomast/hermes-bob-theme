<p align="center">
  <img src="previews/bob-chat.png" width="100%" alt="Living Room 95 (Bob-style) — a retro theme for Hermes Desktop">
</p>

<h1 align="center">Living Room 95 (Bob-style)</h1>

<p align="center">
  <strong><a href="#install">Install from Git</a></strong>
  &nbsp;·&nbsp; <a href="#customization">Customize</a>
  &nbsp;·&nbsp; <a href="#controls">Controls</a>
  &nbsp;·&nbsp; <a href="#screenshots">Screenshots</a>
  &nbsp;·&nbsp; <a href="#development">Build and test</a>
</p>

<p align="center">A Microsoft Bob-inspired interface for Hermes Desktop.</p>

Turns the Hermes Desktop redesign into a cartoon living room: the room is the desktop, the left sidebar is a wooden bookshelf with a "Hermes Agent" sign and cream label buttons, a 95-style title bar runs across the top, the chat sits in a big cream speech balloon, the composer sits along the bottom like a desk edge, clickable room objects (globe, painting, plant) open Hermes sections, and a helper dog in the corner gives tips in a speech balloon.

## Requirements

- Hermes **1.1.2 or later**.
- The **redesigned Hermes Desktop shell**, which is the default.
- No build step or extra dependencies for installation.

## Install

In **Hermes Desktop**, open **Hermes Market → Plugins → Install from Git** and paste:

```text
https://github.com/mojomast/hermes-bob-theme
```

1. Click **Review repository**, then **Install**. Make sure the Desktop component is selected.
2. If prompted, reload desktop plugins. If the theme does not appear, enable it under **Capabilities → Plugins**.
3. Open **Settings → Appearance** and select **Living Room 95 (Bob-style)**.

### Manual installation

Copy the built file into your Hermes desktop plugins folder:

```sh
git clone https://github.com/mojomast/hermes-bob-theme.git
cd hermes-bob-theme
mkdir -p ~/.hermes/desktop-plugins/bob-living-room
cp desktop/plugin.js ~/.hermes/desktop-plugins/bob-living-room/plugin.js
```

For a custom home, use `$HERMES_HOME/desktop-plugins/bob-living-room/plugin.js`. Hermes loads the file automatically; use **Reload desktop plugins** if needed, then select the theme in **Settings → Appearance**.

Alternatively, clone the whole repository into `~/.hermes/plugins/bob-living-room/`, run `hermes plugins enable bob-living-room`, restart Hermes Desktop and enable the plugin under **Capabilities → Plugins**. Use only one installation method.

### Update and uninstall

To update a Git installation, review the repository again in **Install from Git** and use **Advanced → Force reinstall**. To uninstall, switch to a built-in theme in **Settings → Appearance**, disable the plugin, remove its installed folder and reload desktop plugins.

## Features

- A cartoon living room with a wooden bookshelf sidebar, a cream speech-balloon chat and a desk-style composer.
- Clickable room objects: the grandfather clock opens Routines, the mailbox opens Inbox, and the globe opens Connections.
- A helper dog that gives tips and takes you to the section each tip describes.
- A Decorate room panel for changing the wallpaper, furniture, objects, helper character, sounds and button assignments.
- Preferences saved locally, with artwork and other assets bundled into the plugin.

## Customization

### Decorate room

**Decorate room** in the title bar opens the room-decorating panel, styled like the rest of the room. It sets the wallpaper (living room, wallpaper pattern, garden view), which furniture is shown (desk and desk props, armchair, plant), which objects are shown (grandfather clock, mailbox, painting, globe), the assistant character (helper dog, pointing, waving, sleeping), sounds, and the **Configure buttons** mapping. Choices are saved in the plugin's own settings (`ctx.storage`, with a local fallback) and come back after a reload.

**Change room** in the title bar opens the room picker (living room, wallpaper pattern, garden view) and a sounds toggle. Click the dog to hear a bark and see the next tip; **Let's go** in its balloon jumps to the matching Hermes section.

## Controls

Every element that looks like a button, menu, object or icon does a real Hermes action, or can be remapped in **Configure buttons**. `tests/ui.mjs` fails if a visible decoration that looks clickable has no action.

| Element | Default action | Configurable |
| --- | --- | --- |
| Title bar "Hermes" | Chats | Yes |
| Title bar Home | Chats | Yes |
| Title bar Library | Library | Yes |
| Title bar Routines | Routines | Yes |
| Title bar View | Settings | Yes |
| Title bar Decorate room | Opens the decorating panel | No (theme action) |
| Bookshelf "Hermes Agent" sign | Chats | Yes |
| Grandfather clock | Routines | Yes |
| Mailbox | Inbox | Yes |
| Painting | Library | Yes |
| Globe | Connections | Yes |
| Plant | Agents | Yes |
| Armchair | Chats | Yes |
| Desk mug | Library | Yes |
| Desk books | Library | Yes |
| Desk notepad | Routines | Yes |
| Helper dog | Barks and shows the next tip | No (theme action) |
| Tip balloon Next tip / Hide / Let's go | Next tip, hide the tip, or open the section the tip names | No (theme action) |

The title-bar clock only shows the time; it is a readout, not a button. Configure buttons can point any mapped element at New chat, Chats, Search, Agents, Connections, Library, Routines, Inbox, Notifications, Settings, Hermes Market, Models, Messaging, or the decorating panel.

## Screenshots

### Decorating options

![Living Room 95 (Bob-style): Decorating options](previews/bob-decorate.png)

### Landing screen

![Living Room 95 (Bob-style): Landing screen](previews/bob-landing.png)

### Hermes Settings

![Living Room 95 (Bob-style): Hermes Settings](previews/bob-settings.png)

## Development

### Build

Building requires Node.js 22 or later. All build inputs are included in this repository.

```sh
git clone https://github.com/mojomast/hermes-bob-theme.git
cd hermes-bob-theme
node build.mjs
```

Edit the files in `src/`, run `node build.mjs`, and commit the rebuilt `desktop/plugin.js` with your changes. The Git installer reads the built file directly.

| Path | Contents |
| --- | --- |
| `plugin.yaml` | Hermes plugin manifest. |
| `desktop/plugin.js` | Ready-to-use built plugin, committed so Git installation needs no build. |
| `src/` | Theme source, styles and bundled assets. |
| `build.mjs` | Builds the standalone plugin using only files in this repository. |
| `tests/` | Offline build checks and browser tests. |
| `previews/` | Screenshots. |
| `licenses/` | Artwork, font and sound notices. |

### Test

The offline test checks the manifest, bundle syntax, SDK imports and README links. It rebuilds the plugin in a temporary directory to confirm that the committed bundle is current:

```sh
node tests/basic.mjs
```

The browser test opens a real Hermes web interface, checks the theme and looks for controls that have no action. Use a **throwaway Hermes home**, never your everyday one.

```sh
npm install
npx -p playwright playwright install chromium
export HERMES_TEST_HOME=/tmp/hermes-theme-test
mkdir -p "$HERMES_TEST_HOME/desktop-plugins/bob-living-room"
cp desktop/plugin.js "$HERMES_TEST_HOME/desktop-plugins/bob-living-room/plugin.js"
npm run test:e2e
```

| Variable | Purpose |
| --- | --- |
| `HERMES_TEST_HOME` | Required throwaway Hermes home. The older `MI_HOME` and `HERMES_HOME_TEST` variables are also accepted. |
| `HERMES_BIN` | Hermes executable, if `hermes` is not on your PATH. |
| `HERMES_AGENT_DIR` | Optional working directory for Hermes, such as a Hermes Agent checkout. |
| `HERMES_TEST_PORT` | Optional webapp port. |
| `CHROMIUM_PATH` | Optional path to an existing Chrome or Chromium browser. |

You can also check the package with Hermes itself:

```sh
hermes plugins validate .
```

## Known limits

- Requires Hermes 1.1.2 or later. The full interface appears only in the redesigned Hermes Desktop shell, which is the default. The classic shell keeps the theme colors but does not show the extra interface.
- Hermes does not allow plugins to switch models directly, so switching to a specific model is not an assignable action.
- The theme styles parts of the Hermes interface directly, so future changes to Hermes Desktop may require a theme update.
- The included screenshots were taken at 1440×900.
- Keep only one installed copy of this plugin. If you installed an earlier copy by hand, remove it before installing from Git.
- Hermes' catalog validator may report desktop-surface findings for full-shell themes like this one. These relate to catalog admission; this plugin is distributed through Install from Git.

## Credits and licenses

- **Code:** Kyle Durepos, under the [MIT License](LICENSE). The plugin structure follows [Hermes XP](https://github.com/Adolanium/hermes-winxp-theme) by Adolanium.
- **Art:** Primarily the **Hermes Desktop • Retro art kit** by Kyle Durepos, with supplementary artwork made for this collection. See the [artwork notice](licenses/ARTWORK.md).
- **Sounds:** Original sounds synthesized for this collection; no recordings were taken from the original software. See the [sound notice](licenses/SOUNDS.md).

### Fonts

| Font | License | Source |
| --- | --- | --- |
| Comic Neue | [SIL Open Font License 1.1](licenses/OFL-ComicNeue.txt) | [Source](https://github.com/google/fonts/tree/main/ofl/comicneue) |
| Comic Relief | [SIL Open Font License 1.1](licenses/OFL-ComicRelief.txt) | [Source](https://github.com/google/fonts/tree/main/ofl/comicrelief) |
| Short Stack | [SIL Open Font License 1.1](licenses/OFL-ShortStack.txt) | [Source](https://github.com/google/fonts/tree/main/ofl/shortstack) |

The MIT License covers the code, original documentation and original synthesized sounds. **Artwork and fonts remain under their own terms.** See [LICENSE](LICENSE) and [CHANGELOG.md](CHANGELOG.md).

This is an unofficial fan homage. It is not affiliated with, endorsed by or sponsored by the owners of **Microsoft Bob** or any other referenced trademark. All product names and trademarks belong to their respective owners.

Other themes in this collection: [mIRC](https://github.com/mojomast/hermes-mirc-theme) · [LimeWire](https://github.com/mojomast/hermes-limewire-theme) · [Kazaa](https://github.com/mojomast/hermes-kazaa-theme) · [MySpace](https://github.com/mojomast/hermes-myspace-theme) · [Apple II](https://github.com/mojomast/hermes-apple2-theme) · [Commodore 64](https://github.com/mojomast/hermes-c64-theme).
