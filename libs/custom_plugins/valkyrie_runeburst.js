'use strict';
// Valkyrie Runeburst timing fix for the TW 100.02 server. Plain JavaScript, loaded by the mod's own
// plugin loader from libs/custom_plugins. It only touches Valkyrie skill 16 (Runeburst).
//
// The mod's data plays Runeburst at speed 1.4, but this server runs it at 1.0
// (UserSkillData_Glaiver_*.xml: timeRate="1.000000"). So the mod ended Runeburst about 370 ms
// early and let the next skill out about 340 ms before the server takes it (857 ms instead of
// 1200 ms). The raw cancel times are the same on both sides, so every time value of these skills
// is stretched by 1.4 / 1.0. After that, all 84 Runeburst entries match the server for both races.

const VALKYRIE = 12;
const RUNEBURST = 16;
const MOD_RATE = 1.4;
const SERVER_RATE = 1.0;
const CANCEL_KEYS = ['front', 'move', 'rearStartTime', 'rearEndTime', 'pendingStartTime', 'pendingEndTime'];

module.exports = function ValkyrieRuneburstFix(mod, mods) {
    const factor = MOD_RATE / SERVER_RATE;
    const stretch = v => (typeof v === 'number' && v > 0 ? v * factor : v);
    const stretchDelays = list => {
        for (const a of list || []) if (a && !a.fixed) a.delay = stretch(a.delay);
    };

    const fixTimings = () => {
        if (!mods.player || mods.player.job !== VALKYRIE) return;
        for (const key in mods.skills.info.skillData) {
            const s = mods.utils.getSkillInfo(+key);
            if (s.skill !== RUNEBURST) continue;
            const data = mods.skills._getInfo(s.id);
            // Only data that still has the old speed; a second load or newer data is left alone.
            if (!data || Math.abs((data.timeRate || 1) - MOD_RATE) > 0.001) continue;

            if (data.cancels) for (const k of CANCEL_KEYS) data.cancels[k] = stretch(data.cancels[k]);
            if (Array.isArray(data.animLength)) {
                data.animLength = data.animLength.map(x => (Array.isArray(x) ? [stretch(x[0]), ...x.slice(1)] : stretch(x)));
            } else {
                data.animLength = stretch(data.animLength);
            }
            if (Array.isArray(data.targeting)) data.targeting = data.targeting.map(stretch);
            data.lastHit = stretch(data.lastHit);
            if (data.cooldown) data.cooldown.delay = stretch(data.cooldown.delay);
            stretchDelays(data.abnormalityApply);
            if (data.abnormalityConsume) {
                stretchDelays(data.abnormalityConsume.stage);
                stretchDelays(data.abnormalityConsume.end);
            }
            data.timeRate = SERVER_RATE;
        }
    };

    mods.skills.on('loaded', fixTimings);
    fixTimings();

    this.destructor = () => {
        mods.skills.off('loaded', fixTimings);
    };
};
