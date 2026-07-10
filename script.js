let microorganisms = [];
let currentFilter = 'all';
let searchQuery = '';
let selectedMicrobe = null;
let selectedMedium = null;
let careStats = {
    health: 100,
    hunger: 100,
    temperature: 25,
    growth: 0
};
let levelStats = {
    level: 1,
    exp: 0,
    maxExp: 100,
    growthStage: 0
};
let microbeAlive = true;

const allMediums = [
    { name: 'LB培养基', type: 'general', effect: 'normal' },
    { name: '营养肉汤', type: 'general', effect: 'good' },
    { name: '麦康凯培养基', type: 'selective', effect: 'normal' },
    { name: 'YPD培养基', type: 'yeast', effect: 'excellent' },
    { name: '麦芽汁培养基', type: 'yeast', effect: 'good' },
    { name: 'YEPD培养基', type: 'yeast', effect: 'good' },
    { name: 'BG-11培养基', type: 'algae', effect: 'excellent' },
    { name: 'SE培养基', type: 'algae', effect: 'good' },
    { name: 'Zarrouk培养基', type: 'algae', effect: 'good' },
    { name: 'MRS培养基', type: 'lactic', effect: 'excellent' },
    { name: 'M17培养基', type: 'lactic', effect: 'good' },
    { name: '番茄汁培养基', type: 'lactic', effect: 'good' },
    { name: 'PDA培养基', type: 'fungi', effect: 'excellent' },
    { name: '察氏培养基', type: 'fungi', effect: 'good' },
    { name: '干草浸液培养基', type: 'protozoa', effect: 'excellent' },
    { name: '草履虫专用培养基', type: 'protozoa', effect: 'good' },
    { name: '小麦浸液培养基', type: 'protozoa', effect: 'good' },
    { name: 'DSMZ 141培养基', type: 'archaea', effect: 'excellent' },
    { name: '改良9号培养基', type: 'archaea', effect: 'good' },
    { name: '极端嗜热菌培养基', type: 'archaea', effect: 'good' },
    { name: '胰蛋白胨培养基', type: 'general', effect: 'normal' },
    { name: '葡萄糖基础培养基', type: 'general', effect: 'normal' }
];

const replyKeywords = {
    '你好': ['你好呀！我是你的微生物伙伴！', '嗨！很高兴见到你！', '你好你好！今天过得怎么样？'],
    '喂': ['饿了吗？我来喂你！', '好的，马上给你食物！', '🍽️ 喂食时间到！'],
    '温度': ['温度调节中...', '温度很重要哦！', '合适的温度让我更健康！'],
    '清洁': ['✨ 正在清洁！', '干干净净最舒服！', '谢谢你帮我清洁！'],
    '升级': ['我要努力升级！', '升级需要更多经验值！', '快给我喂食获取经验！'],
    '成长': ['我正在努力成长！', '成长阶段很重要哦！', '每一个阶段都有新变化！'],
    '名字': ['我的名字是' + (selectedMicrobe ? selectedMicrobe.name : '微生物') + '！', '你可以叫我小菌！', '我的学名是' + (selectedMicrobe ? selectedMicrobe.scientificName : '') + '！'],
    '喜欢': ['我喜欢' + (selectedMicrobe ? selectedMicrobe.care.food : '好吃的') + '！', '我喜欢温暖的环境！', '我最喜欢你照顾我啦！'],
    '再见': ['再见啦！记得常来看我！', '下次见！', '拜拜~'],
    '爱': ['我也爱你！', '谢谢你的爱！', '❤️ 感受到你的爱了！'],
    '谢谢': ['不客气！', '能帮到你就好！', '不用谢！'],
    '什么': ['我是' + (selectedMicrobe ? selectedMicrobe.name : '一种微生物') + '！', '我是微小但重要的生命！', '我是你领养的微生物伙伴！'],
    '哪里': ['我住在' + (selectedMicrobe ? selectedMicrobe.habitat : '实验室') + '！', '我来自大自然！', '我住在培养皿里！']
};

async function init() {
    await loadData();
    renderGrid();
    setupEventListeners();
    loadLabState();
}

async function loadData() {
    try {
        const response = await fetch('data/microorganisms.json');
        microorganisms = await response.json();
    } catch (error) {
        console.error('Failed to load data:', error);
    }
}

