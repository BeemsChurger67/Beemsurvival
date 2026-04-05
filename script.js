for (let i = 9; i<9*7; i++) {
    const invSlot = document.createElement("div");
    invSlot.classList.add("inventorySlot");
    invSlot.id = "inventorySlot" + i;
    document.getElementById("inventory").appendChild(invSlot);

    const imageSlot = document.createElement("div");
    imageSlot.classList.add("inventoryImageSlot");
    imageSlot.id = "inventoryImage" + i; 
    invSlot.appendChild(imageSlot);
}
let mouse = {x: 0, y: 0};
window.addEventListener("mousemove", (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
    document.getElementById("itemInfo").style.left = mouse.x / window.innerWidth*100 + "vw";
    document.getElementById("itemInfo").style.top = mouse.y / window.innerHeight*100 + "vh";
});
let mouseRad = 0;
window.addEventListener("mousedown", (e) => {
    if (!swinging.active && inventory[hotbarSelected] != undefined) {
        swinging.active = true;
        swinging.timer = 0;
        swinging.time = inventory[hotbarSelected].speed;
        swinging.hotbarSelected = hotbarSelected;
        mouseRad = lookAtRad(window.innerWidth/2, window.innerHeight/2, mouse.x, mouse.y);
        document.getElementById("itemSwing").style.backgroundImage = "url(assets/items/" + inventory[hotbarSelected].name + ".png)";
    }
    console.log(e.target.id);
});
let keys = {};
let stKeys = {}
window.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;
    stKeys[e.key.toLowerCase()] = true;
    if (!isNaN(parseFloat(e.key)) && parseFloat(e.key) != 0) {
        hotbarSelected = parseFloat(e.key)-1;
        updateHotbar();
    }
});
window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});
document.getElementById("gameOverRespawn").addEventListener("click", () => {
    dead = false;
    playerStats.x = 0;
    playerStats.y = 0;
    document.getElementById("dead").style.display = "none";
    playerStats.health = Math.round(playerStats.maxHealth / 2);
    document.getElementById("player").style.display = "block";
});
document.getElementById("hotbar" || "inventory").addEventListener("mousemove", (e) => {
    if (e.target.dataset.id < inventory.length)
        document.getElementById("itemInfo").style.display = "block";
    else 
        document.getElementById("itemInfo").style.display = "none";
});
document.getElementById("hotbar" || "inventory").addEventListener("mouseleave", (e) => {
    document.getElementById("itemInfo").style.display = "none";
});
let entityList = [];
let inventory = [];
let entitySpecialID = 0;
let swinging = {
    active: false,
    timer: 0,
    time: 5,
    hotbarSelected: 0,
};
function appendEntity(name, posX, posY, width, height, type, image, extraData, entityData) {
    const newEntity = document.createElement("div");
    if (type == "item") {
        image = everyItem.find(({name}) => name === image).image;
        extraData = {...everyItem.find(({name}) => name === extraData)};
    }
    if (type == "entity") {
        image = everyEntity.find(({name}) => name === image).image;
        entityData = {...everyEntity.find(({name}) => name === entityData)};
    }
    if (type == "entity" && !entityData.name.includes("playerProj_")) {
        const healthBar = document.createElement("div");
        healthBar.classList.add("entityHealthBar");
        newEntity.appendChild(healthBar);

        const health = document.createElement("div");
        health.classList.add("entityHealth");
        health.textContent = "0/10";
        healthBar.appendChild(health);
    }
    if (entityData != null) {
        if (entityData.name.includes("playerProj_")) {
            entityData.directionDeg = lookAtRad(
                50,
                50,
                mouse.x / window.innerWidth * 100,
                mouse.y / window.innerHeight * 100
            );
        }
    }
    newEntity.id = "entity"+entitySpecialID;
    newEntity.classList.add("entityClass");
    newEntity.style.width = width + "vh";
    newEntity.style.height = height + "vh";
    newEntity.style.backgroundImage = "url(" + image + ")";
    entitySpecialID++;
    entityList.push({
        element: newEntity,
        name: name,
        type: type,
        x: posX,
        y: posY,
        w: width,
        h: height,
        rotation: 0,
        itemData: type == "item" ? extraData : null,
        entityData: type == "entity" ? entityData : null,
    });
    document.getElementById("entityList").appendChild(entityList[entityList.length-1].element);
};
function removeEntity(id, iter, deathAnim) {
    document.getElementById("entityList").removeChild(id.element);
    entityList.splice(iter, 1);
}
function updateHotbar() {
    for (let i = 0; i<9; i++) {
        document.getElementById("inventoryImage" + i).style.border = "";
        document.getElementById("inventoryImage" + i).style.transform = "";
    }
    document.getElementById("inventoryImage" + hotbarSelected).style.border = "solid black 1vh";
    document.getElementById("inventoryImage" + hotbarSelected).style.transform = "translate(-1vh, -1vh)";
}
function updateInventory() {
    for (let i = 0; i<inventory.length; i++) {
        document.getElementById("inventoryImage" + i).style.backgroundImage = "url(assets/items/" + inventory[i].name + ".png)";
    }
}
function addToInventory(id) {
    if (id.itemData == null) return;
    inventory.push(id.itemData);
    updateInventory();
}
appendEntity("chunkyCat",30,50,7,7,"entity","chunkyCat", null, "chunkyCat");
appendEntity("test",50,75,7,7,"placeable","assets/entityImages/test.png", null, null);
appendEntity("testSword",80,50,7,7,"item","testSword", "testSword", null);
appendEntity("testBow",80,60,7,7,"item","testBow", "testBow", null);
function lookAtRad(x1, y1, x2, y2) {
    const ax = x2 - x1;
    const ay = y2 - y1;
    const angle = Math.atan2(ay, ax);
    return angle;
}
function collide(elem1, elem2) {
    const rect1 = elem1.getBoundingClientRect();
    const rect2 = elem2.getBoundingClientRect();
    return rect1.x < rect2.x + rect2.width && rect1.x + rect1.width > rect2.x && rect1.y < rect2.y + rect2.height && rect1.y + rect1.height > rect2.y;
}
function damagePlayer(dmg) {
    playerStats.health -= dmg;
    playerDamageCooldown[0] = 0;
    playerDamageDisplayCooldown[0] = 0;
}
let playerStats = {
    x: 0,
    y: 0,
    speed: 30,
    element: document.getElementById("player"),
    hitbox: document.getElementById("playerHitbox"),
    health: 20,
    maxHealth: 20,
    regen: 1,
};
let playerDamageCooldown = [0,0.75];
let playerDamageDisplayCooldown = [0,0.15];
let lastMovement = {x: 0, y: 0};
let lastTime = 0;
let hotbarSelected = 0;
let inventoryToggle = false;
let dead = false;
let materialInventory = {
    wood: 0,
    stone: 0,
    what: 0,
};
let entityProjDmg = 0;
updateHotbar();
let fpsTimeUpdate = 0;
let FPS = 0;
function update(time) {
    const dt = (time - lastTime) / 1000;
    fpsTimeUpdate += dt;
    FPS++;
    if (fpsTimeUpdate >= 1) {
        fpsTimeUpdate = 0;
        document.getElementById("fpsDisplay").textContent = FPS;
        FPS = 0;
    }
    lastMovement.x = playerStats.x;
    lastMovement.y = playerStats.y;
    lastTime = time;
    if (!dead) {
        if (keys["w"]) {
            playerStats.y += dt * playerStats.speed;
        };
        if (keys["s"]) {
            playerStats.y -= dt * playerStats.speed;
        };
        if (keys["a"]) {
            playerStats.x += dt * playerStats.speed;
        };
        if (keys["d"]) {
            playerStats.x -= dt * playerStats.speed;
        };
        if (stKeys["e"]) {
            inventoryToggle = !inventoryToggle
        }
        if (inventoryToggle) {
            document.getElementById("inventory").style.display = "grid";
        } else {
            document.getElementById("inventory").style.display = "none";
        }
        document.getElementById("health").style.width = playerStats.health.toFixed(1) / playerStats.maxHealth.toFixed(1) * 100 + "%";
        document.getElementById("healthText").textContent = playerStats.health.toFixed(1) + "/" + playerStats.maxHealth.toFixed(1);
        const itemSwing = document.getElementById("itemSwing");
        if (swinging.active) {
            itemSwing.style.display = "block";
            if (inventory[swinging.hotbarSelected].type != "bow") {
                swinging.timer += dt;
                const swingingRad = (mouseRad * 180 / Math.PI) + swinging.timer / swinging.time * 90;
                itemSwing.style.rotate = swingingRad + "deg";
                itemSwing.style.transform = "translate(50%,-150%)";
            } else {
                const swingingRad = mouseRad;
                itemSwing.style.rotate = swingingRad + "rad";
                itemSwing.style.transform = "translate(50%,-50%)";
                if (swinging.timer === 0) {
                    appendEntity("playerProj_testArrow",-playerStats.x + window.innerWidth / 2 / window.innerHeight * 100, -playerStats.y + window.innerHeight / 2 / window.innerHeight * 100,5,2.5,"entity","playerProj_testArrow",null,"playerProj_testArrow");
                }
                swinging.timer += dt;
            }
            if (swinging.timer >= swinging.time) {
                swinging.active = false;
            }
        } else {
            itemSwing.style.display = "none";
            swinging.active = false;
        }
    }
    document.getElementById("ingameBackground").style.backgroundPositionX = playerStats.x + "vh";
    document.getElementById("ingameBackground").style.backgroundPositionY = playerStats.y + "vh";
    for (let i = 0; i<entityList.length; i++) {
        entityList[i].element.style.transform = "translate(calc("+(entityList[i].x+playerStats.x)+"vh - 50%),calc("+(entityList[i].y+playerStats.y)+"vh - 50%)) rotate("+entityList[i].rotation+"deg)";
        entityList[i].element.style.width = entityList[i].w + "vh";
        entityList[i].element.style.height = entityList[i].h + "vh";
        const playerRect = playerStats.hitbox.getBoundingClientRect();
        const entityRect = entityList[i].element.getBoundingClientRect();
        if (entityList[i].type == "placeable") {
            if (collide(playerStats.hitbox, entityList[i].element)) {
                playerStats.x = lastMovement.x;
                playerStats.y = lastMovement.y;
            }
        } else if (entityList[i].type == "item") {
            if (collide(playerStats.hitbox, entityList[i].element)) {
                addToInventory(entityList[i]);
                removeEntity(entityList[i], i);
            }
        } else if (entityList[i].type == "entity") {
            if (!entityList[i].name.includes("playerProj_")) {
                entityList[i].element.querySelector(".entityHealth").style.width = entityList[i].entityData.health / entityList[i].entityData.startHealth * 100 + "%";
                entityList[i].element.querySelector(".entityHealth").textContent = entityList[i].entityData.health + "/" + entityList[i].entityData.startHealth;
                if (entityList[i].entityData.ai === 0) {
                    const radians = lookAtRad(
                        entityRect.left,
                        entityRect.top,
                        playerRect.left,
                        playerRect.top
                    );
                    entityList[i].x += Math.cos(radians) * entityList[i].entityData.speed * dt;
                    entityList[i].y += Math.sin(radians) * entityList[i].entityData.speed * dt;
                    if (collide(playerStats.hitbox, entityList[i].element) && playerDamageCooldown[0] > playerDamageCooldown[1]) {
                        damagePlayer(entityList[i].entityData.damage);
                    }
                    if (!swinging.active) {
                        entityList[i].entityData.swung = false;
                    }
                    for (let a = 0; a<entityList.length; a++) {
                        if (entityList[a].name.includes("playerProj_")) {
                            if (collide(entityList[a].element, entityList[i].element)) {
                                entityList[i].entityData.health -= entityList[a].entityData.damage;
                                removeEntity(entityList[a], a);
                            }
                        }
                    }
                    const swingingElement = document.getElementById("itemSwing");
                    if (collide(swingingElement, entityList[i].element) && swinging.active && !entityList[i].entityData.swung) {
                        entityList[i].entityData.damageDisplayCooldown[0] = 0;
                        entityList[i].entityData.health -= inventory[hotbarSelected].damage;
                        entityList[i].entityData.swung = true;
                    }
                    entityList[i].entityData.damageDisplayCooldown[0] += dt;
                    if (entityList[i].entityData.damageDisplayCooldown[0] <= entityList[i].entityData.damageDisplayCooldown[1]) {
                        entityList[i].element.style.filter = "url(#damageFilter)";
                    } else {
                        entityList[i].element.style.filter = "";
                    }
                    if (entityList[i].entityData.health <= 0) {
                        if (entityList[i].name == "chunkyCat" && Math.random() >= 0.9) {
                            appendEntity("catSword",entityList[i].x,entityList[i].y,7,7,"item","catSword","catSword", null);
                        }
                        removeEntity(entityList[i], i);
                    }
                }
            } else {
                entityList[i].x += dt * entityList[i].entityData.speed * Math.cos(entityList[i].entityData.directionDeg);
                entityList[i].y += dt * entityList[i].entityData.speed * Math.sin(entityList[i].entityData.directionDeg);
                entityList[i].rotation = entityList[i].entityData.directionDeg * 180 / Math.PI;
            }
        }
    }
    if (playerStats.health < playerStats.maxHealth) {
        playerStats.health += dt * playerStats.regen;
    } else {
        playerStats.health = playerStats.maxHealth;
    }
    if (playerDamageDisplayCooldown[0] <= playerDamageDisplayCooldown[1]) {
        playerStats.element.style.filter = "url(#damageFilter)";
    } else {
        playerStats.element.style.filter = "";
    }
    playerDamageDisplayCooldown[0] += dt;   
    playerDamageCooldown[0] += dt;
    playerStats.element.style.transform = "translate(-50%,-50%) rotate(" + lookAtRad(window.innerWidth/2, window.innerHeight/2, mouse.x, mouse.y) + "rad)";
    for (let key in stKeys) {
        stKeys[key] = false;
    }
    if (playerStats.health <= 0) {
        if (!dead) {
            document.getElementById("dead").style.display = "block";
            document.getElementById("player").style.display = "none";
        }
        dead = true;
    }
    requestAnimationFrame(update);
}
requestAnimationFrame(update);