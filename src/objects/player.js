export class Player extends Phaser.Physics.Arcade.Sprite{
    constructor(scene, x, y, texture, frame) {
        super(scene, x, y, texture, frame);
        this.character = texture.toLowerCase()
		scene.add.existing(this);
		scene.physics.add.existing(this);

		this.setCollideWorldBounds(true);
        this.setMaxVelocity(400,400);
        this.setDrag(300, 300);
        this.speed = 100
        
        this.hasBomb = true;
        this.hasKey = false;

        this.up = this.scene.input.keyboard.addKey("W", false, true);
        this.down = this.scene.input.keyboard.addKey("S", false, true);
        this.left = this.scene.input.keyboard.addKey("A", false, true);
        this.right = this.scene.input.keyboard.addKey("D", false, true);
        this.jump = this.scene.input.keyboard.addKey("SPACE", false, true);
        this.cursor = this.scene.input.keyboard.createCursorKeys();

        this.anims.create({
            key: 'walk-up-kowalski',
            frames: this.anims.generateFrameNumbers('Kowalski', {
                start: 0,
                end: 2
            }),
            frameRate: 8,
            repeat: -1
        });
        this.anims.create({
            key: 'walk-right-kowalski',
            frames: this.anims.generateFrameNumbers('Kowalski', {
                start: 3,
                end: 5
            }),
            frameRate: 8,
            repeat: -1
        });
        this.anims.create({
            key: 'walk-down-kowalski',
            frames: this.anims.generateFrameNumbers('Kowalski', {
                start: 6,
                end: 8
            }),
            frameRate: 8,
            repeat: -1
        });
        this.anims.create({
            key: 'walk-left-kowalski',
            frames: this.anims.generateFrameNumbers('Kowalski', {
                start: 9,
                end: 11
            }),
            frameRate: 8,
            repeat: -1
        });
        this.anims.create({
            key: 'walk-right-rico',
            frames: this.anims.generateFrameNumbers('Rico', {
                start: 8,
                end: 14
            }),
            frameRate: 12,
            repeat: -1
        });
    }

    getGroundTile() {
        const x = this.body.center.x;
        const y = this.body.center.y;
        return this.groundLayer.getTileAtWorldXY(x, y);
    }

    update(time, delta){
        const up = this.cursor.up.isDown || this.up.isDown
        const down = this.cursor.down.isDown || this.down.isDown
        const right = this.cursor.right.isDown || this.right.isDown
        const left = this.cursor.left.isDown || this.left.isDown


        //temp movement code so its quick for testing
        this.setVelocity(0, 0);

        if(up) { this.setVelocityY(-this.speed) }
        if(down) {this.setVelocityY(this.speed)}
        if(right) { this.setVelocityX(this.speed)}
        if(left) {this.setVelocityX(-this.speed)}

        if(up) { 
            this.play('walk-up-kowalski', true);
            //SAME FOR BOTH
        }
        else if(down) {
            this.play('walk-down-kowalski', true);
            //SAME FOR BOTH
        }
        else if(right) {
            this.setFlipX(false);
            this.play(`walk-right-${this.character}`, true);
        }
        else if(left) {
            this.setFlipX(true);
            this.play(`walk-right-${this.character}`, true);
        } else {
            this.anims.stop();
        }

        // this.setAcceleration(0, 0);
        // if (up) {this.setAccelerationY(-200)}
        // if (down) {this.setAccelerationY(200)}
        // if (right) {this.setAccelerationX(200)}
        // if (left) {this.setAccelerationX(-200)}
        // if (!up && !down && !right && !left) {this.setVelocity(0,0)}

    }
}