function renderGrid() {
    const grid = document.getElementById('microorganismGrid');
    grid.innerHTML = '';

    const filtered = microorganisms.filter(m => {
        const matchesFilter = currentFilter === 'all' || m.category === currentFilter;
        const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              m.scientificName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              m.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                <span style="font-size: 48px;">🔍</span>
                <p style="font-size: 18px; color: #666; margin-top: 16px;">没有找到匹配的微生物</p>
            </div>
        `;
        return;
    }

    filtered.forEach(m => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${m.image}" alt="${m.name}" class="card-image">
            <div class="card-content">
                <h3 class="card-title">${m.name}</h3>
                <p class="card-scientific">${m.scientificName}</p>
                <div class="card-tags">
                    <span class="card-tag">${m.type}</span>
                    <span class="card-tag">${m.category}</span>
                </div>
                <p class="card-habitat">🌍 ${m.habitat}</p>
                <div class="card-applications">
                    ${m.applications.slice(0, 2).map(app => `<span class="card-app">${app}</span>`).join('')}
                    ${m.applications.length > 2 ? `<span class="card-app">+${m.applications.length - 2}</span>` : ''}
                </div>
            </div>
        `;
        card.addEventListener('click', () => openModal(m));
        grid.appendChild(card);
    });
}

function setupEventListeners() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const section = link.getAttribute('href').substring(1);
            if (section === 'my-lab') {
                document.getElementById('explore').style.display = 'none';
                document.getElementById('my-lab').style.display = 'block';
                setTimeout(() => {
                    updateMicrobeAnimation();
                }, 500);
            } else {
                document.getElementById('explore').style.display = 'block';
                document.getElementById('my-lab').style.display = 'none';
            }
        });
    });

    document.querySelectorAll('.filter-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            document.querySelectorAll('.filter-tag').forEach(t => t.classList.remove('active'));
            tag.classList.add('active');
            currentFilter = tag.dataset.category;
            renderGrid();
        });
    });

    document.getElementById('searchInput').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderGrid();
    });

    document.getElementById('searchBtn').addEventListener('click', () => {
        renderGrid();
    });

    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('closeMediumModal').addEventListener('click', closeMediumModal);

    document.getElementById('adoptBtn').addEventListener('click', () => {
        openMediumModal();
    });

    document.getElementById('confirmMediumBtn').addEventListener('click', () => {
        adoptMicrobe();
        closeMediumModal();
        closeModal();
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelector('[href="#my-lab"]').classList.add('active');
        document.getElementById('explore').style.display = 'none';
        document.getElementById('my-lab').style.display = 'block';
    });

    document.getElementById('selectedMicrobe').addEventListener('click', (e) => {
        if (e.target.closest('#goExploreBtn')) {
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            document.querySelector('[href="#explore"]').classList.add('active');
            document.getElementById('explore').style.display = 'block';
            document.getElementById('my-lab').style.display = 'none';
        }
    });

    document.getElementById('feedBtn').addEventListener('click', () => {
        if (!microbeAlive) {
            showStatus('你的微生物已经死亡了...');
            return;
        }
        careStats.hunger = Math.min(100, careStats.hunger + 20);
        careStats.health = Math.min(100, careStats.health + 5);
        addExp(10);
        triggerAnimation('eat');
        showActionFeedback('🍽️ 好吃！');
        updateCarePanel();
        updateLevelPanel();
        showStatus('你给微生物喂了食物！');
        triggerDialogue('happy');
    });

    document.getElementById('warmBtn').addEventListener('click', () => {
        if (!microbeAlive) {
            showStatus('你的微生物已经死亡了...');
            return;
        }
        careStats.temperature = Math.min(40, careStats.temperature + 2);
        addExp(5);
        triggerAnimation('wiggle');
        showActionFeedback('🌡️ 温暖！');
        updateCarePanel();
        updateLevelPanel();
        showStatus('温度升高了2°C');
    });

    document.getElementById('cleanBtn').addEventListener('click', () => {
        if (!microbeAlive) {
            showStatus('你的微生物已经死亡了...');
            return;
        }
        careStats.health = Math.min(100, careStats.health + 15);
        addExp(8);
        triggerAnimation('clean');
        showActionFeedback('✨ 干净！');
        updateCarePanel();
        updateLevelPanel();
        showStatus('实验室已清洁！');
    });

    document.getElementById('sendMessageBtn').addEventListener('click', () => {
        sendMessage();
    });

    document.getElementById('dialogueInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    setInterval(() => {
        if (selectedMicrobe && microbeAlive) {
            applyMediumEffect();
            careStats.hunger = Math.max(0, careStats.hunger - 1);
            updateCarePanel();
            updateMicrobeAnimation();
            updateLevelPanel();
            saveLabState();
            
            if (careStats.health <= 0) {
                microbeAlive = false;
                triggerAnimation('sad');
                showStatus('💀 你的微生物因为营养不良而死亡了！');
                updateSelectedMicrobe();
            }
        }
    }, 10000);

    setInterval(() => {
        updateMicrobeAnimation();
        if (selectedMicrobe && microbeAlive && Math.random() < 0.1) {
            triggerRandomDialogue();
        }
    }, 15000);
}

