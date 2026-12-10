import { setupButton } from "./helpers/setupButton.js";

export class Controls extends Phaser.Scene {
    constructor() {
        super('Controls');
    }

    
    preload() {
        this.load.image('backgroundCC', 'assets/Graphics/IMG_0146.png');
        this.load.spritesheet('close', 'assets/Graphics/UI/arrowsleft.png', {
            frameWidth: 24,
            heightWidth: 24,
        });
    
    }
    
    create() {
        //load background
        this.background = this.add.sprite(640, 360, 'backgroundCC').setDisplaySize(1280,720);

        //camera fade in
        this.cameras.main.fadeIn(200, 0, 0, 0);

        this.add.rectangle(640, 360, 1280, 720, 0x00000, 0.12);
        this.ui = this.add.container(0,0);
    
            
        this.backButton = setupButton(this, 'close' , null, 50, 45, 2, ['close', 3], ['close',2], 'Start', 'click');

        this.ui.add(this.add.text(650, 120, "Controls", { fontSize: '64px', fontFamily: 'Impact', fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 230, "Move Left : A/Left Arrow", { fontSize: '48px', fontFamily: 'Impact', fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 290, "Move Right : D/Right Arrow", { fontSize: '48px', fontFamily: 'Impact', fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 350, "Move Up : W/Up Arrow", { fontSize: '48px', fontFamily: 'Impact', fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 410, "Move Down : S/Down Arrow", { fontSize: '48px', fontFamily: 'Impact', fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 470, "Switch Characters : E", { fontSize: '48px', fontFamily: 'Impact', fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 570, "You can interact with various objects \n(Exploding Barrels as Rico and Activating Gates as Kowalski) \nby running into them.", { fontSize: '24px', fontFamily: 'Impact', fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));

        this.tweens.add({
            targets: this.ui,
            repeat: -1,
            yoyo: true,
            y: -3,
            ease: 'Sine.easeInOut',
        });
    }
    
}
