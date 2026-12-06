'use strict';
// Valkyrie Evasion (dodge) fix for the TW 100.02 server. Plain JavaScript, loaded by the mod's own
// plugin loader from libs/custom_plugins. It only touches Valkyrie skill 14 (Evasion).
//
// 1. This server plays both dodges (14-0 and 14-1) at speed 1.5 (UserSkillData_Glaiver_*.xml:
//    timeRate="1.500000"); the mod's data has 1.2. Every time value of the two dodges, including
//    the 4 animation pieces it sends to the game, is scaled by 1.2 / 1.5 and the speed set to 1.5,
//    so the mod plays the dodge as fast as the server.
// 2. This server lets the next skill start at 700 (raw) into a dodge: 467 ms at speed 1.5.
//    The mod's data says 450 raw (375 ms at 1.2), so it showed the 2nd dodge before the server
//    would take it.
// 3. The mod lets the 2nd dodge through at any moment while the "second dodge" buff is up. Now a
//    dodge pressed during a dodge waits for the same point as every other skill does.
// 4. The 4 s dodge cooldown sits on the hidden base skill (14-99), not on the 1st dodge (14-0).
//    The check for the 1st dodge now counts that cooldown too.

const VALKYRIE = 12;
const EVASION = 14;
const MOD_RATE = 1.2;           // speed in the mod's data
const SERVER_RATE = 1.5;        // UserSkillData_Glaiver_*.xml: timeRate="1.500000" on 140100 and 140101
const SERVER_CANCEL_TIME = 700; // UserSkillData_Glaiver_*.xml: <Pending startTime="700"/>, rearCancelStartTime="700"
const CANCEL_KEYS = ['front', 'move', 'rearStartTime', 'rearEndTime', 'pendingStartTime', 'pendingEndTime'];

module.exports = function ValkyrieEvasionFix(mod, mods) {
    const isValkyrie = () => mods.player && mods.player.job === VALKYRIE;
    const skillInfo = id => mods.utils.getSkillInfo(id);

    const factor = MOD_RATE / SERVER_RATE;
    const scale = v => (typeof v === 'number' && v > 0 ? v * factor : v);
    const scaleDelays = list => {
        for (const a of list || []) if (a && !a.fixed) a.delay = scale(a.delay);
    };

    // Same time values the Runeburst fix scales: cancel times, length, hit times, cooldown delay
    // and non-fixed buff delays, plus the animation pieces (animSeq durations, already divided by the
    // speed in the mod's data). Only data that still has the old speed, so a reload doesn't scale twice.
    const setServerSpeed = data => {
        if (Math.abs((data.timeRate || 1) - MOD_RATE) > 0.001) return;
        if (data.cancels) for (const k of CANCEL_KEYS) data.cancels[k] = scale(data.cancels[k]);
        if (Array.isArray(data.animSeq)) {
            // new objects, so a piece shared with the other dodge's data isn't scaled twice
            data.animSeq = data.animSeq.map(stage => (Array.isArray(stage)
                ? stage.map(a => (a && typeof a === 'object' ? Object.assign({}, a, { duration: scale(a.duration) }) : a))
                : stage));
        }
        if (Array.isArray(data.animLength)) {
            data.animLength = data.animLength.map(x => (Array.isArray(x) ? [scale(x[0]), ...x.slice(1)] : scale(x)));
        } else {
            data.animLength = scale(data.animLength);
        }
        if (Array.isArray(data.targeting)) data.targeting = data.targeting.map(scale);
        data.lastHit = scale(data.lastHit);
        if (data.cooldown) data.cooldown.delay = scale(data.cooldown.delay);
        scaleDelays(data.abnormalityApply);
        if (data.abnormalityConsume) {
            scaleDelays(data.abnormalityConsume.stage);
            scaleDelays(data.abnormalityConsume.end);
        }
        data.timeRate = SERVER_RATE;
    };

    const fixTimings = () => {
        if (!isValkyrie()) return;
        for (const key in mods.skills.info.skillData) {
            const s = skillInfo(+key);
            if (s.skill !== EVASION || (s.sub !== 0 && s.sub !== 1)) continue;
            const data = mods.skills._getInfo(s.id);
            if (!data || !data.cancels) continue;
            setServerSpeed(data);
            const t = SERVER_CANCEL_TIME / (data.timeRate || 1);
            data.cancels.pendingStartTime = t;
            data.cancels.rearStartTime = t;
        }
    };

    const originalGetNewSkillData = mods.skills.getNewSkillData;
    const getNewSkillData = (skillId, opts) => {
        const result = originalGetNewSkillData(skillId, opts);
        if (!isValkyrie() || !result || result.failed || !mods.action.inAction) return result;
        const stage = mods.action.stage;
        if (!stage || !stage.skill) return result;
        const current = skillInfo(stage.skill.id);
        if (current.skill !== EVASION || skillInfo(result.skillId).skill !== EVASION) return result;
        const data = mods.skills._getInfo(current.id);
        const pending = data && data.cancels ? data.cancels.pendingStartTime : -1;
        if (pending < 0) return result;
        const speed = (mods.action.speed && mods.action.speed.real) || 1;
        const elapsed = (Date.now() - stage._time) * speed + mods.skills._getWiggleRoom();
        if (elapsed >= pending) return result;
        mods.log.debug('VALKYRIE-EVASION', `too early for the next dodge: ${Math.round(elapsed)} < ${Math.round(pending)}`);
        return { skillId: result.skillId, failed: true };
    };

    const originalIsOnCooldown = mods.cooldown.isOnCooldown;
    const isOnCooldown = (skillId, originalSkillId) => {
        if (originalIsOnCooldown(skillId, originalSkillId)) return true;
        if (!isValkyrie()) return false;
        const s = skillInfo(skillId);
        if (s.skill !== EVASION || s.sub !== 0) return false;
        s.sub = 99; // the base skill that holds the 4 s cooldown
        return mods.cooldown.isOnCooldownBase(s.id);
    };

    mods.skills.getNewSkillData = getNewSkillData;
    mods.cooldown.isOnCooldown = isOnCooldown;
    mods.skills.on('loaded', fixTimings);
    fixTimings();

    this.destructor = () => {
        mods.skills.off('loaded', fixTimings);
        if (mods.skills.getNewSkillData === getNewSkillData) mods.skills.getNewSkillData = originalGetNewSkillData;
        if (mods.cooldown.isOnCooldown === isOnCooldown) mods.cooldown.isOnCooldown = originalIsOnCooldown;
    };
};