function getMediumEffect(mediumName) {
    if (!selectedMicrobe || !selectedMicrobe.mediumInfo) return 'bad';
    
    if (mediumName === selectedMicrobe.mediumInfo.ideal) {
        return 'excellent';
    }
    
    if (selectedMicrobe.mediumInfo.alternatives.includes(mediumName)) {
        return 'good';
    }
    
    return 'bad';
}

function applyMediumEffect() {
    if (!selectedMedium) return;
    
    const effect = getMediumEffect(selectedMedium);
    
    switch (effect) {
        case 'excellent':
            careStats.health = Math.min(100, careStats.health + 2);
            careStats.growth = Math.min(100, careStats.growth + 1);
            addExp(2);
            break;
        case 'good':
            careStats.health = Math.min(100, careStats.health + 0.5);
            careStats.growth = Math.min(100, careStats.growth + 0.3);
            addExp(1);
            break;
        case 'bad':
            careStats.health = Math.max(0, careStats.health - 5);
            break;
    }
}

function addExp(amount) {
    levelStats.exp += amount;
    if (levelStats.exp >= levelStats.maxExp) {
        levelStats.exp -= levelStats.maxExp;
        levelStats.level++;
        levelStats.maxExp = Math.floor(levelStats.maxExp * 1.5);
        
        const stageCount = selectedMicrobe ? selectedMicrobe.growthStages.length : 5;
        const newStage = Math.min(Math.floor(levelStats.level / 2), stageCount - 1);
        if (newStage > levelStats.growthStage) {
            levelStats.growthStage = newStage;
            showActionFeedback('🎉 成长阶段提升！');
        }
        
        triggerAnimation('jump');
        triggerDialogue('levelUp');
        showActionFeedback(`🎊 Lv.${levelStats.level}！升级成功！`);
    }
}

function triggerAnimation(animationType) {
    const microbeImg = document.getElementById('microbeImage');
    if (!microbeImg) return;

    microbeImg.classList.remove(
        'animate-bounce', 'animate-shake', 'animate-rotate', 'animate-jump',
        'animate-wiggle', 'animate-eat', 'animate-clean', 'animate-breathe',
        'animate-happy', 'animate-sad', 'animate-hungry'
    );

    setTimeout(() => {
        microbeImg.classList.add(`animate-${animationType}`);
    }, 10);

    if (animationType !== 'sad' && animationType !== 'hungry' && animationType !== 'breathe') {
        setTimeout(() => {
            microbeImg.classList.remove(`animate-${animationType}`);
            updateMicrobeAnimation();
        }, 1000);
    }
}

function updateMicrobeAnimation() {
    const microbeImg = document.getElementById('microbeImage');
    const emotionBubble = document.getElementById('emotionBubble');
    if (!microbeImg || !microbeAlive) return;

    microbeImg.classList.remove(
        'animate-bounce', 'animate-shake', 'animate-rotate', 'animate-jump',
        'animate-wiggle', 'animate-eat', 'animate-clean', 'animate-breathe',
        'animate-happy', 'animate-sad', 'animate-hungry'
    );

    if (careStats.hunger < 30) {
        microbeImg.classList.add('animate-hungry');
        emotionBubble.textContent = '🍖';
        emotionBubble.style.display = 'block';
    } else if (careStats.health < 30) {
        microbeImg.classList.add('animate-sad');
        emotionBubble.textContent = '😢';
        emotionBubble.style.display = 'block';
    } else if (careStats.health > 80 && careStats.hunger > 80) {
        microbeImg.classList.add('animate-breathe');
        emotionBubble.textContent = '😊';
        emotionBubble.style.display = 'block';
    } else {
        microbeImg.classList.add('animate-breathe');
        emotionBubble.style.display = 'none';
    }
}

