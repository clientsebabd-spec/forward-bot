const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const ADMIN = '8801848107695';
async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('auth');
    const sock = makeWASocket({ auth: state, printQRInTerminal: false });
    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', (u) => {
        if (u.connection === 'open') console.log('Connected!');
        if (u.connection === 'close') setTimeout(start, 3000);
    });
    sock.ev.on('messages.upsert', async ({messages}) => {
        try {
            const m = messages[0];
            if (!m.message || m.key.fromMe) return;
            if (m.message.imageMessage || m.message.videoMessage) return;
            const text = (m.message.conversation || m.message.extendedTextMessage?.text || '').trim();
            if (!text) return;
            const lower = text.toLowerCase();
            const isNumber = /^[0-9+ ]{10,15}$/.test(text);
            const isBkash = lower.includes('বিকাশ') || lower.includes('bkash') || lower.includes('নগদ') || lower.includes('nagad') || lower.includes('রকেট') || lower.includes('rocket');
            if (isNumber || isBkash) {
                await sock.sendMessage(m.key.remoteJid, { react: { text: '✅', key: m.key } });
                await sock.sendMessage(ADMIN + '@s.whatsapp.net', { text: `নতুন মেসেজ: ${text}` });
            }
        } catch(e){ console.log(e.message); }
    });
}
start();
