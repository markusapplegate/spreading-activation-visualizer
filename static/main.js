// Canvas setup
const canvas = document.getElementById('brainCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size to window size
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Brain visualization state
let brainStructure = {};
let regions = {};
let activeNodes = new Set();
let nodeActivationLevels = new Map(); // Track activation intensity
let hoveredNode = null; // Track currently hovered node
const baseActivationDuration = 2000; // Base duration of activation in milliseconds
const minSpreadDelay = 100; // Minimum delay before spreading
const maxSpreadDelay = 300; // Maximum delay before spreading
const activationVariability = 400; // Random variation in activation duration

// Visual properties
const parentNodeRadius = 15; // Larger parent nodes
const childNodeRadius = 5;  // Smaller child nodes
const glowSize = 25;
const parentColor = '#00ff4c';     // Primary green for parent nodes
const childColor = '#00cc3d';      // Slightly dimmer green for child nodes
const activeParentColor = '#00f0ff'; // Accent cyan for active parent
const activeChildColor = '#00d5e0';  // Slightly dimmer cyan for active children
const brainOutlineColor = '#003b00'; // Dark green outline
const labelColor = '#00ff4c'; // Green labels

// UI elements
const selectedRegionElement = document.getElementById('selectedRegion');
const activityLevelElement = document.getElementById('activityLevel');

// Brain outline paths (includes both hemispheres and additional structures)
const brainPaths = [
    // Left hemisphere
    {
        type: 'hemisphere',
        path: [
            {cmd: 'M', points: [0.3, 0.2]},  // Start at frontal lobe
            {cmd: 'Q', points: [0.35, 0.15, 0.45, 0.15]},  // Superior frontal curve
            {cmd: 'Q', points: [0.55, 0.15, 0.65, 0.2]},   // Parietal curve
            {cmd: 'Q', points: [0.75, 0.25, 0.8, 0.35]},   // Superior parietal to occipital
            {cmd: 'Q', points: [0.85, 0.45, 0.82, 0.55]},  // Occipital curve
            {cmd: 'Q', points: [0.75, 0.65, 0.65, 0.7]},   // Inferior occipital
            {cmd: 'Q', points: [0.5, 0.75, 0.35, 0.65]},   // Temporal lobe
            {cmd: 'Q', points: [0.25, 0.55, 0.2, 0.4]},    // Anterior temporal
            {cmd: 'Q', points: [0.2, 0.3, 0.3, 0.2]},      // Back to start
        ]
    },
    // Cerebellum
    {
        type: 'cerebellum',
        path: [
            {cmd: 'M', points: [0.45, 0.7]},  // Start cerebellum
            {cmd: 'Q', points: [0.55, 0.75, 0.65, 0.7]},  // Upper curve
            {cmd: 'Q', points: [0.75, 0.65, 0.8, 0.7]},   // Right side
            {cmd: 'Q', points: [0.75, 0.8, 0.65, 0.85]},  // Lower right
            {cmd: 'Q', points: [0.55, 0.9, 0.45, 0.85]},  // Bottom curve
            {cmd: 'Q', points: [0.35, 0.8, 0.3, 0.7]},    // Left side
            {cmd: 'Q', points: [0.35, 0.65, 0.45, 0.7]},  // Back to start
        ]
    },
    // Brain stem
    {
        type: 'brainstem',
        path: [
            {cmd: 'M', points: [0.45, 0.85]},  // Top of brainstem
            {cmd: 'Q', points: [0.55, 0.85, 0.65, 0.85]}, // Upper width
            {cmd: 'L', points: [0.6, 0.95]},   // Right side
            {cmd: 'Q', points: [0.55, 1.0, 0.5, 1.0]},    // Bottom curve
            {cmd: 'Q', points: [0.45, 1.0, 0.4, 0.95]},   // Left bottom
            {cmd: 'L', points: [0.45, 0.85]},  // Left side
        ]
    }
];

// Action state
let actions = {};
let activeAction = null;

// Animation properties
let lastFrame = 0;
const fps = 60;
const frameInterval = 1000 / fps;

// Fetch actions from backend
async function fetchActions() {
    try {
        const response = await fetch('/api/actions');
        const data = await response.json();
        actions = data.actions;
        createActionButtons();
    } catch (error) {
        console.error('Error fetching actions:', error);
    }
}

// Create action buttons
function createActionButtons() {
    const actionButtonsContainer = document.querySelector('.action-buttons');
    actionButtonsContainer.innerHTML = ''; // Clear existing buttons
    
    Object.keys(actions).forEach(action => {
        const button = document.createElement('button');
        button.className = 'action-button';
        button.textContent = action;
        button.addEventListener('click', () => handleActionClick(action));
        actionButtonsContainer.appendChild(button);
    });
}

// Handle action button clicks
function handleActionClick(action) {
    // Toggle active state
    if (activeAction === action) {
        // Deactivate if clicking the same action
        activeAction = null;
        document.querySelectorAll('.action-button').forEach(btn => btn.classList.remove('active'));
        // Clear all activations
        activeNodes.clear();
        nodeActivationLevels.clear();
    } else {
        // Activate new action
        activeAction = action;
        document.querySelectorAll('.action-button').forEach(btn => {
            btn.classList.toggle('active', btn.textContent === action);
        });
        
        // Clear previous activations
        activeNodes.clear();
        nodeActivationLevels.clear();
        
        // Activate associated regions
        const regions = actions[action];
        regions.forEach(region => activateNode(region));
    }
}

// Color interpolation helper
function interpolateColor(color1, color2, factor) {
    const c1 = parseColor(color1);
    const c2 = parseColor(color2);
    
    const r = Math.round(c1.r + (c2.r - c1.r) * factor);
    const g = Math.round(c1.g + (c2.g - c1.g) * factor);
    const b = Math.round(c1.b + (c2.b - c1.b) * factor);
    
    return `rgb(${r}, ${g}, ${b})`;
}

// Parse color string to RGB values
function parseColor(color) {
    if (color.startsWith('#')) {
        const hex = color.slice(1);
        return {
            r: parseInt(hex.slice(0, 2), 16),
            g: parseInt(hex.slice(2, 4), 16),
            b: parseInt(hex.slice(4, 6), 16)
        };
    }
    return {r: 0, g: 255, b: 0}; // Default to green if parsing fails
}

// Fetch brain structure from backend
async function fetchBrainStructure() {
    try {
        const response = await fetch('/api/brain-structure');
        const data = await response.json();
        brainStructure = data.nodes;
        regions = data.regions;
        await fetchActions(); // Fetch actions after brain structure
        draw(); // Initial draw
    } catch (error) {
        console.error('Error fetching brain structure:', error);
    }
}

// Check if mouse is over a node
function checkNodeHover(x, y) {
    for (const [nodeName, node] of Object.entries(brainStructure)) {
        if (!node.is_parent) continue; // Only check parent nodes for hover
        const dx = x - node.x;
        const dy = y - node.y;
        const radius = parentNodeRadius;
        if (dx * dx + dy * dy < (radius / canvas.width) * (radius / canvas.width)) {
            return nodeName;
        }
    }
    return null;
}

// Handle mouse move events
canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / canvas.width;
    const y = (event.clientY - rect.top) / canvas.height;
    
    const newHoveredNode = checkNodeHover(x, y);
    if (hoveredNode !== newHoveredNode) {
        hoveredNode = newHoveredNode;
        canvas.style.cursor = hoveredNode ? 'pointer' : 'default';
    }
});

