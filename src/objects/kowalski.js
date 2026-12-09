import { Player } from "./player.js";

export class Kowalski extends Player {
    constructor(scene, x, y) {
        super(scene, x, y, 'Kowalski', 4)
    }

    specialAbility() {
        //here code for kowalski's interactions
    }
}