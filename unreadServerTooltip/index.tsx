/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import ErrorBoundary from "@components/ErrorBoundary";
import definePlugin from "@utils/types";
import { Channel, Guild } from "@vencord/discord-types";
import { ChannelType } from "@vencord/discord-types/enums";
import { GuildChannelStore, ReadStateStore, UserGuildSettingsStore, useStateFromStores } from "@webpack/common";

const MAX_VISIBLE_CHANNELS = 5;

const TEXT_CHANNEL_TYPES = new Set([
    ChannelType.GUILD_TEXT,
    ChannelType.GUILD_ANNOUNCEMENT,
    ChannelType.GUILD_FORUM,
]);

interface UnreadChannel {
    channel: Channel;
    mentionCount: number;
}

function getUnreadUnmutedChannels(guildId: string): UnreadChannel[] {
    const selectable = GuildChannelStore.getChannels(guildId)?.SELECTABLE;
    if (!selectable) return [];

    const unread: UnreadChannel[] = [];

    for (const entry of selectable) {
        if (!("channel" in entry)) continue;
        const { channel } = entry;

        if (!TEXT_CHANNEL_TYPES.has(channel.type)) continue;

        const mentionCount = ReadStateStore.getMentionCount(channel.id);
        const hasUnread = ReadStateStore.hasUnread(channel.id);
        const isMuted = UserGuildSettingsStore.isChannelMuted(guildId, channel.id)
            || Boolean(channel.parent_id && UserGuildSettingsStore.isChannelMuted(guildId, channel.parent_id));

        if (mentionCount === 0 && (!hasUnread || isMuted)) continue;

        unread.push({ channel, mentionCount });
    }

    unread.sort((a, b) => {
        const mentionDiff = (b.mentionCount > 0 ? 1 : 0) - (a.mentionCount > 0 ? 1 : 0);
        if (mentionDiff !== 0) return mentionDiff;

        const timeDiff = (ReadStateStore.lastMessageTimestamp(b.channel.id) || 0) - (ReadStateStore.lastMessageTimestamp(a.channel.id) || 0);
        if (timeDiff !== 0) return timeDiff;

        const aId = ReadStateStore.lastMessageId(a.channel.id);
        const bId = ReadStateStore.lastMessageId(b.channel.id);
        if (aId && bId && aId !== bId) return BigInt(bId) > BigInt(aId) ? 1 : -1;
        return 0;
    });

    return unread;
}

function ChannelHashIcon() {
    return (
        <svg
            aria-hidden="true"
            role="img"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            style={{ flexShrink: 0, color: "var(--channel-icon, var(--text-muted))" }}
        >
            <path
                fill="currentColor"
                fillRule="evenodd"
                clipRule="evenodd"
                d="M10.99 3.16A1 1 0 1 0 9 2.84L8.15 8H4a1 1 0 0 0 0 2h3.82l-.67 4H3a1 1 0 1 0 0 2h3.82l-.8 4.84a1 1 0 0 0 1.97.32L8.85 16h4.97l-.8 4.84a1 1 0 0 0 1.97.32l.86-5.16H20a1 1 0 1 0 0-2h-3.82l.67-4H21a1 1 0 1 0 0-2h-3.82l.8-4.84a1 1 0 1 0-1.97-.32L15.15 8h-4.97l.8-4.84ZM14.15 14l.67-4H9.85l-.67 4h4.97Z"
            />
        </svg>
    );
}

function UnreadChannelsTooltip({ guild }: { guild?: Guild; }) {
    const unreadChannels = useStateFromStores(
        [ReadStateStore, GuildChannelStore, UserGuildSettingsStore],
        () => guild?.id ? getUnreadUnmutedChannels(guild.id) : []
    );

    if (unreadChannels.length === 0) return null;

    const visibleChannels = unreadChannels.slice(0, MAX_VISIBLE_CHANNELS);
    const extraChannels = unreadChannels.slice(MAX_VISIBLE_CHANNELS);
    const extraMentions = extraChannels.reduce((sum, item) => sum + item.mentionCount, 0);

    return (
        <div
            style={{
                marginTop: 6,
                paddingTop: 6,
                borderTop: "1px solid var(--border-subtle, var(--background-modifier-accent))",
                display: "flex",
                flexDirection: "column",
                gap: 3,
                fontSize: 12,
                lineHeight: "16px",
            }}
        >
            <div
                style={{
                    fontWeight: 600,
                    fontSize: 11,
                    color: "var(--text-muted)",
                    marginBottom: 1,
                }}
            >
                New messages in
            </div>
            {visibleChannels.map(({ channel, mentionCount }) => (
                <div
                    key={channel.id}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        color: "var(--text-normal)",
                        fontWeight: 500,
                        maxWidth: 220,
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                            minWidth: 0,
                        }}
                    >
                        <ChannelHashIcon />
                        <span
                            style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                            }}
                        >
                            {channel.name}
                        </span>
                    </div>
                    {mentionCount > 0 && (
                        <span
                            style={{
                                flexShrink: 0,
                                backgroundColor: "var(--status-danger, #f23f42)",
                                color: "#ffffff",
                                fontSize: 11,
                                fontWeight: 700,
                                lineHeight: "16px",
                                borderRadius: 8,
                                padding: "0 5px",
                                minWidth: 16,
                                textAlign: "center",
                                boxSizing: "border-box",
                            }}
                        >
                            {mentionCount}
                        </span>
                    )}
                </div>
            ))}
            {extraChannels.length > 0 && (
                <div style={{ color: "var(--text-muted)", fontSize: 11, paddingLeft: 18 }}>
                    +{extraChannels.length} more{extraMentions > 0 ? ` (${extraMentions} mentions)` : ""}
                </div>
            )}
        </div>
    );
}

export default definePlugin({
    name: "UnreadServerTooltip",
    description: "Shows unmuted unread text channels inside the server hover tooltip.",
    authors: [{ name: "User", id: 0n }],
    tags: ["Servers", "Notifications", "Utility"],

    patches: [
        {
            find: "GuildTooltip - ",
            replacement: {
                match: /#{intl::VIEW_AS_ROLES_MENTIONS_WARNING}.{0,100}(?=])/,
                replace: "$&,$self.renderTooltip({ guild: arguments[0].guild })"
            }
        }
    ],

    renderTooltip: ErrorBoundary.wrap(({ guild }: { guild?: Guild; }) => <UnreadChannelsTooltip guild={guild} />, { noop: true })
});