// Handle click events
canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / canvas.width;
    const y = (event.clientY - rect.top) / canvas.height;
    
    console.log('Canvas clicked at:', { x, y });
    
    // Check if click is on a node
    for (const [nodeName, node] of Object.entries(brainStructure)) {
        const dx = x - node.x;
        const dy = y - node.y;
        const radius = node.is_parent ? parentNodeRadius : childNodeRadius;
        const distance = dx * dx + dy * dy;
        const threshold = (radius / canvas.width) * (radius / canvas.width);
        
        console.log('Checking node:', nodeName, { nodeX: node.x, nodeY: node.y, distance, threshold });
        
        if (distance < threshold) {
            console.log('Node clicked:', nodeName);
            activateNode(nodeName);
            break;
        }
    }
});

// Calculate distance between two nodes
function getNodeDistance(node1, node2) {
    const dx = (brainStructure[node1].x - brainStructure[node2].x) * canvas.width;
    const dy = (brainStructure[node1].y - brainStructure[node2].y) * canvas.height;
    return Math.sqrt(dx * dx + dy * dy);
}

// Get random delay based on distance
function getSpreadDelay(fromNode, toNode) {
    const distance = getNodeDistance(fromNode, toNode);
    const baseDelay = minSpreadDelay + (distance * 2); // Longer delay for more distant nodes
    const randomFactor = Math.random() * (maxSpreadDelay - minSpreadDelay);
    return baseDelay + randomFactor;
}

