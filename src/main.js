import { Start } from './scenes/Start.js';
import { Credits } from './scenes/Credits.js';
import { Controls } from './scenes/Controls.js';
import { LevelSelector } from './scenes/Level_Selector.js';
import { Zoo } from './scenes/Zoo.js';
import { TestingLevel } from './scenes/TestingLevel.js';

const config = {
    type: Phaser.AUTO,
    title: 'Mission Impeguinable',
    description: '',
    parent: 'game-container',
    width: 1280,
    height: 720,
    backgroundColor: '#000000',
    pixelArt: false,
    scene: [
        Start, Credits, Controls, LevelSelector, Zoo, TestingLevel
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
            