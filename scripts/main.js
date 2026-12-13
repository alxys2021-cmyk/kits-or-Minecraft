import { world, system, ItemStack } from "@minecraft/server";

// ==================== 1. ПРИВЕТСТВИЕ ====================
world.afterEvents.playerSpawn.subscribe((eventData) => {
    if (eventData.initialSpawn) {
        eventData.player.sendMessage("§a[Система] Мод «Киты» загружен!");
        eventData.player.sendMessage("§eЧтобы получить стартовый набор, напиши в чат: §bкит старт");
    }
});

// ==================== 2. ОБРАБОТКА КОМАНДЫ В ЧАТЕ ====================
world.beforeEvents.chatSend.subscribe((eventData) => {
    const player = eventData.sender;
    // Приводим сообщение к нижнему регистру и убираем лишние пробелы
    const message = eventData.message.trim().toLowerCase();

    // Если игрок написал "кит старт"
    if (message === "кит старт") {
        eventData.cancel = true; // Скрываем сообщение из чата
        giveKit(player);
    }
});

// ==================== 3. ФУНКЦИЯ ВЫДАЧИ НАБОРА С КД ====================
function giveKit(player) {
    // Получаем время последнего использования (в миллисекундах)
    let lastUse = player.getDynamicProperty("last_kit_time");
    const currentTime = Date.now();
    const cooldownTime = 12 * 60 * 60 * 1000; // 12 часов в миллисекундах

    // Если игрок получал кит раньше и 12 часов еще не прошло
    if (lastUse && (currentTime - lastUse < cooldownTime)) {
        const timeLeft = cooldownTime - (currentTime - lastUse);
        
        // Переводим оставшееся время в часы и минуты
        const hours = Math.floor(timeLeft / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
        
        player.sendMessage(`§c[Кит] Ты уже получал набор! Подожди ещё §e${hours} ч. ${minutes} мин.`);
        return;
    }

    // Если кд прошло или это первый раз — выдаем кит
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
        // Сохраняем время получения
        player.setDynamicProperty("last_kit_time", currentTime);
        player.sendMessage("§a[Кит] Базовый набор новичка успешно выдан! Приходи через 12 часов.");
    } else {
        player.sendMessage("§c[Кит] В инвентаре не хватило места, часть предметов выпала на землю.");
        // Если места нет, выкидываем предметы на землю перед игроком
        for (const item of items) {
            player.dimension.spawnItem(item, player.location);
        }
    }
}
