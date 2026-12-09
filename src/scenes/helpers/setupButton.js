//Helper function, creating buttons for UI, reused from Oliwia's Project 2 "Pony Panic"

export function setupButton(scene, buttonImageTXT, buttonText, x, y, scale, normalTXT, pressedTXT, onClick, sound) {
        const button = scene.add.image(x,y, ...normalTXT).setScale(scale);
        const buttonY = button.y;
        let overlay;

        if (buttonImageTXT) {
            overlay = scene.add.image(button.x, button.y-1, buttonImageTXT);
            scene.textures.get(buttonImageTXT).setFilter(Phaser.Textures.FilterMode.NEAREST);
        } else if (buttonText) {
            
            overlay = scene.add.text(button.x, button.y, buttonText, { fontFamily: 'DIN Condensed', fontSize: '40px', fill: '#898e90', align: "center", stroke: "#070706d9", strokeThickness: 3 }).setOrigin(0.5).setScale(1.5);
            const gradient = overlay.context.createLinearGradient(
                0, 0, 0, overlay.height
            );

            gradient.addColorStop(0, '#F0FFFF');
            gradient.addColorStop(0.4, '#C8DCE5');
            gradient.addColorStop(0.5, '#8499B1');
            gradient.addColorStop(0.85, '#D4E4EC');
            gradient.addColorStop(1, '#A5B9CD');

            overlay.setFill(gradient);
            overlay.setStroke('#344356', 4);
            overlay.setShadow(2, 3, '#263341', 0, true, true);

            scene.textures.get(buttonImageTXT).setFilter(Phaser.Textures.FilterMode.NEAREST);
        }


        const overlayY = overlay.y;

        button.setInteractive({cursor: 'auto'});

        button.on('pointerout', () => {
            button.setTexture(...normalTXT);
            overlay.y = overlayY;
        });

        button.on('pointerover', () => {
            button.setTexture(...pressedTXT);
            overlay.y = overlayY + 1;
        });

        button.on('pointerdown', () => {
            scene.sound.play(sound);
            button.setTexture(...pressedTXT);
        });

        button.on('pointerup', () => {
            button.setTexture(...normalTXT);
            if(scene.scene.key == "Menu") {
                scene.scene.stop('Start');
            }
            if(onClick == "Start") {
                scene.scene.stop('Start');
                scene.scene.start('Start', {isDemo: false});
            }
            scene.scene.start(onClick);
        });

        return [button, overlay];
}