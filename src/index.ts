import {App} from "@slack/bolt";
import {config} from "dotenv";

config();

const token = process.env.SLACK_BOT_TOKEN;
const signingSecret = process.env.SLACK_SIGNING_SECRET;

if (!token || !signingSecret) {
  throw new Error("Missing SLACK_BOT_TOKEN or SLACK_SIGNING_SECRET in .env");
}

const app = new App({
    token,
    signingSecret,
});
(async () => {
app.event('member_joined_channel', async ({ event, say, client}) => {
    if (event.channel === process.env.CHANNEL_ID) {
        const response = await say(`<@${event.user}> is a cool Guy `)
        
        if (response.ts)
        {
            await client.reactions.add(
            {
                "channel": event.channel,
                "name": 'thumbsup',
                timestamp: response.ts,
            });
        }
    }
})
app.message('Potato', async ({event, message, say, client}) => {
    if (event.channel === process.env.CHANNEL_ID) {
        if (
            message.subtype === undefined ||
            message.subtype === 'bot_message' ||
            message.subtype === 'file_share' ||
            message.subtype === 'thread_broadcast'
        )     
        {
            const response = await say(`Wow <@${message.user}> you actually found my secret word`)
            if (response.ts)
            {
                await client.reactions.add(
                {
                    "channel": event.channel,
                    "name": 'heart',
                    timestamp: response.ts,
                }
            );
        }
        }
    }
    
});

await app.start(process.env.PORT || 3000);

app.logger.info('Running Correctly$$')
})();