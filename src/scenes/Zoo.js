import {Player} from "../objects/player.js"
import { loadGame, hasSave, resetSave } from "./helpers/save.js";

export class Zoo extends Phaser.Scene {
    constructor() {
        super('Zoo');
    }

    preload(){
    }

    create(){

        const map = this.make.tilemap({ key: 'Jesse-LVL' });
        const tileSets = [
            //map.addTilesetImage('TileSetBackgrounds', 'tilesBackgrounds')
        ];

        this.backgroundLayer = map.createLayer('Background', tileSets, 0, 0);
        this.backgroundLayer.setCullPadding(3, 3); //fix odd tile rendering
        map.createLayer('PlatformDecorBehind', tileSets, 0, 0);
        map.createLayer('PlatformDecor', tileSets, 0, 0);
        map.createLayer('Slides', tileSets, 0, 0);
        map.createLayer('Obstacle', tileSets, 0, 0).setCollisionByExclusion([-1]);

        this.player = new Player(this, 0, 0)
        this.physics.add.collider(this.player, this.platforms);
        this.player.setDepth(2);
        this.player.waterLayer = this.waterLayer;
        this.player.groundLayer = this.platforms;
        this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
        this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
        this.cameras.main.startFollow(this.player);
        this.cameras.main.setBackgroundColor('#ccccff'); 
        this.cameras.main.setRoundPixels(true);

        this.finish = this.add.group("finish_line")

        let objects = map.getObjectLayer("collectibles");
        if (objects) {
            for (var obj of objects.objects) {
                if (obj.properties){
                    if (obj.properties[0].name == "finish line"){
                        let finish_line = this.physics.add.staticSprite(obj.x, obj.y, "finish_line");
                        finish_line.setVisible(false);
                        this.finish.add(finish_line)
                    }

                    //Add things here if we want to have collectibles like keys and such
                }                
            }
        }
    }

    update(time, delta){

        this.physics.world.overlap(this.player, this.finish, (p,f) =>{
            //play win sfx
            this.endGame();
        });

    }

    endGame(){}

}