# UnreadServerTooltip

A Vencord plugin that restores Discord's classic guild hover tooltip behavior by showing a compact list of unmuted unread text channels (and mention badges) below the server name when hovering over a server icon.

> **Note:** This plugin was written with AI assistance.

## Features

- Displays a **New messages in** section inside the server hover tooltip.
- Filters for guild text, announcement, and forum channels that are unread and unmuted (respecting both channel and parent category mute settings).
- Always surfaces channels with mentions—even if muted—alongside a red mention count badge.
- Sorts mentioned channels first, followed by the most recently active unread channels.
- Caps the list at 5 channels and shows a `+X more` summary for additional unread channels.

## Installation

1. Clone or download [Vencord](https://github.com/Vendicated/Vencord).
2. Copy `index.tsx` into `src/userplugins/unreadServerTooltip/index.tsx` (or `src/plugins/unreadServerTooltip/index.tsx`).
3. Build Vencord with `pnpm build`.
4. Enable **UnreadServerTooltip** in Vencord's **Plugins** settings.
