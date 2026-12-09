import { setupButton } from "./helpers/setupButton.js";
import { loadGame, hasSave, resetSave } from "./helpers/save.js";

export class Start extends Phaser.Scene {

    constructor() {
        super('Start');
    }

    preload() {
        //this.load.image('background', 'assets/Graphics/HomeScreen.png' );
        this.load.image('button', 'assets/Graphics/buttonLong_brown.png');
        this.load.image('pressed', 'assets/Graphics/buttonLong_brown_pressed.png');

        this.load.image('squareButton', 'assets/Graphics/buttonSquare_brown.png');
        this.load.image('squareButtonPressed', 'assets/Graphics/buttonSquare_brown_pressed.png');

        this.load.audio('click', 'assets/Audio/click1.wav');
        this.load.audio('bgMusic', 'assets/Audio/Background Music/crouch-jumping-in-your-walls.ogg');
        //this.load.audio('splash', 'assets/Audio/cannon_miss.ogg');

        //Player images loaded here so they can be accessed from anywhere 
        this.load.spritesheet("Rico", 'assets/Graphics/Penguins/sprPenguinP.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet("Kowalski", 'assets/Graphics/Penguins/Rowalski.png', {
            frameWidth: 24,
            frameHeight: 32
        });
        //this.load.image("player_chill", 'assets/Graphics/frog_rest.png');



    }

    async create() {
        this.background = this.add.image(640, 360,'background');
        this.background.setDisplaySize(1280, 720);

        //camera fade in
        this.cameras.main.fadeIn(200, 0, 0, 0);
        
        if(!this.sound.get('bgMusic')) this.sound.play('bgMusic', { volume: 0.2, loop: true });

        //Get cords on pointerdown (easier to set up UI)
        this.input.on('pointerdown', (pointer) => {
            console.log(`X: ${pointer.x}, Y: ${pointer.y}`);
        });

        this.add.rectangle(640, 360, 1280, 720, 0x00000, 0.12);
        //container to animate later
        this.ui = this.add.container(0,0);

        //Load font
        const font = new FontFace('Lilita One', 'url("assets/Fonts/LilitaOne-Regular.ttf")');
        const loadFont = await font.load();
        document.fonts.add(loadFont);

        //title
        this.ui.add(this.add.text(650, 150, 'Mission Impeguinable', { fontSize: '100px', fontFamily: 'Lilita One', fill: '#FFF', stroke: "#5a9513", strokeThickness: 20 }).setOrigin(0.5).setShadow(10, 10, '#314e0d76', 14));

        //buttons
        if (hasSave()){
            this.ui.add(setupButton(this, null, 'Continue', 655, 290, 2, 'button', 'pressed', loadGame().currentLevel, 'click'));
            this.ui.add(setupButton(this, null, 'Controls', 470, 400, 1.8, 'button', 'pressed', 'Controls', 'click'));
            this.ui.add(setupButton(this, null, 'Credits', 850, 400, 1.8, 'button', 'pressed', 'Credits', 'click'));
            
            const reset_button = this.add.text(200, 650, "Reset", { fontSize: "32px", fill: "#FFF" });
            reset_button.setOrigin(0.5);
            reset_button.setInteractive({ useHandCursor: true });
            reset_button.on("pointerdown", () => { resetSave(); location.reload() });
        }
        else {
            this.ui.add(setupButton(this, null, 'Start', 655, 290, 2, 'button', 'pressed', 'TestingLevel', 'click'));
            this.ui.add(setupButton(this, null, 'Controls', 470, 400, 1.8, 'button', 'pressed', 'Controls', 'click'));
            this.ui.add(setupButton(this, null, 'Credits', 850, 400, 1.8, 'button', 'pressed', 'Credits', 'click'));
        }
        

        this.tweens.add({
            targets: this.ui,
            y: this.ui.y - 5,
            repeat: -1,
            ease: 'Sine.easeInOut',
            yoyo: true,
        });


    }
    
}
