import {Player} from "../objects/player.js"
import { Kowalski } from "../objects/kowalski.js"
import { Rico } from "../objects/rico.js"


const TILE = 32;
const OBJECT_LAYER = "interactibles"; // must match the object layer name in Tiled

function getProp(obj, name, fallback = undefined) {
	const prop = obj.properties?.find(p => p.name === name);
	return prop ? prop.value : fallback;
}

export class TestingLevel extends Phaser.Scene {
	constructor() {
		super('TestingLevel');
	}

	preload() {
		this.load.tilemapTiledJSON('Test-LVL', 'assets/TileMaps/TileSets/test_tilemap.json');

		//These are all just for testing, will need more proper looking art assets
		this.load.image('testing_level', 'assets/TileMaps/TileSets/scifitiles-sheet.png');
		this.load.image('gate', 'assets/Graphics/chain.png');
		this.load.image('pressure_plate', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/native/props/stop_sign.png');
		this.load.image('pressure_plate_down', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/native/props/street_sign.png');
		this.load.audio('bomb_sfx', 'assets/Audio/click1.wav');
		this.load.image('bomb_particle', 'assets/Graphics/dirt_02.png');
		this.load.image('destructible', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/native/props/barrel.png');
	}

	create() {
		const map = this.make.tilemap({ key: 'Test-LVL' });
		const tileSets = [
			map.addTilesetImage('scifitiles-sheet', 'testing_level')
		];

		this.backgroundLayer = map.createLayer('Background', tileSets, 0, 0);
		this.backgroundLayer.setCullPadding(3, 3); //fix odd tile rendering
		//map.createLayer('PlatformDecorBehind', tileSets, 0, 0);
		//map.createLayer('PlatformDecor', tileSets, 0, 0);
		//map.createLayer('Slides', tileSets, 0, 0);
		//this.platforms = map.createLayer('Obstacle', tileSets, 0, 0);
		//this.platforms.setCollisionByExclusion([-1]);

		this.player = new Kowalski(this, 0, 0);
		this.playerRico = new Rico(this, 50, 50);
		//Imma say Rico = false | Kowalski = true;
		this.playingKowalski = true;
		this.swap =  this.input.keyboard.addKey("E");

		this.physics.add.collider(this.player, this.platforms);
		this.physics.add.collider(this.playerRico, this.platforms);
		this.player.setDepth(2);
		this.playerRico.setDepth(2);
		this.player.waterLayer = this.waterLayer;
		this.playerRico.waterLayer = this.waterLayer;
		this.player.groundLayer = this.platforms;
		this.playerRico.groundLayer = this.platforms;
		this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
		this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
		this.cameras.main.startFollow(this.player);
		this.cameras.main.setBackgroundColor('#ccccff');
		this.cameras.main.setRoundPixels(true);

		this.finish = this.add.group("finish_line");

		let objects = map.getObjectLayer("collectibles");
		if (objects) {
			for (var obj of objects.objects) {
				if (obj.properties) {
					if (obj.properties[0].name == "finish line") {
						let finish_line = this.physics.add.staticSprite(obj.x, obj.y, "finish_line");
						finish_line.setVisible(false);
						this.finish.add(finish_line);
					}

					//Add things here if we want to have collectibles like keys and such
				}
			}
		}

		this.gates = this.physics.add.staticGroup();
		this.plates = this.physics.add.staticGroup();
		this.destructibles = this.physics.add.staticGroup();

		this.loadGates(map);
		this.loadPressurePlates(map);
		this.loadDestructibles(map);

		this.physics.add.collider(this.player, this.gates);
		this.physics.add.collider(this.playerRico, this.gates);
		this.physics.add.overlap(this.player, this.plates, this.onPlateTouched, null, this);
		this.physics.add.overlap(this.playerRico, this.plates, this.onPlateTouched, null, this);
		this.physics.add.collider(this.player, this.destructibles, this.onDestructibleHit, null, this);
		this.physics.add.collider(this.playerRico, this.destructibles, this.onDestructibleHit, null, this);

		this.events.on("plate_pressed", this.onPlatePressed, this);

		console.log("object layers:", map.objects.map(l => l.name));
		console.log("gates/plates/destructibles:", this.gates.getLength(), this.plates.getLength(), this.destructibles.getLength());
	}

	switchPlayer() {
		if (this.playingKowalski) {
			this.playingKowalski = false;
			this.player.setVelocity(0);
			console.log('kowalski');
		} else {
			this.playingKowalski = true;
			this.playerRico.setVelocity(0);
			console.log('Rico');
		}
	}

	update(time, delta) {
		if(this.playingKowalski) {
			this.player.update();
		} else {
			this.playerRico.update();
		}
		if (Phaser.Input.Keyboard.JustDown(this.swap)) {
			this.switchPlayer();
		}

		this.physics.world.overlap(this.player, this.finish, (p, f) => {
			//play win sfx
			this.endGame();
		});
	}


	loadGates(map) {
		const layer = map.getObjectLayer(OBJECT_LAYER);
		if (!layer) return;

		for (const obj of layer.objects) {
			// Plates and destructibles live on the same layer, so skip them here
			if (getProp(obj, "pressure_plate", false) || getProp(obj, "destructible", false)) continue;

			const gate = this.gates.create(obj.x + TILE / 2, obj.y - TILE / 2, "gate");
			gate.index = getProp(obj, "index", 0);
			gate.activated = getProp(obj, "activated", true);
			gate.setDepth(20);
			gate.setDisplaySize(TILE, TILE);
			gate.refreshBody();

			if (!gate.activated) {
				this.deactivateGate(gate);
			}
		}
	}

	loadPressurePlates(map) {
		const layer = map.getObjectLayer(OBJECT_LAYER);
		if (!layer) return;

		for (const obj of layer.objects) {
			if (!getProp(obj, "pressure_plate", false)) continue;

			const plate = this.plates.create(obj.x + TILE / 2, obj.y - TILE / 2, "pressure_plate");
			plate.index = getProp(obj, "index", 0);
			plate.pressed = false;
			plate.setDepth(5);
			plate.setDisplaySize(TILE, TILE);
			plate.refreshBody();
		}
	}

	loadDestructibles(map) {
		const layer = map.getObjectLayer(OBJECT_LAYER);
		if (!layer) return;

		for (const obj of layer.objects) {
			if (!getProp(obj, "destructible", false)) continue;

			const block = this.destructibles.create(obj.x + TILE / 2, obj.y - TILE / 2, "destructible");
			block.setDepth(20);
			block.setDisplaySize(TILE, TILE);
			block.refreshBody();
		}
	}

	onPlateTouched(player, plate) {
		if (plate.pressed) return;

		plate.pressed = true;
		plate.setTexture("pressure_plate_down");
		this.events.emit("plate_pressed", plate.index);
	}

	onPlatePressed(index) {
		for (const gate of this.gates.getChildren()) {
			if (gate.index === index && gate.activated) {
				this.deactivateGate(gate);
			}
		}
	}

	deactivateGate(gate) {
		gate.activated = false;
		gate.disableBody(true, true);
	}

	onDestructibleHit(player, block) {
		if (!player.hasBomb) return;

		this.blowUp(block);
	}

	blowUp(block) {
		if (this.cache.audio.exists("bomb_sfx")) {
			this.sound.play("bomb_sfx");
		}

		const emitter = this.add.particles(block.x, block.y, "bomb_particle", {
			speed: { min: 80, max: 220 },
			scale: { start: 0.6, end: 0 },
			lifespan: 500,
			emitting: false
		});
		emitter.setDepth(30);
		emitter.explode(20);
		this.time.delayedCall(600, () => emitter.destroy());

		block.destroy();
	}

	endGame() {}
}