// Get random duration with natural variation
function getActivationDuration() {
    return baseActivationDuration + (Math.random() * activationVariability - activationVariability/2);
}

// Update UI with activity information
function updateUI(nodeName, intensity) {
    // Update region name and description
    if (brainStructure[nodeName].is_parent) {
        const regionName = nodeName;
        const description = regions[regionName]?.description || '';
        selectedRegionElement.textContent = regionName;
        const descriptionElement = document.getElementById('regionDescription');
        descriptionElement.textContent = description;
    }
    
    // Update activity level
    const activeCount = activeNodes.size;
    const totalNodes = Object.keys(brainStructure).length;
    const activityPercentage = Math.round((activeCount / totalNodes) * 100);
    activityLevelElement.textContent = `${activityPercentage}%`;
}

// Activate a node and trigger organic spreading activation
function activateNode(nodeName, delay = 0, intensity = 1.0) {
    console.log('Activating node:', nodeName, { delay, intensity });
    
    setTimeout(() => {
        console.log('Node activation triggered:', nodeName);
        activeNodes.add(nodeName);
        nodeActivationLevels.set(nodeName, intensity);
        const node = brainStructure[nodeName];
        
        // Update UI
        updateUI(nodeName, intensity);
        
        if (node.is_parent) {
            // Get all child nodes and shuffle them for random activation order
            const childNodes = Object.entries(brainStructure)
                .filter(([id, n]) => !n.is_parent && n.region === nodeName)
                .map(([id]) => id);
            
            console.log('Found child nodes for parent:', nodeName, childNodes);
            
            // Randomly shuffle child nodes
            for (let i = childNodes.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [childNodes[i], childNodes[j]] = [childNodes[j], childNodes[i]];
            }

            // Activate children with varying delays and intensities
            childNodes.forEach((childId) => {
                const spreadDelay = getSpreadDelay(nodeName, childId);
                const newIntensity = intensity * (0.7 + Math.random() * 0.3); // Varying intensity
                activateNode(childId, spreadDelay, newIntensity);
            });
        } else {
            // For child nodes, spread to a random subset of connected nodes
            const connections = node.connections.filter(conn => !activeNodes.has(conn));
            const numToActivate = Math.floor(Math.random() * connections.length * 0.7) + 1; // Activate 1 to 70% of connections
            const selectedConnections = connections
                .sort(() => Math.random() - 0.5)
                .slice(0, numToActivate);

            selectedConnections.forEach(conn => {
                const spreadDelay = getSpreadDelay(nodeName, conn);
                const newIntensity = intensity * (0.6 + Math.random() * 0.3); // Decreasing intensity
                activateNode(conn, spreadDelay, newIntensity);
            });
        }

        // Deactivate after random duration
        const duration = getActivationDuration();
        setTimeout(() => {
            activeNodes.delete(nodeName);
            nodeActivationLevels.delete(nodeName);
        }, duration);
    }, delay);
}

