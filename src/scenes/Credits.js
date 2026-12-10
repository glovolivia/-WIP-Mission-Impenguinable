import { setupButton } from "./helpers/setupButton.js";

export class Credits extends Phaser.Scene {
    constructor() {
        super('Credits');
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

        this.ui.add(this.add.text(650, 120, "Credits", { fontSize: '128px', fontFamily: 'Impact', fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 220, "Game Design & Programming", { fontSize: '24px', fontFamily: 'Impact', fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 280, "Jesse Chung, Wyatt Berson", { fontSize: '48px', fontFamily: 'Impact',fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 340, "Oliwia Glowczynska", { fontSize: '48px', fontFamily: 'Impact',fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 420, "Art & UI assets", { fontSize: '24px', fontFamily: 'Impact',fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 460, "opengameart.org", { fontSize: '48px', fontFamily: 'Impact',fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 540, "Audio", { fontSize: '24px', fontFamily: 'Impact',fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 580, "opengameart.org", { fontSize: '48px', fontFamily: 'Impact',fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        //this.ui.add(this.add.text(650, 640, "kenney.nl", { fontSize: '48px', fontFamily: 'Impact',fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));
        this.ui.add(this.add.text(650, 640, "Kanpelle (on itch.io)", { fontSize: '48px', fontFamily: 'Impact',fill: '#FFF6DA', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setShadow(3, 3, '#667580', 4));

        this.tweens.add({
            targets: this.ui,
            repeat: -1,
            yoyo: true,
            y: -5,
            ease: 'Sine.easeInOut',
        });
    }
    
}
