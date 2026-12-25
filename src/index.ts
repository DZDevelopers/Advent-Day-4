import { App } from "@slack/bolt";
import { config } from "dotenv";
import { addGift } from "./firebase.js";

config();

const token = process.env.SLACK_BOT_TOKEN;
const signingSecret = process.env.SLACK_SIGNING_SECRET;
const channelId = process.env.CHANNEL_ID;

if (!token || !signingSecret || !channelId) {
    throw new Error("Missing environment variables");
}

const app = new App({
    token,
    signingSecret,
});

// Welcome new channel members
app.event("member_joined_channel", async ({ event, say, client }) => {
    if (event.channel !== channelId) return;

    const response = await say(`<@${event.user}> is a cool Guy`);

    if (response.ts) {
        await client.reactions.add({
            channel: event.channel,
            name: "thumbsup",
            timestamp: response.ts
        });
    }
});

// Secret word
app.message("Potato", async ({ event, message, say, client }) => {
    if (event.channel !== channelId) return;

    if (
        message.subtype === undefined ||
        message.subtype === "bot_message" ||
        message.subtype === "file_share" ||
        message.subtype === "thread_broadcast"
    ) {
        const response = await say(
            `Wow <@${message.user}> you actually found my secret word`
        );

        if (response.ts) {
            await client.reactions.add({
                channel: event.channel,
                name: "heart",
                timestamp: response.ts
            });
        }
    }
});

// Christmas tree gift integration
app.event("app_mention", async ({ event, client, say }) => {
    if (event.channel !== channelId) return;

    if (!event.user || event.bot_id) return;

    // Remove the bot mention from the message
    const message = event.text
        .replace(/<@[A-Z0-9]+>/g, "")
        .trim();

    if (!message) {
        await say("Write a little Christmas message too! 🎄");
        return;
    }

    try {
        // Retrieve Slack user's information
        const result = await client.users.info({
            user: event.user
        });

        const user = result.user;

        const name =
            user?.profile?.display_name?.trim() ||
            user?.real_name ||
            user?.name ||
            "Someone";

        // Save gift to Firebase
        await addGift(name, message);

        await say(
            `🎁 Your gift has been added to the Christmas tree, <@${event.user}>!`
        );

    } catch (error) {
        console.error("Gift error:", error);

        await say(
            "Oops! Something went wrong while adding your gift. Please try again!"
        );
    }
});

// Start bot
(async () => {
    await app.start(process.env.PORT || 3000);
    app.logger.info("Running Correctly$$");
})();