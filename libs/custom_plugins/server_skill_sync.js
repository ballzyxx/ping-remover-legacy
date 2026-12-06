'use strict';
// Skill data sync for the TW 100.02 server. Plain JavaScript, loaded by the mod's own plugin loader from
// libs/custom_plugins. Generated from the server's UserSkillData_<Class>_<Race>_<Gender>.xml files compared with
// the mod's skill data (after the Valkyrie plugins), for all 99 race/class types. It sets three things to the
// server's values:
//
//  fixed: skills the server plays without attack speed (ignoreAttackSpeed="true") but the mod sped up with
//         attack speed, so with attack speed on gear the mod showed the next skill before the server took it.
//  move:  walk-out time (Cancel moveCancelStartTime, raw; -1 = none). The mod let you walk out earlier than the
//         server, so walking in that gap put you out of sync with the server.
//  mp:    MP cost (Precondition Cost mp).
//
// A plain number or list applies to every race of the class; an object lists values per character templateId.
// Setting a value that already matches changes nothing, so a reload is safe.

const DATA = {
    "0": {
        "name": "Warrior",
        "move": {
            "290100": 1800,
            "290200": 1800,
            "290300": 1800,
            "290400": 1800,
            "290500": 1800,
            "290600": 1800,
            "290700": 1800,
            "290800": 1800,
            "290900": 1800,
            "370100": 1800
        }
    },
    "1": {
        "name": "Lancer",
        "move": {
            "250100": 2200,
            "250200": 2200,
            "250300": 2200,
            "250400": 2200,
            "250500": 2200,
            "250600": 2200,
            "250700": 2200,
            "250800": 2200,
            "250900": 2200,
            "251000": 2200,
            "280101": 1500
        }
    },
    "2": {
        "name": "Slayer",
        "move": {
            "130100": 1600,
            "130200": 1600,
            "130300": 1600,
            "130400": 1600,
            "130500": 1600,
            "130600": 1600,
            "130700": 1600,
            "130800": 1600,
            "130900": 1600,
            "131000": 1600,
            "260100": 2700,
            "270100": 502,
            "270130": 502,
            "270131": 502
        }
    },
    "3": {
        "name": "Berserker",
        "fixed": [20231],
        "move": {
            "180100": 550,
            "180200": 550,
            "180300": 550,
            "180400": 550,
            "180500": 550,
            "180600": 550,
            "180700": 550,
            "180800": 550,
            "180900": 550
        }
    },
    "4": {
        "name": "Sorcerer",
        "fixed": [350116, 350120]
    },
    "6": {
        "name": "Priest",
        "move": {
            "10102": 650,
            "10103": 650,
            "10202": 650,
            "10203": 650,
            "10302": 650,
            "10303": 650,
            "10402": 650,
            "10403": 650,
            "10502": 650,
            "10503": 650,
            "10602": 650,
            "10603": 650,
            "10702": 650,
            "10703": 650,
            "10802": 650,
            "10803": 650,
            "10902": 650,
            "10903": 650,
            "11002": 650,
            "11003": 650,
            "11102": 650,
            "11103": 650,
            "11202": 650,
            "11203": 650
        }
    },
    "7": {
        "name": "Mystic",
        "mp": {
            "370400": 437,
            "370500": 437,
            "410100": 375,
            "410200": 375,
            "410300": 375,
            "410400": 375,
            "410500": 375,
            "410600": 375,
            "410700": 375,
            "410800": 375,
            "410900": 375,
            "420100": 375,
            "420200": 375,
            "420300": 375,
            "420400": 375,
            "420500": 375,
            "420600": 375,
            "420700": 375,
            "420800": 375,
            "420900": 375,
            "421000": 375,
            "423000": 375,
            "423100": 375,
            "423200": 375,
            "470100": 350
        }
    },
    "8": {
        "name": "Reaper",
        "move": {
            "400100": 450,
            "400130": 450
        }
    },
    "9": {
        "name": "Gunner",
        "fixed": [150100, 150200, 150300, 150400, 150500, 150600, 150700, 150800, 150900, 151000, 151100, 400100, 410100],
        "move": {
            "130101": 5600,
            "130102": 5600,
            "130130": 5600,
            "130201": 5600,
            "130202": 5600,
            "130230": 5600,
            "400100": 800,
            "400101": 800,
            "400102": 800,
            "400131": 800,
            "400132": 800,
            "440101": 5600,
            "440130": 5600
        }
    },
    "10": {
        "name": "Brawler",
        "fixed": [81130, 90100, 90200, 90300, 90400, 90500, 90600, 90700, 90800, 90900, 91000, 91100, 91200, 160100, 160200, 160300, 160400, 160500, 160600, 160700, 160800, 160900, 161000, 161100],
        "move": {
            "260107": 1100,
            "400100": 500,
            "400130": 500
        }
    },
    "11": {
        "name": "Ninja",
        "fixed": [90120, 90121, 160120, 160121, 160220, 160221, 160320, 160321, 160420, 160421, 180122, 180222, 180322, 180422, 180522, 180622, 180722, 180822, 180922, 181022, 181122, 210140, 210141, 210142, 210143, 210144, 210145],
        "move": {
            "20100": 600,
            "20130": 600
        }
    },
    "12": {
        "name": "Valkyrie",
        "fixed": [160120, 160220, 160320, 160420, 160520, 160620, 160720, 160820, 160920, 161020, 161120, 161220, 165120, 165220, 165320, 165420, 165520, 165620, 165720, 165820, 165920, 166020, 166120, 166220, 210120, 215120]
    }
};

module.exports = function ServerSkillSync(mod, mods) {
    const valueFor = (v, templateId) => (v !== null && typeof v === 'object' ? v[templateId] : v);

    const apply = () => {
        if (!mods.player) return;
        const table = DATA[mods.player.job];
        if (!table) return;
        const templateId = mods.player.templateId;
        for (const entry of table.fixed || []) {
            const id = typeof entry === 'number' ? entry : entry.id;
            if (typeof entry === 'object' && !entry.templates.includes(templateId)) continue;
            const data = mods.skills._getInfo(id);
            if (data) data.fixedSpeed = true;
        }
        for (const id in table.move || {}) {
            const raw = valueFor(table.move[id], templateId);
            const data = mods.skills._getInfo(+id);
            if (raw === undefined || !data || !data.cancels) continue;
            data.cancels.move = raw < 0 ? -1 : raw / (data.timeRate || 1);
        }
        for (const id in table.mp || {}) {
            const mp = valueFor(table.mp[id], templateId);
            const data = mods.skills._getInfo(+id);
            if (mp === undefined || !data) continue;
            if (!data.resourceUsage) data.resourceUsage = { hp: 0, mp: 0, st: 0, stRate: 0 };
            data.resourceUsage.mp = mp;
        }
    };

    mods.skills.on('loaded', apply);
    apply();

    this.destructor = () => {
        mods.skills.off('loaded', apply);
    };
};
