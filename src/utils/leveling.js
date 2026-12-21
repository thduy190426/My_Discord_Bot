import path from 'path';
import { safeReadJSON, safeWriteJSON } from './atomicFile.js';

const dbPath = path.join(process.cwd(), 'data', 'levels.json');

let memoryDB = null;

function getDB() {
    if (!memoryDB) {
        memoryDB = safeReadJSON(dbPath, {});
    }
    return memoryDB;
}

function saveDB() {
    if (!memoryDB) return;
    safeWriteJSON(dbPath, memoryDB).catch(err => {
        console.error("[Leveling] Không thể lưu dữ liệu levels.json:", err);
    });
}

export function getXPNeeded(level) {
    return 5 * (level ** 2) + 50 * level + 100;
}

export function addXP(guildId, userId, xpToAdd) {
    const db = getDB();
    if (!db[guildId]) db[guildId] = {};
    if (!db[guildId][userId]) db[guildId][userId] = { xp: 0, level: 0 };

    const user = db[guildId][userId];
    user.xp += xpToAdd;

    let leveledUp = false;
    let neededXP = getXPNeeded(user.level);

    while (user.xp >= neededXP) {
        user.xp -= neededXP;
        user.level += 1;
        leveledUp = true;
        neededXP = getXPNeeded(user.level);
    }

    saveDB();

    return {
        user,
        leveledUp
    };
}

export function removeXP(guildId, userId, xpToRemove) {
    const db = getDB();
    if (!db[guildId]) db[guildId] = {};
    if (!db[guildId][userId]) db[guildId][userId] = { xp: 0, level: 0 };

    const user = db[guildId][userId];
    let remaining = Math.max(0, xpToRemove);

    while (remaining > 0 && (user.level > 0 || user.xp > 0)) {
        if (user.xp >= remaining) {
            user.xp -= remaining;
            remaining = 0;
        } else {
            remaining -= user.xp;
            if (user.level > 0) {
                user.level -= 1;
                user.xp = getXPNeeded(user.level);
            } else {
                user.xp = 0;
                remaining = 0;
            }
        }
    }

    saveDB();
    return user;
}

export function resetXP(guildId, userId) {
    const db = getDB();
    if (!db[guildId]) db[guildId] = {};
    db[guildId][userId] = { xp: 0, level: 0 };
    saveDB();
    return db[guildId][userId];
}

export function getUser(guildId, userId) {
    const db = getDB();
    if (!db[guildId] || !db[guildId][userId]) {
        return { xp: 0, level: 0 };
    }
    return db[guildId][userId];
}

export function getUserRank(guildId, userId) {
    const db = getDB();
    if (!db[guildId]) return null;

    const sorted = Object.entries(db[guildId]).sort((a, b) => {
        if (b[1].level !== a[1].level) {
            return b[1].level - a[1].level;
        }
        return b[1].xp - a[1].xp;
    });

    const rankIndex = sorted.findIndex(entry => entry[0] === userId);
    if (rankIndex === -1) return null;
    return rankIndex + 1;
}

export function getLeaderboard(guildId, limit = 10) {
    const db = getDB();
    if (!db[guildId]) return [];

    const sorted = Object.entries(db[guildId]).sort((a, b) => {
        if (b[1].level !== a[1].level) {
            return b[1].level - a[1].level;
        }
        return b[1].xp - a[1].xp;
    });

    return sorted.slice(0, limit).map((entry, index) => ({
        rank: index + 1,
        userId: entry[0],
        xp: entry[1].xp,
        level: entry[1].level
    }));
}
