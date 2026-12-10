import { completeLevel } from "./helpers/save.js";
import { Kowalski } from "../objects/kowalski.js"
import { Rico } from "../objects/rico.js"


const TILE = 16;
const OBJECT_LAYER = "interactibles";

function getProp(obj, name, fallback = undefined) {
	const prop = obj.properties?.find(p => p.name === name);
	return prop ? prop.value : fallback;
}

export class Beach extends Phaser.Scene {
	constructor() {
		super('Beach');
	}

	preload() {
		this.load.tilemapTiledJSON('Beach-LVL', 'assets/TileMaps/TileSets/oceanside_tilemap.json');
		this.load.image('land_trans_tileset', 'assets/Graphics/High Tides - Basic Pack/High Tides - Basic Pack/Tilesets/Land_Transitions.png');
		this.load.image('land_sea_tileset', 'assets/Graphics/High Tides - Basic Pack/High Tides - Basic Pack/Tilesets/Land_to_Sea_Transitions.png');
		this.load.image('mixed_sea_tileset', 'assets/Graphics/High Tides - Basic Pack/High Tides - Basic Pack/Tilesets/Mixed_Land_to_Sea_Transitions.png');
		this.load.image('punyworld-overworld-tileset', 'assets/TileMaps/TileSets/punyworld-overworld-tileset.png');

		//These are all just for testing, will need more proper looking art assets
		this.load.image('finish_line', 'assets/Graphics/window.png')
		this.load.image('gate', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/x4/props/fence_iron.png');
		this.load.image('pressure_plate', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/native/props/stop_sign.png');
		this.load.image('pressure_plate_down', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/native/props/street_sign.png');
		this.load.audio('bomb_sfx', 'assets/Audio/click1.wav');
		this.load.image('bomb_particle', 'assets/Graphics/dirt_02.png');
		this.load.image('destructible', 'assets/TileMaps/TileSets/Pixel_Top-down_Town_Tileset_v1.0/PNG/native/props/barrel.png');
		this.load.spritesheet('npc', 'assets/Graphics/Penguins/sprPenguinP.png', {
			frameWidth: 32,
			frameHeight: 32
		});
	}

	create() {
		const map = this.make.tilemap({ key: 'Beach-LVL' });
		const tileSets = [
			map.addTilesetImage('Land_Transitions_tileset', 'land_trans_tileset'),
			map.addTilesetImage('Land_to_Sea_Transitions_tileset', 'land_sea_tileset'),
			map.addTilesetImage('Mixed_Land_to_Sea_Transitions_tileset', 'mixed_sea_tileset'),
			map.addTilesetImage('punyworld-overworld-tileset', 'punyworld-overworld-tileset')
		];

		this.backgroundLayer = map.createLayer('Background', tileSets, 0, 0);
		this.backgroundLayer.setCullPadding(3, 3); //fix odd tile rendering
		this.platforms = map.createLayer('Obstacle', tileSets, 0, 0);
		this.platforms.setCollisionByExclusion([-1]);

		this.player = new Kowalski(this, 50, 1200);
		this.player.setScale(0.5);
		this.player.refreshBody();
		this.player.speed = 150;
		this.player.setMaxVelocity(200,200);
		this.playerRico = new Rico(this, 50, 50);
		this.playerRico.setScale(0.5);
		this.playerRico.refreshBody();
		this.playerRico.speed = 150;
		this.playerRico.setMaxVelocity(200,200);
		//Imma say Rico = true | Kowalski = false;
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
		this.cameras.main.setZoom(2.5);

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
			this.endGame();
		});
	}


	loadGates(map) {
		const layer = map.getObjectLayer(OBJECT_LAYER);
		if (!layer) return;

		for (const obj of layer.objects) {
			if (!getProp(obj, "activated", false)) continue;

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

	loadNpc(map) {
		const layer = map.getObjectLayer(OBJECT_LAYER);
		if (!layer) return;

		for (const obj of layer.objects) {
			const dialogue = getProp(obj, "dialogue", null);
        	if (!dialogue) continue;

			const npc = this.npcs.create(obj.x + TILE / 2, obj.y - TILE / 2, 'npc', 0);
			npc.setDepth(20);
			npc.setDisplaySize(TILE, TILE);
			npc.setScale(1);
			npc.refreshBody();
			npc.dialogue = dialogue;
			npc.setFlipX(true)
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
			scale: { start: 0.25, end: 0 },
			lifespan: 500,
			emitting: false
		});
		emitter.setDepth(30);
		emitter.explode(20);
		this.time.delayedCall(600, () => emitter.destroy());

		block.destroy();
	}

	onNPCCollide(player, npc) {
		console.log("npc hit:", npc.dialogue);
		if (this.dialogue_label.visible && this.dialogue_label.text === npc.dialogue){return;};
		this.dialogue_label.setText(npc.dialogue);
		this.placeDialogue();	
		this.dialogue_label.setVisible(true);
		this.time.delayedCall(2000, () => { this.dialogue_label.setVisible(false); });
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
		completeLevel("Beach", "Lab");
		this.scene.start("Lab");
	}
}