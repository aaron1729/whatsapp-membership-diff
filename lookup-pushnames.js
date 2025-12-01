const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const { RAW_NUMBERS } = require("./constants.local.js");





const client = new Client({
  authStrategy: new LocalAuth(),
});

client.on("qr", (qr) => {
  console.log("Scan to authenticate:");
  qrcode.generate(qr, { small: true });
});

// Strip everything except digits
function sanitize(raw) {
  return String(raw).replace(/[^\d]/g, "");
}

client.on("ready", async () => {
  console.log("Client is ready.\nFetching all contacts...\n");

  const allContacts = await client.getContacts();
  console.log(`Loaded ${allContacts.length} contacts\n`);

  // Build a map of number -> contact
  const contactMap = new Map();
  for (const contact of allContacts) {
    if (contact.id && contact.id.user) {
      contactMap.set(contact.id.user, contact);
    }
  }

  console.log("Looking up numbers...\n");

  for (const raw of RAW_NUMBERS) {
    const sanitized = sanitize(raw);
    const contact = contactMap.get(sanitized);

    if (!contact) {
      console.log(`${raw}  ->  Not found in contacts`);
      continue;
    }

    const label = contact.name || contact.pushname || contact.shortName || "(no visible name)";

    console.log(
      `${raw}  ->  name=${contact.name || "∅"} | pushname=${
        contact.pushname || "∅"
      } | shortName=${contact.shortName || "∅"} | DISPLAY="${label}"`
    );
  }

  console.log("\nDone.");
  process.exit(0);
});

client.initialize();
