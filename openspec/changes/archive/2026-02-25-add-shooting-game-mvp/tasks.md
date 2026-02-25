# Implementation Tasks

## 1. Project Setup
- [x] 1.1 Create index.html with canvas
- [x] 1.2 Create main game script
- [x] 1.3 Set up mobile-like screen size (390x844)

## 2. Core Game Loop
- [x] 2.1 Implement requestAnimationFrame loop
- [x] 2.2 Implement delta time calculation
- [x] 2.3 Implement game state machine (menu, playing, paused, gameover, victory)

## 3. Player
- [x] 3.1 Create player entity (triangle shape)
- [x] 3.2 Implement left/right movement (arrow keys + A/D)
- [x] 3.3 Implement screen bounds clamping

## 4. Shooting
- [x] 4.1 Implement auto-shooting system
- [x] 4.2 Create bullet entity
- [x] 4.3 Implement bullet movement and cleanup
- [x] 4.4 Support multiple bullets (horizontal spread)

## 5. Enemies
- [x] 5.1 Create basic enemy entity
- [x] 5.2 Implement downward movement
- [x] 5.3 Create elite enemy (triggers upgrade)
- [x] 5.4 Create Boss entity (high HP, larger size)
- [x] 5.5 Implement wave spawning system

## 6. Collision & Game Logic
- [x] 6.1 Implement bullet-enemy collision
- [x] 6.2 Implement enemy reaching bottom (game over)
- [x] 6.3 Implement score system
- [x] 6.4 Implement Boss defeat (victory)

## 7. Upgrade System
- [x] 7.1 Create upgrade popup UI
- [x] 7.2 Implement 3 upgrade options (bullet count, fire rate, damage)
- [x] 7.3 Trigger popup on elite kill
- [x] 7.4 Upgrade caps and auto-skip when maxed

## 8. UI & Polish
- [x] 8.1 Create start screen
- [x] 8.2 Create game over screen
- [x] 8.3 Create victory screen
- [x] 8.4 Display score and stats during gameplay
- [x] 8.5 Cookie-based high score saving
