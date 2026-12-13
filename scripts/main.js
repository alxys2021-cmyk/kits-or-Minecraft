import { world, system, ItemStack } from "@minecraft/server";

// ==================== 1. ВЫДАЧА ПРИ ВХОДЕ ====================
world.afterEvents.playerSpawn.subscribe((eventData) => {
    const player = eventData.player;
    
    // Проверяем только при первом спавне (входе в мир)
    if (eventData.initialSpawn) {
        giveKitOnJoin(player);
    }
});

function giveKitOnJoin(player) {
    const lastUse = player.getDynamicProperty("last_kit_time");
    const currentTime = Date.now();
    const cooldownTime = 12 * 60 * 60 * 1000; // 12 часов

    // Если игрок получал кит раньше и 12 часов еще не прошло
    if (lastUse && (currentTime - lastUse < cooldownTime)) {
        const timeLeft = cooldownTime - (currentTime - lastUse);
        const hours = Math.floor(timeLeft / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        
        player.sendMessage(`§c[Кит] Ты уже получал набор! Подожди ещё §e${hours} ч. ${minutes} мин.`);
        return;
    }

    // Если КД прошло (или первый раз) — выдаем кит
    const inventory = player.getComponent("inventory").container;
    const items = [
        new ItemStack("minecraft:stone_axe", 1),          
        new ItemStack("minecraft:wooden_pickaxe", 1),     
        new ItemStack("minecraft:wooden_shovel", 1),      
        new ItemStack("minecraft:cooked_beef", 8),        
        new ItemStack("minecraft:leather_helmet", 1),     
        new ItemStack("minecraft:leather_chestplate", 1), 
        new ItemStack("minecraft:leather_leggings", 1),   
        new ItemStack("minecraft:leather_boots", 1),      
        new ItemStack("minecraft:golden_apple", 2),       
        new ItemStack("minecraft:bow", 1),                
        new ItemStack("minecraft:arrow", 16),             
        new ItemStack("minecraft:shield", 1)              
    ];

    let success = true;
    for (const item of items) {
        try {
            inventory.addItem(item);
        } catch (e) {
            success = false;
        }
    }

    if (success) {
        player.setDynamicProperty("last_kit_time", currentTime); // Запоминаем время
        player.sendMessage("§a[Кит] Твой стартовый набор успешно выдан!");
        player.sendMessage("§eСледующий кит будет доступен через 12 часов.");
    } else {
        player.sendMessage("§c[Кит] В инвентаре не хватило места, часть предметов выпала на землю.");
        for (const item of items) {
            player.dimension.spawnItem(item, player.location);
        }
    }
}

// ==================== 2. УВЕДОМЛЕНИЕ О ГОТОВНОСТИ КИТА ====================
// Раз в минуту проверяем всех игроков. Если кит готов, пишем сообщение.
system.runInterval(() => {
    const players = world.getPlayers();
    const currentTime = Date.now();
    const cooldownTime = 12 * 60 * 60 * 1000;
    
    for (const player of players) {
        const lastUse = player.getDynamicProperty("last_kit_time");
        
        // Если игрок уже получал кит, и 12 часов прошло
        if (lastUse && (currentTime - lastUse >= cooldownTime)) {
            // Чтобы не спамить каждую минуту, проверяем, не отправляли ли мы уже уведомление
            const lastNotified = player.getDynamicProperty("last_notified_ready") || 0;
            
            // Если уведомление не отправляли (или отправляли больше 12 часов назад)
            if (currentTime - lastNotified > cooldownTime) {
                player.sendMessage("§a[Кит] §eТебе доступен стартовый кит! Перезайди на сервер, чтобы получить его.");
                player.setDynamicProperty("last_notified_ready", currentTime); // Запоминаем, что предупредили
            }
        }
    }
}, 60 * 20); // 60 секунд * 20 тиков = 1 минута
