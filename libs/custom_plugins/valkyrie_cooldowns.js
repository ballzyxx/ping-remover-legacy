'use strict';
// Valkyrie cooldown fix for the TW 100.02 server. Plain JavaScript, loaded by the mod's own plugin
// loader from libs/custom_plugins. The mod's data has longer cooldowns than this server for two
// skills (UserSkillData_Glaiver_*.xml, <Precondition coolTime>), the same for Castanic and Elin:
//   Titansbane (8):  380 s in the mod, 360 s on the server
//   Godsfall  (25):  262 s in the mod, 240 s on the server
// Only entries that still have the mod's old value are changed, so a reload or newer data is left alone.

const VALKYRIE = 12;
const FIXES = {
    8: { from: 380000, to: 360000 },  // Titansbane
    25: { from: 262000, to: 240000 }, // Godsfall
};

module.exports = function ValkyrieCooldownFix(mod, mods) {
    const fixCooldowns = () => {
        if (!mods.player || mods.player.job !== VALKYRIE) return;
        for (const key in mods.skills.info.skillData) {
            const s = mods.utils.getSkillInfo(+key);
            const fix = FIXES[s.skill];
            if (!fix) continue;
            const data = mods.skills._getInfo(s.id);
            if (data && data.cooldown && data.cooldown.cooltime === fix.from) data.cooldown.cooltime = fix.to;
        }
    };

    mods.skills.on('loaded', fixCooldowns);
    fixCooldowns();

    this.destructor = () => {
        mods.skills.off('loaded', fixCooldowns);
    };
};
