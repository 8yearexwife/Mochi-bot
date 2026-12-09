
/* =====================================
   MOCHI BOT — VERSION 1.0
   Okane University
===================================== */

const COLOR = 0xE9A8D8;


/* DISCORD SIGNATURE VERIFICATION */

function hexToBytes(hex) {
    return Uint8Array.from(
        hex.match(/.{2}/g).map(byte => parseInt(byte, 16))
    );
}

async function verifyRequest(request, body, env) {
    const signature = request.headers.get("X-Signature-Ed25519");
    const timestamp = request.headers.get("X-Signature-Timestamp");
    const publicKey = String(env.DISCORD_PUBLIC_KEY || "").trim();

    if (!signature || !timestamp) return false;

    if (!/^[a-fA-F0-9]{64}$/.test(publicKey)) {
        console.error("Invalid public key.");
        return false;
    }

    try {
        const key = await crypto.subtle.importKey(
            "raw",
            hexToBytes(publicKey),
            { name: "Ed25519" },
            false,
            ["verify"]
        );

        return await crypto.subtle.verify(
            "Ed25519",
            key,
            hexToBytes(signature),
            new TextEncoder().encode(timestamp + body)
        );

    } catch (error) {
        console.error(error.message);
        return false;
    }
}


/* RESPONSE HELPERS */

function reply(content, privateReply = false) {
    return Response.json({
        type: 4,
        data: {
            content,
            flags: privateReply ? 64 : 0,
            allowed_mentions: { parse: [] }
        }
    });
}

function embed(title, description) {
    return Response.json({
        type: 4,
        data: {
            embeds: [{
                title,
                description,
                color: COLOR,
                footer: {
                    text: "Mochi ♡ Okane University"
                }
            }],
            allowed_mentions: { parse: [] }
        }
    });
}

function random(items) {
    return items[Math.floor(Math.random() * items.length)];
}


/* ROLEPLAY COMMANDS */

const actions = {

    hug: {
        title: "♡ Hug!",
        messages: [
            "{user} gives {target} a warm hug!",
            "{user} wraps {target} in a cozy embrace.",
            "{user} hugs {target}. How disgustingly adorable. ♡"
        ]
    },

    pat: {
        title: "♡ Headpats!",
        messages: [
            "{user} gently pats {target} on the head.",
            "{user} gives {target} some well-deserved headpats.",
            "{user} pats {target}. Good job, I suppose. ♡"
        ]
    },

    poke: {
        title: "♡ Poke!",
        messages: [
            "{user} pokes {target}.",
            "{user} annoys {target} with a little poke.",
            "{user} pokes {target}. Pay attention, silly."
        ]
    },

    slap: {
        title: "♡ Slap!",
        messages: [
            "{user} playfully slaps {target}.",
            "{user} delivers a dramatic anime slap to {target}.",
            "{user} slaps {target}. Oh, the drama."
        ]
    },

    wave: {
        title: "♡ Hello!",
        messages: [
            "{user} waves at {target}!",
            "{user} greets {target} with a cheerful wave.",
            "{user} waves at {target}. How polite."
        ]
    },

    blush: {
        title: "♡ Blushing!",
        messages: [
            "{user} is blushing!",
            "{user} suddenly turns pink.",
            "{user} looks embarrassed. How adorable."
        ]
    },

    pout: {
        title: "♡ Pouting!",
        messages: [
            "{user} is pouting.",
            "{user} crosses their arms dramatically.",
            "{user} is clearly not amused."
        ]
    },

    cry: {
        title: "♡ Tears!",
        messages: [
            "{user} starts crying.",
            "{user} needs a little comfort.",
            "{user} is having an emotional moment."
        ]
    },

    laugh: {
        title: "♡ Laughter!",
        messages: [
            "{user} bursts into laughter!",
            "{user} can't stop giggling.",
            "{user} finds this absolutely hilarious."
        ]
    }

};

const targetedActions = [
    "hug",
    "pat",
    "poke",
    "slap",
    "wave"
];

function handleRoleplay(command, interaction) {

    const action = actions[command];
    const user = interaction.member.user;

    const target = interaction.data.options?.find(
        option => option.name === "member"
    )?.value;

    if (targetedActions.includes(command) && !target) {
        return reply("Choose someone first, silly. ♡", true);
    }

    const message = random(action.messages)
        .replaceAll("{user}", `<@${user.id}>`)
        .replaceAll("{target}", target ? `<@${target}>` : "");

    return embed(action.title, message);
}


/* WELCOMING COMMANDS */

function handleWelcome(interaction) {

    const target = interaction.data.options?.find(
        option => option.name === "member"
    )?.value;

    if (!target) {
        return reply("Who am I welcoming, exactly? ♡", true);
    }

    return embed(
        "♡ Welcome to Okane University!",
        `Well, well... a new student?\n\n` +
        `Welcome, <@${target}>!\n\n` +
        `I'm Mochi, your lovely campus companion. ` +
        `Try not to cause too much trouble. ` +
        `That's my job. ♡\n\n` +
        `**Before you begin:**\n` +
        `• Read our server rules.\n` +
        `• Register with Monoxide using \`/verify\`.\n` +
        `• Introduce yourself to the community.\n\n` +
        `I'll be watching. ♡`
    );
}

function handleGoodbye(interaction) {

    const target = interaction.data.options?.find(
        option => option.name === "member"
    )?.value;

    if (!target) {
        return reply("Choose someone first. ♡", true);
    }

    return embed(
        "♡ Farewell!",
        `Goodbye, <@${target}>!\n\n` +
        `Don't miss me too much, darling. ♡`
    );
}


/* MOCHI INTRODUCTION */

function introduce() {

    return embed(
        "♡ Meet Mochi!",
        `Oh? You want to know about me?\n` +
        `How adorable. ♡\n\n` +
        `**Name:** Mochi\n` +
        `**Species:** Angel... probably.\n` +
        `**Role:** Campus Companion\n` +
        `**Personality:** Intelligent, sarcastic, ` +
        `playful, and perfectly charming.\n\n` +
        `I handle roleplay interactions and welcome ` +
        `students to Okane University.\n\n` +
        `Monoxide handles the paperwork. ` +
        `I handle the fun. ♡`
    );
}


/* MAIN COMMAND HANDLER */

export default {

    async fetch(request, env) {

        if (request.method === "GET") {
            return new Response(
                "Mochi is operational. ♡"
            );
        }

        if (request.method !== "POST") {
            return new Response(
                "Method not allowed",
                { status: 405 }
            );
        }

        const body = await request.text();

        if (!await verifyRequest(request, body, env)) {
            return new Response(
                "Invalid request signature",
                { status: 401 }
            );
        }

        const interaction = JSON.parse(body);

        // Discord endpoint verification
        if (interaction.type === 1) {
            return Response.json({ type: 1 });
        }

        // Private server restriction
        if (interaction.guild_id !== env.GUILD_ID) {
            return reply(
                "I'm exclusive to Okane University. ♡",
                true
            );
        }

        if (interaction.type === 2) {

            const command = interaction.data.name;

            if (Object.hasOwn(actions, command)) {
                return handleRoleplay(command, interaction);
            }

            switch (command) {

                case "ping":
                    return embed(
                        "♡ Mochi is awake!",
                        "What? Did you miss me?"
                    );

                case "welcome":
                    return handleWelcome(interaction);

                case "goodbye":
                    return handleGoodbye(interaction);

                case "introduce":
                    return introduce();

                default:
                    return reply(
                        "I don't recognize that command, darling.",
                        true
                    );
            }
        }

        return reply("Unknown interaction.", true);
    }
};