function showActionFeedback(text) {
    const feedback = document.getElementById('actionFeedback');
    feedback.innerHTML = `<div class="feedback-text">${text}</div>`;
    feedback.style.display = 'block';
    
    setTimeout(() => {
        feedback.style.display = 'none';
    }, 1000);
}

function triggerDialogue(type) {
    if (!selectedMicrobe || !selectedMicrobe.dialogues) return;
    
    const dialogues = selectedMicrobe.dialogues[type];
    if (dialogues && dialogues.length > 0) {
        const randomDialogue = dialogues[Math.floor(Math.random() * dialogues.length)];
        updateDialogueMessage(randomDialogue);
    }
}

function triggerRandomDialogue() {
    if (!selectedMicrobe || !selectedMicrobe.dialogues) return;
    
    let type = 'random';
    
    if (careStats.hunger < 30) {
        type = 'hungry';
    } else if (careStats.health < 30) {
        type = 'sad';
    } else if (careStats.health > 80 && careStats.hunger > 80) {
        type = 'happy';
    }
    
    triggerDialogue(type);
}

function sendMessage() {
    const input = document.getElementById('dialogueInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    input.value = '';
    
    let reply = getReply(message);
    updateDialogueMessage(reply);
}

function getReply(message) {
    const lowerMessage = message.toLowerCase();
    
    for (const [keyword, replies] of Object.entries(replyKeywords)) {
        if (lowerMessage.includes(keyword)) {
            return replies[Math.floor(Math.random() * replies.length)];
        }
    }
    
    if (selectedMicrobe && selectedMicrobe.dialogues) {
        const allDialogues = [
            ...selectedMicrobe.dialogues.happy || [],
            ...selectedMicrobe.dialogues.random || []
        ];
        if (allDialogues.length > 0) {
            return allDialogues[Math.floor(Math.random() * allDialogues.length)];
        }
    }
    
    return '嗯嗯，我听懂了！谢谢你和我聊天！';
}

function updateDialogueMessage(message) {
    const dialogueMessage = document.getElementById('dialogueMessage');
    if (dialogueMessage) {
        dialogueMessage.textContent = message;
    }
}

function openModal(microbe) {
    document.getElementById('modalImg').src = microbe.image;
    document.getElementById('modalName').textContent = microbe.name;
    document.getElementById('modalScientificName').textContent = microbe.scientificName;
    document.getElementById('modalType').textContent = microbe.type;
    document.getElementById('modalCategory').textContent = microbe.category;
    document.getElementById('modalHabitat').textContent = microbe.habitat;
    document.getElementById('modalTemp').textContent = microbe.temperature;
    document.getElementById('modalPH').textContent = microbe.pH;
    document.getElementById('modalDescription').textContent = microbe.description;

    if (microbe.morphology) {
        document.getElementById('modalMorphology').textContent = microbe.morphology;
    }
    if (microbe.discovery) {
        document.getElementById('modalDiscovery').textContent = microbe.discovery;
    }
    if (microbe.genome) {
        document.getElementById('modalGenome').textContent = microbe.genome;
    }

    const funFacts = document.getElementById('modalFunFacts');
    if (microbe.funFacts) {
        funFacts.innerHTML = microbe.funFacts.map(fact => `<div class="fun-fact">${fact}</div>`).join('');
    }

    const growthStages = document.getElementById('modalGrowthStages');
    if (microbe.growthStages) {
        growthStages.innerHTML = microbe.growthStages.map((stage, index) => `
            <div class="growth-stage ${index === 0 ? 'active' : ''}">
                <div class="growth-stage-dot"></div>
                <div class="growth-stage-name">${stage}</div>
            </div>
        `).join('');
    }

    const appsList = document.getElementById('modalApplications');
    appsList.innerHTML = microbe.applications.map(app => `<li>• ${app}</li>`).join('');

    if (microbe.mediumInfo) {
        document.getElementById('modalMediumIdeal').textContent = microbe.mediumInfo.ideal;
        document.getElementById('modalMediumAlternatives').textContent = microbe.mediumInfo.alternatives.join(', ');
        document.getElementById('modalMediumDescription').textContent = microbe.mediumInfo.description;
    }

    document.getElementById('detailModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('detailModal').style.display = 'none';
}

function openMediumModal() {
    const modalName = document.getElementById('modalName').textContent;
    const microbe = microorganisms.find(m => m.name === modalName);
    
    document.getElementById('mediumModalMicrobeName').textContent = microbe.name;
    
    const mediumOptions = document.getElementById('mediumOptions');
    mediumOptions.innerHTML = '';
    
    allMediums.forEach(medium => {
        let effectText = '❌ 不适合';
        let effectClass = 'bad';
        
        if (microbe.mediumInfo) {
            if (medium.name === microbe.mediumInfo.ideal) {
                effectText = '🌟 最佳培养基 - 生长加速，健康提升';
                effectClass = 'excellent';
            } else if (microbe.mediumInfo.alternatives.includes(medium.name)) {
                effectText = '✅ 适合 - 正常生长';
                effectClass = 'good';
            }
        }
        
        const option = document.createElement('div');
        option.className = 'medium-option';
        option.dataset.medium = medium.name;
        option.addEventListener('click', () => {
            document.querySelectorAll('.medium-option').forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            selectedMedium = medium.name;
        });
        
        option.innerHTML = `
            <div class="medium-option-radio"></div>
            <div class="medium-option-info">
                <span class="medium-option-name">${medium.name}</span>
                <span class="medium-option-effect">${effectText}</span>
            </div>
        `;
        
        mediumOptions.appendChild(option);
    });

    document.getElementById('mediumModal').style.display = 'flex';
}

function closeMediumModal() {
    document.getElementById('mediumModal').style.display = 'none';
}

function adoptMicrobe() {
    const modalName = document.getElementById('modalName').textContent;
    selectedMicrobe = microorganisms.find(m => m.name === modalName);
    
    careStats = {
        health: 100,
        hunger: 100,
        temperature: parseInt(selectedMicrobe.temperature) || 25,
        growth: 0
    };
    
    levelStats = {
        level: 1,
        exp: 0,
        maxExp: 100,
        growthStage: 0
    };
    
    microbeAlive = true;

    updateSelectedMicrobe();
    updateCarePanel();
    updateLevelPanel();
    updateDialoguePanel();
    
    setTimeout(() => {
        triggerAnimation('jump');
        showActionFeedback('🎉 领养成功！');
        triggerDialogue('happy');
    }, 300);
}

function updateSelectedMicrobe() {
    const container = document.getElementById('selectedMicrobe');
    if (selectedMicrobe) {
        container.innerHTML = `
            <div style="text-align: center;">
                <div class="microbe-animation-container">
                    <img id="microbeImage" src="${selectedMicrobe.image}" alt="${selectedMicrobe.name}" class="microbe-image ${microbeAlive ? '' : 'dead'}">
                    <span id="emotionBubble" class="emotion-bubble" style="display: none;">😊</span>
                </div>
                <h3 style="color: ${microbeAlive ? '#2D4A2D' : '#ff6b6b'}; font-size: 24px;">${selectedMicrobe.name} ${microbeAlive ? '' : '💀'}</h3>
                <p style="color: #5B8C5A; font-style: italic;">${selectedMicrobe.scientificName}</p>
                <p style="color: #666; margin-top: 8px;">🍽️ ${selectedMicrobe.care.food}</p>
                ${selectedMedium ? `<span class="selected-medium-badge">🧪 当前培养基: ${selectedMedium}</span>` : ''}
                ${!microbeAlive ? '<p style="color: #ff6b6b; margin-top: 16px; font-weight: 600;">微生物已死亡，请重新领养</p>' : ''}
            </div>
        `;
        document.getElementById('carePanel').style.display = microbeAlive ? 'block' : 'none';
        document.getElementById('levelPanel').style.display = microbeAlive ? 'block' : 'none';
        document.getElementById('dialoguePanel').style.display = microbeAlive ? 'block' : 'none';
        setTimeout(() => {
            updateMicrobeAnimation();
        }, 100);
    } else {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🔬</span>
                <p>还没有选择微生物</p>
                <button id="goExploreBtn" class="btn-primary">去探索</button>
            </div>
        `;
        document.getElementById('carePanel').style.display = 'none';
        document.getElementById('levelPanel').style.display = 'none';
        document.getElementById('dialoguePanel').style.display = 'none';
    }
}

function updateLevelPanel() {
    const levelPanel = document.getElementById('levelPanel');
    if (!levelPanel || !selectedMicrobe) return;

    document.getElementById('levelBadge').textContent = `Lv.${levelStats.level}`;
    
    const expPercent = (levelStats.exp / levelStats.maxExp) * 100;
    document.getElementById('expBar').style.width = `${expPercent}%`;
    document.getElementById('expText').textContent = `${levelStats.exp} / ${levelStats.maxExp} EXP`;

    const growthStagesContainer = document.getElementById('growthStages');
    if (selectedMicrobe.growthStages) {
        growthStagesContainer.innerHTML = selectedMicrobe.growthStages.map((stage, index) => `
            <div class="growth-stage ${index <= levelStats.growthStage ? 'active' : ''}">
                <div class="growth-stage-dot"></div>
                <div class="growth-stage-name">${stage}</div>
            </div>
        `).join('');
    }
}

function updateDialoguePanel() {
    if (!selectedMicrobe) return;
    
    document.getElementById('dialogueAvatar').src = selectedMicrobe.image;
    document.getElementById('dialogueName').textContent = selectedMicrobe.name;
}

function updateCarePanel() {
    document.getElementById('healthBar').style.width = `${careStats.health}%`;
    document.getElementById('healthValue').textContent = `${Math.round(careStats.health)}%`;
    
    document.getElementById('hungerBar').style.width = `${careStats.hunger}%`;
    document.getElementById('hungerValue').textContent = `${Math.round(careStats.hunger)}%`;
    
    document.getElementById('tempBar').style.width = `${(careStats.temperature / 40) * 100}%`;
    document.getElementById('tempValue').textContent = `${careStats.temperature}°C`;
    
    const growthBar = document.getElementById('growthBar');
    const growthValue = document.getElementById('growthValue');
    if (growthBar && growthValue) {
        growthBar.style.width = `${careStats.growth}%`;
        growthValue.textContent = `${Math.round(careStats.growth)}%`;
    }
}

function showStatus(message) {
    const status = document.getElementById('microbeStatus');
    status.innerHTML = `<p>${message}</p>`;
    status.style.backgroundColor = message.includes('死亡') ? '#ffd6d6' : '#D7E9BC';
    
    setTimeout(() => {
        if (microbeAlive) {
            status.style.backgroundColor = '#EAF4DA';
            status.innerHTML = '<p>你的微生物状态良好！</p>';
        } else {
            status.style.backgroundColor = '#ffd6d6';
            status.innerHTML = '<p>💀 你的微生物已经死亡了...</p>';
        }
    }, 3000);
}

function saveLabState() {
    const state = {
        selectedMicrobeId: selectedMicrobe ? selectedMicrobe.id : null,
        selectedMedium: selectedMedium,
        careStats: careStats,
        levelStats: levelStats,
        microbeAlive: microbeAlive
    };
    localStorage.setItem('microbeLabState', JSON.stringify(state));
}

function loadLabState() {
    const saved = localStorage.getItem('microbeLabState');
    if (saved) {
        const state = JSON.parse(saved);
        selectedMicrobe = state.selectedMicrobeId ? microorganisms.find(m => m.id === state.selectedMicrobeId) : null;
        selectedMedium = state.selectedMedium;
        careStats = state.careStats || { health: 100, hunger: 100, temperature: 25, growth: 0 };
        levelStats = state.levelStats || { level: 1, exp: 0, maxExp: 100, growthStage: 0 };
        microbeAlive = state.microbeAlive;
        updateSelectedMicrobe();
        updateCarePanel();
        updateLevelPanel();
        updateDialoguePanel();
    }
}

document.addEventListener('DOMContentLoaded', init);