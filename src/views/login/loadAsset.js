import objectMap from '../map/map.js';

export default class getAssetPixi extends objectMap {
    constructor() {
        super();
    }

    loadSuccessAll = () => {
        this.CreateMainGuestGame();
        let txt2 = this.loadGame.getChildByName('txt2');
        let txtLoad = this.loadGame.getChildByName('txtLoadgame');
        if(txt2 && txtLoad) {
            txt2.visible = false;
            txtLoad.visible = false;
        }
    }

    loadAtlasIndex = async () => {
        // Read metadata only; the corresponding PNG is requested when a sprite is used.
        const atlasFiles = [
            'dam.json',
            'demo-0.json', 'demo-1.json', 'demo-2.json', 'demo-3.json', 'demo-4.json', 'demo-5.json',
            'khac-0.json', 'khac-1.json', 'khac-2.json', 'khac-3.json', 'khac-4.json', 'khac-5.json', 'khac-6.json',
            'map-0.json', 'map-1.json', 'map-2.json',
            'sin0.json', 'sin1.json', 'sin2.json', 'sin3.json', 'sin4.json', 'sin5.json',
            'sin6.json', 'sin7.json', 'sin8.json', 'sin9.json', 'sin10.json', 'sin11.json',
            'trangtri-0.json', 'trangtri-1.json'
        ];

        const index = [];
        const names = new Set();
        const duplicateNames = [];
        const failedFiles = [];

        // Fetch a few small JSON files at a time; never preload the atlas PNGs here.
        for (let start = 0; start < atlasFiles.length; start += 4) {
            const batch = atlasFiles.slice(start, start + 4);
            const loaded = await Promise.all(batch.map(async file => {
                try {
                    const response = await fetch('./assets/sheet/' + file);
                    if (!response.ok) throw new Error('HTTP ' + response.status);
                    return { file, data: await response.json() };
                } catch (error) {
                    failedFiles.push(file);
                    console.warn('Bỏ qua atlas lỗi:', file, error);
                    return null;
                }
            }));

            loaded.forEach(result => {
                if (!result) return;
                const data = result.data;
                const image = data.meta && data.meta.image;
                if (!image || !data.frames) return;

                Object.keys(data.frames).forEach(frameName => {
                    const frame = data.frames[frameName];
                    if (!frame || !frame.frame) return;
                    const name = frameName.replace(/\.png$/i, '');
                    if (names.has(name)) {
                        duplicateNames.push(name);
                        return;
                    }
                    names.add(name);

                    const sourceSize = frame.sourceSize || frame.frame;
                    const spriteSourceSize = frame.spriteSourceSize || null;
                    index.push({
                        n: name,
                        t: image,
                        x: frame.frame.x,
                        y: frame.frame.y,
                        w: frame.frame.w,
                        h: frame.frame.h,
                        origW: sourceSize.w,
                        origH: sourceSize.h,
                        trimmed: frame.trimmed !== false && !!spriteSourceSize,
                        trimX: spriteSourceSize ? spriteSourceSize.x : 0,
                        trimY: spriteSourceSize ? spriteSourceSize.y : 0,
                        trimW: spriteSourceSize ? spriteSourceSize.w : frame.frame.w,
                        trimH: spriteSourceSize ? spriteSourceSize.h : frame.frame.h,
                        rotated: !!frame.rotated
                    });
                });
            });
        }

        this.listBigSheet = index;
        this.listSheet = [];
        this.listSheetEmpty = [];
        console.log('Atlas metadata ready:', index.length, 'frames; duplicates:', duplicateNames.length, 'failed:', failedFiles.length);
    }
    loadAssetMapPreview = () => {
        let i = 0;
        let list = [];
        let txt2 = this.loadGame.getChildByName('txt2');
        let txtLoad = this.loadGame.getChildByName('txtLoadgame');

        let t = 0;
        let invalue = setInterval(() => {
            if(t ==0) txt2.text = 'Loading.';
            if(t ==1) txt2.text = 'Loading..';
            if(t ==2) txt2.text = 'Loading...';
            t++;
            if(t == 3) t = 0;
            txt2.x = this.gameWidth / 2 - txt2.width / 2;
            txt2.visible = true;
        },500);

        let run = () => {
            if(i >= list.length) 
            {
                clearInterval(invalue);
                return this.loadSuccessAll();
            }

            let srcUrl = list[i].url;
            let load = PIXI.Assets.load(srcUrl);
            txtLoad.visible = true;
            load.then(e => {
                i+=1;
                txtLoad.text = 'Đã tải '+i+'/'+(list.length-1)+' gói tài nguyên bản đồ... ';
                txtLoad.x = this.gameWidth / 2 - txtLoad.width / 2;
                run();
            });


        }

        txtLoad.visible = true;

        txtLoad.text = 'Đang tải gói tài nguyên bản đồ...';
        txtLoad.x = this.gameWidth / 2 - txtLoad.width / 2;
        

        run();

    }

    runPromiseAsset = (max,txtLoad,i = 0) => {
        if(this.srcSheetPixi.length == i) 
        {
            txtLoad.visible = false;
            this.loadAtlasIndex().then(() => this.loadAssetMapPreview()).catch(error => {
                console.error('Atlas index load failed:', error);
                this.loadAssetMapPreview();
            });
            return false;
        }

        let name = this.srcSheetPixi[i];

        let load = PIXI.Assets.load('./assets/sheet/' + name + '.json');
        txtLoad.visible = true;

        txtLoad.text = 'Đang tải gói '+name+' '+(Math.floor(i/(max)*100))+'%';
        txtLoad.x = this.gameWidth / 2 - txtLoad.width / 2;

        let t = 0;

        txtLoad.hello = txtLoad.hello || 0;
        let txt2;
        if(txtLoad.hello == 0) 
        {
            txtLoad.hello = 1;
            txt2 = new PIXI.Text('Loading...', {
                fontFamily: 'Arial',
                fontSize: 16,
                fill: 0xFFFFFF,
                fontWeight: 'bold',
            });
            txt2.x = this.gameWidth / 2 - txt2.width / 2;
            txt2.y = txtLoad.y + txtLoad.height + 20;
            txt2.name = 'txt2';
            this.loadGame.addChild(txt2);
        }
        else 
        {
            txt2 = this.loadGame.getChildByName('txt2');
        }

        let invalue = setInterval(() => {
            if(t ==0) txt2.text = 'Loading.';
            if(t ==1) txt2.text = 'Loading..';
            if(t ==2) txt2.text = 'Loading...';
            t++;
            if(t == 3) t = 0;
            txt2.x = this.gameWidth / 2 - txt2.width / 2;
        },500);


        load.then(e => {
            this.assetPixi++;
            txtLoad.text = 'Tải '+name+' thành công. '+(Math.floor(i/(max-1)*100))+'%,... loading...';
            txtLoad.x = this.gameWidth / 2 - txtLoad.width / 2;
            i+=1;
            clearInterval(invalue);
            this.runPromiseAsset(max,txtLoad,i);
        }).catch(error => {
            console.error('Không tải được atlas Pixi:', name, error);
            clearInterval(invalue);
            i += 1;
            this.runPromiseAsset(max,txtLoad,i);
        });

    }
}