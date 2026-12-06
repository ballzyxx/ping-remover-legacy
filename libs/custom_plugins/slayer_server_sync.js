'use strict';
// Slayer fixes for the TW 100.02 server. Plain JavaScript, loaded by the mod's own plugin loader from
// libs/custom_plugins. Compared with the server's UserSkillData_Slayer_<Race>_<Gender>.xml (all 11 races):
//
//  Unsheathe (28): on this server every charge stage fires the full hit 280103 (ChargeStage shotSkillId, and an
//      early 280101 / 280102 is redirected to 280103). The mod's data fired 280101 / 280102 on an early release,
//      so the skill it showed was not the one the server used. The timing of the three is the same.
//  Chained Savage Strike (270130): the server chains Overhand Strike, Measured Slice and Eviscerate from it into
//      their fast version (sub 30), like it does from the normal Savage Strike. The mod's data had no chain there,
//      so it played the slow version while the server played the fast one.
//  High Elf male only: the mod chained Savage Strike into Whirlwind. That came from two broken links in the game
//      data (to Whirlwind 31230, a skill that doesn't exist). The server file no longer has them and no other race
//      has this chain, so the mod doesn't either.
//
// Only data that still has the old value is changed, so a reload is safe.

const SLAYER = 2;
const HIGHELF_M = 10303; // character templateId
const UNSHEATHE = 28;
const SAVAGE_STRIKE = 27;
const WHIRLWIND = 3;
// next skill -> sub it becomes when pressed during or right after the chained Savage Strike
const CHAINED_SAVAGE_STRIKE = { 8: [30], 23: [30], 24: [30] }; // Overhand Strike, Measured Slice, Eviscerate

module.exports = function SlayerServerSync(mod, mods) {
    const apply = () => {
        if (!mods.player || mods.player.job !== SLAYER) return;
        for (const key in mods.skills.info.skillData) {
            const id = +key;
            const skill = Math.floor(id / 10000), sub = id % 100;
            const data = mods.skills._getInfo(id);
            if (!data) continue;

            // Unsheathe: the release skill of each charge stage is animLength[stage][1]
            if (skill === UNSHEATHE && sub === 0 && Array.isArray(data.animLength)) {
                for (const stage of data.animLength) {
                    if (!Array.isArray(stage) || typeof stage[1] !== 'number') continue;
                    const shot = stage[1], shotSub = shot % 100;
                    if (Math.floor(shot / 10000) === UNSHEATHE && (shotSub === 1 || shotSub === 2)) stage[1] = shot - shotSub + 3;
                }
            }

            if (skill === SAVAGE_STRIKE && sub === 30) {
                if (!data.chains) data.chains = {};
                for (const next in CHAINED_SAVAGE_STRIKE) {
                    if (data.chains[next] === undefined) data.chains[next] = CHAINED_SAVAGE_STRIKE[next].slice();
                }
            }

            if (skill === SAVAGE_STRIKE && mods.player.templateId === HIGHELF_M && data.chains) delete data.chains[WHIRLWIND];
        }
    };

    mods.skills.on('loaded', apply);
    apply();

    this.destructor = () => {
        mods.skills.off('loaded', apply);
    };
};