// Rain effect
class RainEffect {
    constructor() {
    this.characters = "0123456789ABCDEF";
        this.drops = [];
        this.fontSize = 10;
        this.columns = Math.floor(canvas.width / this.fontSize);
        
        for(let i = 0; i < this.columns; i++) {
            this.drops[i] = Math.random() * -100;
        }
    }
    
    draw() {
        ctx.fillStyle = 'rgba(0, 5, 0, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
    ctx.fillStyle = '#00ff4c15'; // Very transparent green
        ctx.font = this.fontSize + 'px JetBrains Mono';
        
        for(let i = 0; i < this.drops.length; i++) {
            const text = this.characters[Math.floor(Math.random() * this.characters.length)];
            ctx.fillText(text, i * this.fontSize, this.drops[i] * this.fontSize);
            
            if(this.drops[i] * this.fontSize > canvas.height && Math.random() > 0.975) {
                this.drops[i] = 0;
            }
            this.drops[i]++;
        }
    }
}

const rainEffect = new RainEffect();

// Draw brain outline using paths
function drawBrainOutline() {
    ctx.strokeStyle = brainOutlineColor;
    ctx.lineWidth = 2;
    
    // Draw each part of the brain
    brainPaths.forEach(pathData => {
        ctx.beginPath();
        
        pathData.path.forEach((segment, index) => {
            const points = segment.points.map((coord, i) => 
                (i % 2 === 0 ? coord * canvas.width : coord * canvas.height));
                
            if (segment.cmd === 'M') {
                ctx.moveTo(points[0], points[1]);
            } else if (segment.cmd === 'Q') {
                ctx.quadraticCurveTo(points[0], points[1], points[2], points[3]);
            } else if (segment.cmd === 'L') {
                ctx.lineTo(points[0], points[1]);
            }
        });

        // Add subtle gradient fill
        if (pathData.type === 'hemisphere') {
            const gradient = ctx.createRadialGradient(
                canvas.width * 0.5, canvas.height * 0.4, 0,
                canvas.width * 0.5, canvas.height * 0.4, canvas.width * 0.4
            );
            gradient.addColorStop(0, '#151515');
            gradient.addColorStop(1, '#000000');
            ctx.fillStyle = gradient;
            ctx.fill();
        } else {
            ctx.fillStyle = '#101010';
            ctx.fill();
        }
        
        ctx.stroke();
    });
    
    // Add subtle convoluted surface texture
    ctx.strokeStyle = '#202020';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 20; i++) {
        const y = 0.2 + (i * 0.03);
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.3, canvas.height * y);
        for (let x = 0.3; x <= 0.8; x += 0.05) {
            const wave = Math.sin(x * 10 + i) * 0.01;
            ctx.lineTo(canvas.width * (x + wave), canvas.height * (y + wave));
        }
        ctx.stroke();
    }
}

