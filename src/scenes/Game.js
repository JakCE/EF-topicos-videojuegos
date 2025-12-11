import Phaser from "phaser";
import Floor from "../prefabs/Floor.js";
import Player from "../prefabs/Player.js";
import HUD from "../prefabs/HUD.js";
import Candy from "../prefabs/Candy.js";
import SmallMonster from "../prefabs/SmallMonster.js";

class GameScene extends Phaser.Scene {

    constructor() {
        super("GameScene");

        this.score = 0;
        this.lifes = 3;
    }

    create() {

        this.lifes = 3;
        this.score = 0;

        const lastScore = localStorage.getItem("lastScore");

        if (lastScore !== null) {
            this.lastScoreText = this.add.text(
                20,
                20,
                `Last Score: ${lastScore}`,
                {
                    fontSize: "38px",
                    color: "#ffffff",
                    fontFamily: "Arial",
                }
            )
            .setScrollFactor(0)
            .setDepth(1000);
        }

        this.scoreText = this.add.text(
            20,
            70,
            `Score: 0`,
            {
                fontSize: "38px",
                color: "#ffffff",
                fontFamily: "Arial",
            }
        )
        .setScrollFactor(0)
        .setDepth(1000);

        const { width, height } = this.scale;
        const bg = this.add.image(width / 2, height / 2, "background");
        bg.setDisplaySize(width, height);

        this.floor = new Floor(this, width / 2, height);
        this.player = new Player(this, width * 0.5, height * 0.70);

        this.input.on("pointerdown", (pointer) => {
            if (pointer.x < width / 2) {
                this.player.moveLeft();
            } else {
                this.player.moveRight();
            }
        });

        this.input.on("pointerup", () => {
            this.player.stop();
        });

        this.physics.add.collider(this.player, this.floor);

        this.candies = this.physics.add.group();
        this.smallMonsters = this.physics.add.group();

        this.time.addEvent({
            delay: 700,
            callback: () => this.spawnCandy(),
            loop: true
        });

        this.time.addEvent({
            delay: 3500,
            callback: () => this.spawnSmallMonster(),
            loop: true
        });

        this.hud = new HUD(this, this.lifes);

        this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);

        this.physics.add.overlap(this.player, this.smallMonsters, this.handleSmallMonsterCollision, null, this);
        this.physics.add.overlap(this.player, this.candies, this.handleCandyCollision, null, this);
    }

    handleSmallMonsterCollision(player, smallMonster) {
        smallMonster.destroy();

        if (this.lifes < 3) {
            this.lifes++;
            this.hud.addLife();
        }
    }

    handleCandyCollision(player, candy) {
        if (this.keyA.isDown) {
            this.addPoints(10);
            candy.destroy();
        } else {
            this.lifes--;
            this.hud.removeLife();
            candy.destroy();

            if (this.lifes <= 0) {
                this.handleGameOver();
            }
        }
    }

    handleGameOver() {
        localStorage.setItem("lastScore", this.score);
        this.physics.pause();
        this.scene.start("GameOverScene");
    }

    addPoints(amount) {
        this.score += amount;
        this.scoreText.setText(`Score: ${this.score}`);
    }

    spawnSmallMonster() {
        const { width } = this.scale;
        const x = Phaser.Math.Between(50, width - 50);

        const monster = new SmallMonster(this, x, -50);
        this.smallMonsters.add(monster);
    }

    spawnCandy() {
        const { width } = this.scale;
        const x = Phaser.Math.Between(50, width - 50);

        const candy = new Candy(this, x, -50);
        this.candies.add(candy);
    }
}

export default GameScene;