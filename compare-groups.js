const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const { GROUP_INDEX_A, GROUP_INDEX_B } = require("./constants.local.js");

const client = new Client({
  authStrategy: new LocalAuth(),
});

client.on("qr", (qr) => {
  console.log("Scan this QR with WhatsApp (Settings → Linked Devices → Link a device):");
  qrcode.generate(qr, { small: true });
});

// Format one participant as "number  (pushname-or-name)"
async function describeParticipant(client, participant) {
  const number = participant.id.user;
  const jid = participant.id._serialized;

  const contact = await client.getContactById(jid).catch(() => null);

  if (!contact) {
    return `${number}`;
  }

  const label =
    contact.name ||
    contact.pushname ||
    contact.shortName ||
    "";

  if (label) {
    return `${number}  (${label})`;
  } else {
    return `${number}`;
  }
}

client.on("ready", async () => {
  console.log("Client is ready.\n");

  const chats = await client.getChats();
  const groups = chats.filter((c) => c.isGroup);

  console.log("Available group chats:");
  groups.forEach((g, idx) => {
    console.log(`${idx}: "${g.name}"  (${g.id._serialized})`);
  });
  console.log("");

  // Bounds check BEFORE accessing groups[...]
  if (
    GROUP_INDEX_A < 0 ||
    GROUP_INDEX_B < 0 ||
    GROUP_INDEX_A >= groups.length ||
    GROUP_INDEX_B >= groups.length
  ) {
    console.error(
      "ERROR: GROUP_INDEX_A or GROUP_INDEX_B is out of range.\n" +
      "Please set them to two of the indices listed above and run again."
    );
    process.exit(1);
  }

  const groupA = groups[GROUP_INDEX_A];
  const groupB = groups[GROUP_INDEX_B];

  console.log(`Comparing:`);
  console.log(`  Group A [${GROUP_INDEX_A}]: "${groupA.name}"`);
  console.log(`  Group B [${GROUP_INDEX_B}]: "${groupB.name}"\n`);

  // Build maps: number -> participant object
  const participantsA = new Map();
  const participantsB = new Map();

  for (const p of groupA.participants) {
    participantsA.set(p.id.user, p);
  }
  for (const p of groupB.participants) {
    participantsB.set(p.id.user, p);
  }

  const numbersA = new Set(participantsA.keys());
  const numbersB = new Set(participantsB.keys());

  const intersection = [...numbersA].filter((n) => numbersB.has(n));
  const onlyA = [...numbersA].filter((n) => !numbersB.has(n));
  const onlyB = [...numbersB].filter((n) => !numbersA.has(n));

  console.log("=== In both groups ===");
  if (intersection.length === 0) {
    console.log("(none)");
  } else {
    for (const num of intersection) {
      console.log(await describeParticipant(client, participantsA.get(num)));
    }
  }

  console.log("\n=== In A only ===");
  if (onlyA.length === 0) {
    console.log("(none)");
  } else {
    for (const num of onlyA) {
      console.log(await describeParticipant(client, participantsA.get(num)));
    }
  }

  console.log("\n=== In B only ===");
  if (onlyB.length === 0) {
    console.log("(none)");
  } else {
    for (const num of onlyB) {
      console.log(await describeParticipant(client, participantsB.get(num)));
    }
  }

  process.exit(0);
});

client.initialize();