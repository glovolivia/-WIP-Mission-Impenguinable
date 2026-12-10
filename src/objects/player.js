export class Player extends Phaser.Physics.Arcade.Sprite{
    constructor(scene, x, y, texture, frame) {
        super(scene, x, y, texture, frame);
		scene.add.existing(this);
		scene.physics.add.existing(this);

		this.setCollideWorldBounds(true);
        this.setMaxVelocity(400,400);
        this.setDrag(300, 300);
        this.speed = 300
        
        this.hasBomb = true;
        this.hasKey = false;

        this.up = this.scene.input.keyboard.addKey("W", false, true);
        this.down = this.scene.input.keyboard.addKey("S", false, true);
        this.left = this.scene.input.keyboard.addKey("A", false, true);
        this.right = this.scene.input.keyboard.addKey("D", false, true);
        this.jump = this.scene.input.keyboard.addKey("SPACE", false, true);
        this.cursor = this.scene.input.keyboard.createCursorKeys();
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
        if(up) { this.setVelocityY(-this.speed)}
        if(down) {this.setVelocityY(this.speed)}
        if(right) {this.setVelocityX(this.speed)}
        if(left) {this.setVelocityX(-this.speed)}

        // this.setAcceleration(0, 0);
        // if (up) {this.setAccelerationY(-200)}
        // if (down) {this.setAccelerationY(200)}
        // if (right) {this.setAccelerationX(200)}
        // if (left) {this.setAccelerationX(-200)}
        // if (!up && !down && !right && !left) {this.setVelocity(0,0)}

    }
}
