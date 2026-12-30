import activeAccountView from './activeAccount.js';

class loginView extends activeAccountView {
    constructor() {
        super();
        this.guestWelcome = new PIXI.Container();
        this.guestMenu = new PIXI.Container();
    }

    pageLogin() {
        this.guestContainer.removeChildren();
        clearInterval(this.InputSetInverti);
        this.loadGame.visible = false;
        this.guestContainer.visible = true;

        // Keep the login scene on the complete game viewport.
        const scene = this.createBackgroundMap();
        scene.x = 0;
        scene.y = 0;
        this.guestContainer.addChild(scene);

        const screenW = Math.max(1, this.gameWidth);
        const screenH = Math.max(1, this.gameHeight);
        const panelW = Math.min(500, screenW * 0.88);
        const panelH = Math.min(270, screenH * 0.78);

        const background = new PIXI.Graphics();
        background.beginFill(0x0b1f3a, 0.96);
        background.lineStyle(3, 0xffc857, 1);
        background.drawRoundedRect(0, 0, panelW, panelH, 16);
        background.endFill();
        background.x = (screenW - panelW) / 2;
        background.y = (screenH - panelH) / 2;
        this.guestContainer.addChild(background);

        const logo = this.CreateLogo(panelW * 0.72);
        logo.x = (panelW - logo.width) / 2;
        logo.y = 12;
        background.addChild(logo);

        const inputW = panelW * 0.78;
        const inputH = Math.max(34, Math.min(44, panelH * 0.17));
        const inputX = (panelW - inputW) / 2;
        const inputY = Math.max(62, panelH * 0.31);

        const inputStyle = {
            input: {
                fontSize: '16px',
                padding: '8px',
                color: '#f4fbff',
                width: inputW,
                height: inputH,
            },
            box: {
                default: { fill: 0x17365d, rounded: 10, stroke: { color: 0x42c5ff, width: 1 } },
                focused: { fill: 0x24527d, rounded: 10, stroke: { color: 0xffc857, width: 2 } },
                disabled: { fill: 0xDBDBDB, rounded: 10 }
            }
        };

        const usernameInput = new PIXI.TextInput(inputStyle);
        usernameInput.placeholder = 'Tên tài khoản';
        usernameInput.text = this.username || '';
        usernameInput.x = inputX;
        usernameInput.y = inputY;
        background.addChild(usernameInput);

        const passwordInput = new PIXI.TextInput({
            input: { ...inputStyle.input, type: 'password' },
            box: inputStyle.box
        });
        passwordInput.placeholder = 'Mật khẩu';
        passwordInput.htmlInput.setAttribute('type', 'password');
        passwordInput.text = this.password || '';
        passwordInput.x = inputX;
        passwordInput.y = inputY + inputH + 12;
        background.addChild(passwordInput);

        const buttonY = Math.min(panelH - 54, passwordInput.y + inputH + 14);
        const buttonH = Math.max(36, Math.min(44, panelH * 0.17));
        const gap = 12;
        const buttonW = (panelW * 0.78 - gap) / 2;

        const makeButton = (label, x, fill, stroke, textColor, onClick) => {
            const button = new PIXI.Graphics();
            button.lineStyle(2, stroke, 1);
            button.beginFill(fill, 1);
            button.drawRoundedRect(0, 0, buttonW, buttonH, 12);
            button.endFill();
            button.x = x;
            button.y = buttonY;
            button.interactive = true;
            button.buttonMode = true;
            button.cursor = 'pointer';

            const text = new PIXI.Text(label, {
                fontFamily: 'fontchinh',
                fontSize: 15,
                fill: textColor,
                align: 'center',
                fontWeight: 'bold',
            });
            text.x = (buttonW - text.width) / 2;
            text.y = (buttonH - text.height) / 2;
            button.addChild(text);
            button.on('pointerdown', onClick);
            background.addChild(button);
            return button;
        };

        const actionLogin = () => {
            passwordInput.blur();
            usernameInput.blur();
            this.setCookie('username', usernameInput.text, 30);
            this.setCookie('password', passwordInput.text, 30);
            this.CreatedCookie();
            this.playSound('click');
            return this.CreateMainGuestGame();
        };

        makeButton('VÀO GAME', panelW * 0.11, 0xffc857, 0xffe08a, 0x10243d, actionLogin);
        makeButton('QUÊN MẬT KHẨU', panelW * 0.11 + buttonW + gap, 0x17365d, 0x42c5ff, 0xf4fbff, () => {
            this.playSound('click');
            this.notice('Vui lòng vào trang chủ của trò chơi để quên mật khẩu.');
        });
    }
}

export default loginView;
