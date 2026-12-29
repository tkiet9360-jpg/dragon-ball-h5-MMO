import SheetImges from './sheet.js';
export default class source extends SheetImges {
    constructor() {
        super();
        this.images = [];
        this.assets = [];
        this.PC = 0;
        this.skill_active = [];
        this.item = [];
        this.skill = [];

        this.base_co = [];

        this.spriteComBo = [];
        this.base_combo = [];

        this.createObjectItem();

    }

    danhHieu = (sucmanh) => {
        return 'Tân binh';
    }

    nhapPath(path) {
        for(let i = 0; i < path.length; i++) {
            this.images.push(path[i]);
        }
    }

    getSkin(name) {
        let skin = this.images.find(e => e.name == name);
        if(!skin) return this.images[0];
        return skin;
    }

    coverImgMap = (url) => {

        let sheet = this.coverSheet(url);
        if(sheet) return sheet;

        let find = this.assets.find(e => e.name == url);

        let src = PIXI.Texture.from(find.url, {
            resourceOptions: {
                createBitmap: false,
            },
        });
        return src;
    }

    load (link) {
        return PIXI.Assets.load(link);
    }

    getUrlImg(name, folder = 'char') {
        // Legacy public atlas entries.
        let sheet = this.checkSheet(name);
        if(sheet) return './assets/char/' + sheet.sheet + '.png';

        if(typeof name == 'number') name = name.toString();

        // Frames in the expanded atlas index are stored inside a shared PNG.
        // Return the atlas image path so the caller preloads it only once.
        let atlas = this.listSheet.find(e => e.n == name);
        if(!atlas) atlas = this.listBigSheet.find(e => e.n == name);
        if(atlas) return './assets/sheet/' + atlas.t;

        // Mob/NPC animation frames use "group_frame" names and live in modhd
        // as "group-frame.png". Keep this on-demand: only frames referenced
        // by the current map are requested.
        if(/^\d+_\d+$/.test(name)) {
            return './assets/modhd/' + name.replace('_', '-') + '.png';
        }

        return './assets/' + folder + '/' + name + '.png';
    }

    coverImg(name, folder = 'char') {
        // check Sheet 
        let sheet = this.coverSheet(name);
        if(sheet) return sheet;

        if(typeof name == 'number') name = name.toString();

        // Mob/NPC frames are stored in modhd with a hyphen instead of underscore.
        // The matching image is loaded only when the sprite is actually requested.
        const imageUrl = /^\d+_\d+$/.test(name)
            ? './assets/modhd/' + name.replace('_', '-') + '.png'
            : './assets/' + folder + '/' + name + '.png';

        return PIXI.Texture.from(imageUrl, {
            resourceOptions: {
                createBitmap: false,
            },
        });
    }

    number_format = function(number) {
        return number.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,')
    }

    usedSkill = function(id) {
        let re = this.skill_active.find(e => e.id == id);
        if(!re) return false;
        return re;
    }

    getImg = function(name) {
        let imgx = this.images.find((image) => {
            return image.name == name;
        });
        return imgx;
    };

    getFarm = function(name, num, type) {
        let skin = this.getSkin(name);
        if(!skin) return false;
        skin = skin.farm[0];
        let old = skin;
        skin = skin[type];
        if(!skin) {
            for(let g in old) {
                skin = old[g];
                console.log(skin)
                break;
            }
        }
        if(num > skin.farme.length) num = 0;
        return skin.farme[num];
    };

    checkSkill = function(name, level) {

        const skillElement = this.skill.find(element => element.name === name);
        if(skillElement) {
            const srcElement = skillElement.src.find(e => e.level === level);
            if(srcElement) {
                return srcElement;
            }
        }
    }

    deleteSkill = function(id) {
        // set type = delete
        let check = this.dataSkill.find(element => element.id === id);
        if(check) {
            check.type = 'delete';
        }
    }

    rand = function(min, max) {
        return Math.floor(Math.random() * (max - min + 1) + min);
    }

    createObjectItem = function() {
        this.itemTypeName = {
            hp: {
                name: 'HP',
                type: '+',
            },
            giap: {
                name: 'Giáp',
                type: '+',
            },

            chimang: {
                name: 'Chí mạng',
                type: '%',
            },
            sucdanh: {
                name: 'Sức đánh',
                type: '+',
            },
            ki: {
                name: 'Ki',
                type: '+',
            },
            hutmau: {
                name: '% HP từ đòn đánh',
                type: '%',
            },
            hoimau: {
                name: '% HP sau 30s',
                type: '%',
            },
            hoiki: {
                name: '% KI sau 30s',
                type: '%',
            },
            hutki: {
                name: '% KI từ đòn đánh',
                type: '%',
            },
            hoiki30s: {
                name: ' KI sau 30s',
                type: '%',
            },
            hoihp30s: {
                name: ' HP sau 30s',
                type: '%',
            },
            phandon: {
                name: '% Phản đòn',
                type: '%',
            },
            hoichieu: {
                name: '% Hồi chiêu',
                type: '%',
            },
            gocgiap: {
                name: '% Giáp',
                type: '%',
            },
            gochp: {
                name: '% HP',
                type: '%',
            },
            gocki: {
                name: '% Ki',
                type: '%',
            },
            gocsucdanh: {
                name: '% Sức đánh',
                type: '%',
            },

        }
    }

}
