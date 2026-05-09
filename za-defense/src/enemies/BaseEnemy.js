// Za Defense — BaseEnemy
// All enemy types extend this class. Enemies follow PATH_WAYPOINTS.

import { PATH_WAYPOINTS, COLORS } from '../utils/constants.js';

export class BaseEnemy extends Phaser.GameObjects.Container {
  constructor(scene, config = {}) {
    // Start off-screen at first waypoint
    super(scene, PATH_WAYPOINTS[0].x, PATH_WAYPOINTS[0].y);

    this.scene = scene;

    // Stats — subclasses override these
    this.maxHealth   = config.health   ?? 100;
    this.health      = this.maxHealth;
    this.speed       = config.speed    ?? 80;   // pixels per second
    this.reward      = config.reward   ?? 10;   // terps on kill
    this.color       = config.color    ?? COLORS.BASIC;
    this.radius      = config.radius   ?? 16;

    // Path tracking
    this.waypointIndex = 1;
    this.reached       = false;   // true when enemy hits the end of path

    // Status effects
    this.slowFactor     = 1.0;   // multiplier on speed (< 1 = slowed)
    this.slowTimer      = 0;
    this.poisoned       = false;
    this.poisonDps      = 0;
    this.poisonTimer    = 0;

    // Visuals
    this.body = scene.add.circle(0, 0, this.radius, this.color);
    this.add(this.body);

    // Health bar background
    this.hpBarBg = scene.add.rectangle(0, -this.radius - 8, this.radius * 2, 5, 0x333333);
    this.add(this.hpBarBg);

    // Health bar fill
    this.hpBar = scene.add.rectangle(
      -this.radius, -this.radius - 8,
      this.radius * 2, 5,
      0x4caf50
    );
    this.hpBar.setOrigin(0, 0.5);
    this.add(this.hpBar);

    scene.add.existing(this);
  }

  // Apply a slow effect
  applySlow(factor, duration) {
    // Take the strongest slow
    if (factor < this.slowFactor) {
      this.slowFactor = factor;
      this.slowTimer  = Math.max(this.slowTimer, duration);
    }
  }

  // Apply poison
  applyPoison(dps, duration) {
    this.poisoned   = true;
    this.poisonDps  = Math.max(this.poisonDps, dps);
    this.poisonTimer = Math.max(this.poisonTimer, duration);
  }

  takeDamage(amount) {
    this.health -= amount;
    this.updateHpBar();
    if (this.health <= 0) {
      this.die();
    }
  }

  updateHpBar() {
    const pct = Math.max(0, this.health / this.maxHealth);
    this.hpBar.width = this.radius * 2 * pct;
    // Color shifts green → red
    const r = Math.floor(255 * (1 - pct));
    const g = Math.floor(255 * pct);
    this.hpBar.setFillStyle(Phaser.Display.Color.GetColor(r, g, 30));
  }

  die() {
    // Award terps
    this.scene.awardTerps(this.reward);
    this.scene.events.emit('enemyDied', this);
    this.destroy();
  }

  reachEnd() {
    if (this.reached) return;
    this.reached = true;
    this.scene.loseHit();
    this.scene.events.emit('enemyReachedEnd', this);
    this.destroy();
  }

  update(time, delta) {
    const dt = delta / 1000; // seconds

    // Update slow timer
    if (this.slowTimer > 0) {
      this.slowTimer -= delta;
      if (this.slowTimer <= 0) {
        this.slowTimer  = 0;
        this.slowFactor = 1.0;
      }
    }

    // Update poison timer
    if (this.poisoned && this.poisonTimer > 0) {
      this.poisonTimer -= delta;
      this.takeDamage(this.poisonDps * dt);
      if (this.poisonTimer <= 0) {
        this.poisoned    = false;
        this.poisonDps   = 0;
      }
    }

    if (this.reached || !this.active) return;

    // Move toward current waypoint
    const target = PATH_WAYPOINTS[this.waypointIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const effectiveSpeed = this.speed * this.slowFactor;
    const step = effectiveSpeed * dt;

    if (dist <= step) {
      // Reached this waypoint — snap and move to next
      this.x = target.x;
      this.y = target.y;
      this.waypointIndex++;
      if (this.waypointIndex >= PATH_WAYPOINTS.length) {
        this.reachEnd();
        return;
      }
    } else {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
    }

    // Visual slow tint
    if (this.slowFactor < 1.0) {
      this.body.setFillStyle(Phaser.Display.Color.GetColor(150, 200, 255));
    } else {
      this.body.setFillStyle(this.color);
    }

    // Poison tint
    if (this.poisoned) {
      this.body.setFillStyle(Phaser.Display.Color.GetColor(100, 200, 100));
    }
  }
}
