'use strict';
// Valkyrie Evasion (dodge) fix for the TW 100.02 server. Plain JavaScript, loaded by the mod's own
// plugin loader from libs/custom_plugins. It only touches Valkyrie skill 14 (Evasion).
//
// 1. This server lets the next skill start 700 ms into a dodge (583 ms at the dodge's 1.2 speed).
//    The mod's data says 375 ms, so it showed the 2nd dodge before the server would take it.
// 2. The mod lets the 2nd dodge through at any moment while the "second dodge" buff is up. Now a
//    dodge pressed during a dodge waits for the same point as every other skill does.
// 3. The 4 s dodge cooldown sits on the hidden base skill (14-99), not on the 1st dodge (14-0).
//    The check for the 1st dodge now counts that cooldown too.

const VALKYRIE = 12;
const EVASION = 14;
const SERVER_CANCEL_TIME = 700; // UserSkillData_Glaiver_*.xml: <Pending startTime="700"/>, rearCancelStartTime="700"

module.exports = function ValkyrieEvasionFix(mod, mods) {
    const isValkyrie = () => mods.player && mods.player.job === VALKYRIE;
    const skillInfo = id => mods.utils.getSkillInfo(id);

    const fixTimings = () => {
        if (!isValkyrie()) return;
        for (const key in mods.skills.info.skillData) {
            const s = skillInfo(+key);
            if (s.skill !== EVASION || (s.sub !== 0 && s.sub !== 1)) continue;
            const data = mods.skills._getInfo(s.id);
            if (!data || !data.cancels) continue;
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
