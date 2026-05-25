require('dotenv').config();
const { Client, GatewayIntentBits, Events } = require('discord.js');
const connectDb = require('./config/db');
const BotSubscription = require('./models/BotSubscription');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

async function enforceLicense(guild) {
  const sub = await BotSubscription.findOne({ guildId: guild.id }).lean();
  const now = Date.now();
  const expired = !sub || sub.status === 'expired' || new Date(sub.endDate).getTime() < now;

  if (sub && sub.status !== 'expired' && new Date(sub.endDate).getTime() < now) {
    await BotSubscription.updateOne({ _id: sub._id }, { $set: { status: 'expired' } });
  }
  if (!expired) return;

  const systemChannel = guild.systemChannel;
  if (systemChannel) {
    await systemChannel.send('Bu botun Nexora lisans süresi dolmuştur. Kullanıma devam etmek için lütfen nexora.com.tr adresinden aboneliğinizi yenileyin.');
  }
  await guild.leave();
}

async function auditAllGuilds() {
  for (const guild of client.guilds.cache.values()) {
    await enforceLicense(guild);
  }
}

client.once(Events.ClientReady, async () => {
  process.stdout.write(`Discord bot ready as ${client.user.tag}\n`);
  await auditAllGuilds();
  setInterval(auditAllGuilds, 24 * 60 * 60 * 1000);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.guild) return;
  await enforceLicense(interaction.guild);
});

(async () => {
  await connectDb();
  await client.login(process.env.DISCORD_BOT_TOKEN);
})();
