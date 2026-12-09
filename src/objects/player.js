export class Player extends Phaser.Physics.Arcade.Sprite{
    constructor(scene, x, y, texture, frame) {
        super(scene, x, y, texture, frame);
		scene.add.existing(this);
		scene.physics.add.existing(this);

		this.setCollideWorldBounds(true);
        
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

        if (up) {this.setVelocityY(-100)}
        if (down) {this.setVelocityY(100)}
        if (right) {this.setVelocityX(100)}
        if (left) {this.setVelocityX(-100)}
        if (!up && !down && !right && !left) {this.setVelocity(0,0)}

    }
}
