import {Player} from "../objects/player.js"
import { completeLevel } from "./helpers/save.js";
import { Kowalski } from "../objects/kowalski.js"
import { Rico } from "../objects/rico.js"


const TILE = 16;
const OBJECT_LAYER = "Interactables";

function getProp(obj, name, fallback = undefined) {
	const prop = obj.properties?.find(p => p.name === name);
	return prop ? prop.value : fallback;
}

export class Zoo extends Phaser.Scene {
	constructor() {
		super('Zoo');
	}

	preload() {
		this.load.tilemapTiledJSON('zoo', 'assets/TileMaps/zootile.json');
		this.load.spritesheet('floor', 'assets/TileMaps/TileSets/pixel_art_top_down_tileset/tileset/tileset.png', {
			frameWidth: 32,
			frameHeight: 32
		});
        this.load.spritesheet('trees', 'assets/TileMaps/TileSets/treepacknewest.png', {
			frameWidth: 32,
			frameHeight: 32
		});
        this.load.spritesheet('walls', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/tileset.png', {
			frameWidth: 16,
			frameHeight: 16
		});
        this.load.spritesheet('items', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/spritesheet.png', {
			frameWidth: 16,
			frameHeight: 16
		});

		//These are all just for testing, will need more proper looking art assets
		this.load.image('finish_line', 'assets/Graphics/window.png')
		this.load.image('gate', 'assets/Graphics/chain.png');
		this.load.image('pressure_plate', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/native/props/stop_sign.png');
		this.load.image('pressure_plate_down', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/native/props/street_sign.png');
		this.load.audio('bomb_sfx', 'assets/Audio/click1.wav');
		this.load.image('bomb_particle', 'assets/Graphics/dirt_02.png');
		this.load.image('destructible', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/native/props/barrel.png');
		this.load.spritesheet('npc', 'assets/Graphics/Winter Birds.png', {
			frameWidth: 16,
			frameHeight: 16
		});

        this.load.spritesheet("Rico", 'assets/Graphics/Penguins/sprPenguinP.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet("Kowalski", 'assets/Graphics/Penguins/Rowalski.png', {
            frameWidth: 24,
            frameHeight: 32
        });
	}

	create() {
		const map = this.make.tilemap({ key: 'zoo' });


		const tilesets = [
			map.addTilesetImage('tileset2', 'floor'),
            map.addTilesetImage('treepacknewest', 'trees'),
            map.addTilesetImage('tileset', 'walls'),
            map.addTilesetImage('spritesheet', 'items'),
            map.addTilesetImage('treepacknewest2', 'trees')
		];


		this.backgroundLayer = map.createLayer('Background', tilesets, 0, 0);
		this.backgroundLayer.setCullPadding(3, 3); //fix odd tile rendering
        this.enclosers = map.createLayer("Enclosures", tilesets, 0, 0);
        map.createLayer("Paths", tilesets, 0, 0);
        map.createLayer("Water", tilesets, 0, 0);
        this.walls = map.createLayer("Walls", tilesets, 0, 0);
        map.createLayer("Trees", tilesets, 0, -16);
        map.createLayer("Items", tilesets, 0, 0);
		this.walls.setCollisionByExclusion([-1]);
        this.enclosers.setCollisionByExclusion([-1]);
        map.layers.forEach(layer => {
            layer.tilemapLayer.setCullPadding(3, 3);
        });

        map.setBaseTileSize(16, 16);
        

		this.player = new Kowalski(this, 450, 385);
        this.player.setScale(0.5);
		this.player.speed = 150;
		this.player.refreshBody();
		this.player.setMaxVelocity(200,200);
		this.playerRico = new Rico(this, 465, 380);
        this.playerRico.setScale(0.5);
		this.playerRico.speed = 150;
		this.playerRico.refreshBody();
		//Imma say Rico = true | Kowalski = false;
		this.playingKowalski = true;
		this.swap =  this.input.keyboard.addKey("E");

		this.physics.add.collider(this.player, this.walls);
		this.physics.add.collider(this.playerRico, this.walls);
        this.physics.add.collider(this.player, this.enclosers);
		this.physics.add.collider(this.playerRico, this.enclosers);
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
		this.cameras.main.setRoundPixels(false);
        this.cameras.main.setZoom(3);

		this.finish = this.add.group("finish_line");
		this.requirementK = false;
		this.requirementR = false;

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
		this.goals = this.physics.add.staticGroup();
		this.plates = this.physics.add.staticGroup();
		this.destructibles = this.physics.add.staticGroup();
		this.npcs = this.physics.add.staticGroup();

		this.loadGates(map);
		this.loadGoal(map);
		this.loadPressurePlates(map);
		this.loadDestructibles(map);
		this.loadNpc(map);

		this.physics.add.collider(this.player, this.gates);
		this.physics.add.collider(this.playerRico, this.gates);
		this.physics.add.overlap(this.player, this.plates, this.onPlateTouched, null, this);
		//this.physics.add.overlap(this.playerRico, this.plates, this.onPlateTouched, null, this);
		this.physics.add.collider(this.player, this.destructibles, this.onDestructibleHit, null, this);
		this.physics.add.collider(this.player, this.npcs, this.onNPCCollide, null, this);
		this.physics.add.collider(this.playerRico, this.destructibles, this.onDestructibleHit, null, this);

		this.events.on("plate_pressed", this.onPlatePressed, this);

		const cam = this.cameras.main;
		this.dialogue_label = this.add.text(0, 0, 'no dialogue', {
			fontSize: '20px',
			fill: '#FFF',
			backgroundColor: '#000000aa',
			padding: { x: 8, y: 6	 },
			wordWrap: { width: (cam.width - 40) * cam.zoom }
		});
        this.dialogue_label.setScrollFactor(0);
		this.dialogue_label.setScale(1 / cam.zoom);
        this.dialogue_label.setDepth(100);
		this.dialogue_label.setVisible(false);
	}

	switchPlayer() {
		if (this.playingKowalski) {
			this.cameras.main.startFollow(this.playerRico);
			this.playingKowalski = false;
			this.player.setVelocity(0);
			console.log('kowalski');
		} else {
			this.cameras.main.startFollow(this.player);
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

		this.physics.world.overlap(this.player, this.goals, (p, f) => {
			//play win sfx
			this.requirementK = true;
			if(this.requirementK && this.requirementR){
				this.endGame();
			}
		});
		this.physics.world.overlap(this.playerRico, this.goals, (p, f) => {
			//play win sfx
			this.requirementR = true;
			if(this.requirementK && this.requirementR){
				this.endGame();
			}
		});
	}


	loadGates(map) {
		const layer = map.getObjectLayer(OBJECT_LAYER);
		if (!layer) return;

		for (const obj of layer.objects) {
			if (!getProp(obj, "activated", false)) continue;

			const gate = this.gates.create(obj.x + TILE / 2, obj.y + TILE / 2, "gate");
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

	loadGoal(map) {
		const layer = map.getObjectLayer(OBJECT_LAYER);
		if (!layer) return;

		for (const obj of layer.objects) {
			if (!getProp(obj, "goal", false)) continue;

			const goal = this.goals.create(obj.x + TILE / 2, obj.y - TILE / 2, "finish_line");
			goal.setDepth(20);
			goal.setDisplaySize(TILE, TILE);
			goal.refreshBody();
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
            plate.setAngle(obj.rotation || 0);
			plate.setDisplaySize(TILE, TILE);
			plate.refreshBody();
		}
	}

	loadDestructibles(map) {
		const layer = map.getObjectLayer(OBJECT_LAYER);
		if (!layer) return;

		for (const obj of layer.objects) {
			if (!getProp(obj, "destructable", false)) continue;

			const block = this.destructibles.create(obj.x + TILE / 2, obj.y - TILE / 2, "destructible");
			block.setDepth(20);
			block.setDisplaySize(TILE, TILE);
			block.refreshBody();
		}
	}

	loadNpc(map) {
		const layer = map.getObjectLayer(OBJECT_LAYER);
		if (!layer) return;

		for (const obj of layer.objects) {
			const dialogue = getProp(obj, "dialogue", null);
        	if (!dialogue) continue;

			const npc = this.npcs.create(obj.x + TILE / 2, obj.y - TILE / 2, 'npc', 0);
			npc.setDepth(20);
			npc.setDisplaySize(TILE, TILE);
			npc.refreshBody();
			npc.setScale(0.5);
			npc.dialogue = dialogue;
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
		console.log(player.hasBomb);
		if (this.playingKowalski) return;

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

	onNPCCollide(player, npc) {
		if (this.dialogue_label.visible && this.dialogue_label.text === npc.dialogue){return;};
		this.dialogue_label.setText(npc.dialogue);
		this.placeDialogue();
		this.dialogue_label.setVisible(true);
		this.time.delayedCall(3000, () => { this.dialogue_label.setVisible(false); });
	}

	placeDialogue() {
		const cam = this.cameras.main;
		const label = this.dialogue_label;
		const left = cam.width * (1 - 1 / cam.zoom) / 2;
		const bottom = cam.height * (1 + 1 / cam.zoom) / 2;
		label.setPosition(left + 20 / cam.zoom, bottom - label.displayHeight - 20 / cam.zoom);
	}

	endGame() {
		// Change this so that it completes the level, then goes to the next level in the order
		//completeLevel("Lab", "Credits");
		this.scene.start("longBeach");
	}
}