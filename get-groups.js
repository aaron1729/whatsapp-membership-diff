const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");

const client = new Client({
  authStrategy: new LocalAuth(),
});

client.on("qr", (qr) => {
  console.log("Scan this QR with WhatsApp (Settings → Linked Devices → Link a device):");
  qrcode.generate(qr, { small: true });
});

client.on("ready", async () => {
  console.log("Client is ready.\nListing group chats...\n");

  const chats = await client.getChats();
  const groups = chats.filter(c => c.isGroup);

  groups.forEach((g, idx) => {
    console.log(`${idx}: "${g.name}"  (${g.id._serialized})`);
  });

  console.log("\nFind the indexes of the TWO groups you care about diffing,");
  console.log("then put those indexes in `constants.local.js` for usage in the next step.");
  process.exit(0);
});

client.initialize();
