# UnreadServerTooltip

A [Vencord](https://vencord.dev/) userplugin that displays unread channels directly inside a server's hover tooltip, so you can see where new messages are without clicking into the server.

## Before & After

| Before | After |
| :---: | :---: |
| ![Before](./assets/before.png) | ![After](./assets/after.png) |

## Features

- Shows channels with unread messages when hovering over a server icon
- Summarizes additional unread channels (e.g. `+6 more`) so the tooltip stays compact
- Matches Discord's native tooltip styling

## Installation (Vencord Userplugin)

Because this is a third-party userplugin, you will need a local [Vencord](https://docs.vencord.dev/installing/custom-plugins/) source build:

1. **Clone Vencord** (if you haven't already):
   ```sh
   git clone https://github.com/Vendicated/Vencord.git
   cd Vencord
   pnpm install
   ```

2. **Add this plugin to `src/userplugins/`:**
   ```sh
   git clone https://github.com/Drravager/vencord-unread-server-tooltip.git src/userplugins/UnreadServerTooltip
   ```

3. **Build and inject Vencord:**
   ```sh
   pnpm build
   pnpm inject
   ```

4. **Enable the plugin:**
   Restart Discord, open **User Settings → Vencord → Plugins**, and enable **UnreadServerTooltip**.

## Updating

To update the plugin later, pull the latest changes inside `src/userplugins/UnreadServerTooltip` and rebuild:

```sh
cd src/userplugins/UnreadServerTooltip
git pull
cd ../../..
pnpm build
```