// Draw function
function draw(timestamp = 0) {
    // Control frame rate
    if (timestamp - lastFrame < frameInterval) {
        requestAnimationFrame(draw);
        return;
    }
    lastFrame = timestamp;

    // Clear canvas with fade effect
    ctx.fillStyle = 'rgba(0, 5, 0, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw rain effect
    rainEffect.draw();
    
    // Draw brain outline
    drawBrainOutline();

    // Draw connections between parent nodes
    ctx.strokeStyle = '#404040';
    ctx.lineWidth = 2;
    Object.entries(brainStructure)
        .filter(([_, node]) => node.is_parent)
        .forEach(([nodeName, node]) => {
            node.connections.forEach(connectedName => {
                const connectedNode = brainStructure[connectedName];
                ctx.beginPath();
                ctx.moveTo(node.x * canvas.width, node.y * canvas.height);
                ctx.lineTo(connectedNode.x * canvas.width, connectedNode.y * canvas.height);
                ctx.stroke();
            });
        });

    // Draw connections between child nodes
    ctx.strokeStyle = '#202020';
    ctx.lineWidth = 0.5;
    Object.entries(brainStructure)
        .filter(([_, node]) => !node.is_parent)
        .forEach(([nodeName, node]) => {
            node.connections
                .filter(conn => !brainStructure[conn].is_parent)
                .forEach(connectedName => {
                    const connectedNode = brainStructure[connectedName];
                    ctx.beginPath();
                    ctx.moveTo(node.x * canvas.width, node.y * canvas.height);
                    ctx.lineTo(connectedNode.x * canvas.width, connectedNode.y * canvas.height);
                    ctx.stroke();
                });
        });

    // Draw all nodes
    Object.entries(brainStructure).forEach(([nodeName, node]) => {
        const isActive = activeNodes.has(nodeName);
        const isParent = node.is_parent;
        const intensity = nodeActivationLevels.get(nodeName) || 0;
        
        // Draw glow for active nodes with intensity-based glow
        if (isActive) {
            ctx.shadowBlur = glowSize * intensity;
            ctx.shadowColor = isParent ? parentColor : childColor;
        }

        // Draw node with intensity-based color interpolation
        if (isActive) {
            const baseColor = isParent ? activeParentColor : activeChildColor;
            const dimColor = isParent ? parentColor : childColor;
            ctx.fillStyle = interpolateColor(dimColor, baseColor, intensity);
        } else {
            ctx.fillStyle = isParent ? parentColor : childColor;
        }
        
        const radius = isParent ? parentNodeRadius : childNodeRadius;
        ctx.beginPath();
        ctx.arc(node.x * canvas.width, node.y * canvas.height, radius, 0, Math.PI * 2);
        ctx.fill();

        // Reset shadow
        ctx.shadowBlur = 0;

        // Draw labels and functions
        if (isParent) {
            // Draw region name when hovered
            if (hoveredNode === nodeName) {
                ctx.fillStyle = isActive ? '#ffffff' : labelColor;
                ctx.font = 'bold 14px JetBrains Mono';
                ctx.textAlign = 'center';
                const labelY = node.y * canvas.height + parentNodeRadius + 20;
                ctx.fillText(nodeName, node.x * canvas.width, labelY);
                
                // Add subtle glow to hovered node
                ctx.strokeStyle = labelColor;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            
            // Store active child nodes for function label display
            if (isActive && regions[nodeName]?.functions) {
                const region = nodeName;
                const childNodes = Object.entries(brainStructure)
                    .filter(([name, n]) => !n.is_parent && n.region === region && activeNodes.has(name));
                
                // Display functions near active child nodes
                if (childNodes.length > 0) {
                    const functions = regions[region].functions;
                    ctx.font = '11px JetBrains Mono';
                    
                    // Distribute functions among active child nodes
                    childNodes.forEach(([childName, childNode], index) => {
                        const functionIndex = index % functions.length;
                        const func = functions[functionIndex];
                        const childIntensity = nodeActivationLevels.get(childName) || 0;
                        
                        if (childIntensity > 0) {
                            ctx.fillStyle = `rgba(0, 240, 255, ${childIntensity})`;
                            ctx.textAlign = 'center';
                            
                            // Calculate stable position based on node's location
                            const angle = (functionIndex / functions.length) * Math.PI * 2;
                            const distance = 20; // Fixed distance from node
                            const offsetX = Math.cos(angle) * distance;
                            const offsetY = Math.sin(angle) * distance;
                            
                            // Position label near the child node
                            const x = childNode.x * canvas.width + offsetX;
                            const y = childNode.y * canvas.height + offsetY;
                            
                            // Add glow effect to text
                            ctx.shadowColor = 'rgba(0, 240, 255, 0.3)';
                            ctx.shadowBlur = 2;
                            ctx.fillText(func, x, y);
                            ctx.shadowBlur = 0;
                        }
                    });
                }
            }
        }
    });

    requestAnimationFrame(draw);
}

// Start the visualization
fetchBrainStructure();