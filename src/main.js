import { Start } from './scenes/Start.js';
import { Credits } from './scenes/Credits.js';
import { End } from './scenes/End.js';
import { Controls } from './scenes/Controls.js';
//import { LevelSelector } from './scenes/Level_Selector.js';
import { Zoo } from './scenes/Zoo.js';
import { Beach } from './scenes/Beach.js';
import { Lab } from './scenes/Lab.js';
import { TestingLevel } from './scenes/TestingLevel.js';

const config = {
    type: Phaser.AUTO,
    title: 'Mission Impeguinable',
    description: '',
    parent: 'game-container',
    width: 1280,
    height: 720,
    backgroundColor: '#000000',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    scene: [
        Start, Credits, Controls, LevelSelector, Zoo, TestingLevel, Lab, Beach, End,
    ],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: { debug: false }
    }
}

new Phaser.Game(config);
            