import player from '../create/player.js';

export default class awaitMap extends player {
    constructor() {
        super();

    }

    /**
     * @module loadGame
     * @desc: Kiểm tra các đối tượng trên bản đồ đã được tạo và hiển thị lên màn hình chưa, nếu chưa thì tiếp tục quay lại render.
     * @if  : Nếu đối tượng chưa render, có thể xẩy ra một số lỗi như: không thể cho NPC chạm đất, cho nhân vật chính khi vào bản đồ chạm đất (dẫn tới tình trạng lơ lửng).
     */

    successLoadGame = () => {

        this.inGame.visible = true;
        this.loadGame.visible = false;
        this.vaomap = 1;
        this.snowlyKeoMap();
        this.xulynamdat(this.my.id,true);

    }

    checkCreateObjectOnMap = () => {
        return this.xulyAssetOnMap();
    }


    xulyAssetOnMap = () => {
        /**
         * @since04
         * @desc: What is this?
         * @return: Đây là hàm xử lý các NPC, hay quái trên bản đồ. Chúng ta sẽ loading hết các hiệu ứng của chúng trước khi trả về cho người dùng.
         */
        let list = [];
        this.Charset.forEach(element => {
            if(element.skin) 
            {
                for(let k in element.skin) {
                    let value = element.skin[k];
                    if(!value) continue;
                    // check exist
                    let check = list.findIndex(e => e == value);
                    if(check == -1) list.push(value);

                }
            }
        });
        
        let array = [];

        list.forEach(element => {
            let images = this.getImg(element);
            if(images) {
                let farm = images.farm[0];
                if(farm) {
                    for(let nameSprite in farm) 
                    {
                        let push = farm[nameSprite].farme;
                        if(push) {
                            push.forEach(callNameSprite => {
                                let checked = array.findIndex(e => e == callNameSprite);
                                if(checked == -1) array.push(callNameSprite);
                            });
                        }
                    }
                }
            }
        });



        // Resolve frame names to actual image URLs and deduplicate atlas PNGs.
        const sources = [...new Set(array.map(element => this.getUrlImg(element)))];
        let i = 0;
        let txtLoad = this.loadGame.getChildByName('txtLoadgame');

        let PromiseLoad = (src) => {
            return new Promise((resolve) => {
                txtLoad.visible = true;
                if(PIXI.utils.TextureCache[src]) {
                    i++;
                    return resolve();
                }

                this.load(src).then(e => {
                    i += 1;
                    txtLoad.text = 'Đã tải ' + i + '/' + sources.length + ' gói tài nguyên nhân vật... ';
                    txtLoad.x = this.gameWidth / 2 - txtLoad.width / 2;
                    resolve();
                }).catch(error => {
                    console.warn('Không tải được tài nguyên:', src, error);
                    i += 1;
                    resolve();
                });
            });
        };

        const timeLoad = Date.now();
        Promise.all(sources.map(src => PromiseLoad(src))).then(() => {
            console.log('load Sprite images (' + sources.length + '): ' + (Date.now() - timeLoad) + 'ms');
            txtLoad.visible = false;
            return this.successLoadGame();
        });
    }
}
