import random

class Brain:
    def __init__(self):
        # Define actions and their associated brain regions
        self.actions = {
            'Walking': ['Cerebellum', 'Frontal Lobe', 'Parietal Lobe'],
            'Reading': ['Occipital Lobe', 'Temporal Lobe', 'Frontal Lobe'],
            'Speaking': ['Frontal Lobe', 'Temporal Lobe'],
            'Listening': ['Temporal Lobe'],
            'Problem Solving': ['Frontal Lobe', 'Parietal Lobe'],
            'Memory Recall': ['Temporal Lobe', 'Frontal Lobe'],
            'Balance': ['Cerebellum', 'Brain Stem'],
            'Visual Focus': ['Occipital Lobe', 'Parietal Lobe']
        }

        # Define major brain regions with their centers and child node counts
        self.regions = {
            'Frontal Lobe': {
                'center': {'x': 0.3, 'y': 0.3},
                'radius': 0.15,
                'connections': ['Parietal Lobe', 'Temporal Lobe'],
                'child_count': 14,
                'bounds': {'minX': 0.2, 'maxX': 0.4, 'minY': 0.15, 'maxY': 0.45},
                'description': 'Executive function, decision-making, personality, and motor control',
                'functions': ['planning', 'motivation', 'judgment', 'impulse control', 'motor skills']
            },
            'Parietal Lobe': {
                'center': {'x': 0.55, 'y': 0.3},
                'radius': 0.12,
                'connections': ['Frontal Lobe', 'Temporal Lobe', 'Occipital Lobe'],
                'child_count': 10,
                'bounds': {'minX': 0.45, 'maxX': 0.65, 'minY': 0.2, 'maxY': 0.4},
                'description': 'Sensory processing, spatial awareness, and navigation',
                'functions': ['touch', 'spatial awareness', 'body position', 'pain perception', 'temperature']
            },
            'Temporal Lobe': {
                'center': {'x': 0.45, 'y': 0.5},
                'radius': 0.12,
                'connections': ['Frontal Lobe', 'Parietal Lobe', 'Occipital Lobe', 'Cerebellum'],
                'child_count': 12,
                'bounds': {'minX': 0.35, 'maxX': 0.55, 'minY': 0.4, 'maxY': 0.6},
                'description': 'Memory, hearing, language comprehension, and emotion',
                'functions': ['memory', 'hearing', 'language', 'emotion', 'face recognition']
            },
            'Occipital Lobe': {
                'center': {'x': 0.8, 'y': 0.45},
                'radius': 0.1,
                'connections': ['Parietal Lobe', 'Temporal Lobe', 'Cerebellum'],
                'child_count': 6,
                'bounds': {'minX': 0.7, 'maxX': 0.9, 'minY': 0.35, 'maxY': 0.55},
                'description': 'Visual processing, pattern recognition, and color perception',
                'functions': ['vision', 'color', 'motion', 'depth', 'pattern recognition']
            },
            'Cerebellum': {
                'center': {'x': 0.6, 'y': 0.75},
                'radius': 0.1,
                'connections': ['Temporal Lobe', 'Occipital Lobe', 'Brain Stem'],
                'child_count': 8,
                'bounds': {'minX': 0.45, 'maxX': 0.75, 'minY': 0.7, 'maxY': 0.85},
                'description': 'Balance, coordination, and fine motor control',
                'functions': ['balance', 'coordination', 'posture', 'timing', 'precision']
            },
            'Brain Stem': {
                'center': {'x': 0.55, 'y': 0.9},
                'radius': 0.08,
                'connections': ['Cerebellum'],
                'child_count': 4,
                'bounds': {'minX': 0.45, 'maxX': 0.65, 'minY': 0.85, 'maxY': 1.0},
                'description': 'Basic life functions: breathing, heart rate, and consciousness',
                'functions': ['breathing', 'heart rate', 'blood pressure', 'arousal', 'sleep']
            }
        }
        
        # Generate child nodes for each region
        self.nodes = {}
        for region_name, region in self.regions.items():
            # Add the parent node (region center)
            self.nodes[region_name] = {
                'x': region['center']['x'],
                'y': region['center']['y'],
                'connections': region['connections'],
                'is_parent': True,
                'region': region_name
            }
            
            # Generate child nodes within the region's bounds
            child_nodes = []
            for i in range(region['child_count']):
                bounds = region['bounds']
                child_x = random.uniform(bounds['minX'], bounds['maxX'])
                child_y = random.uniform(bounds['minY'], bounds['maxY'])
                
                # Check if point is inside brain outline
                def is_point_in_brain(x, y):
                    # Brain hemisphere boundary (approximate)
                    if y < 0.15 or y > 1.0:  # Above or below brain bounds
                        return False
                        
                    # Left hemisphere curve
                    if x < 0.5:
                        # Define the left curve boundary
                        curve_y = 0.15 + (0.7 * (x - 0.2) ** 2)  # Parabolic curve
                        if y < curve_y:
                            return False
                            
                    # Right hemisphere curve
                    if x > 0.5:
                        if x > 0.9:  # Past the back of the brain
                            return False
                        # Occipital curve
                        if y < 0.2 + (0.5 * (x - 0.5) ** 2):
                            return False
                            
                    # Temporal lobe cutout
                    if 0.3 < x < 0.7 and y > 0.6:
                        # Allow points in cerebellum area
                        if not (0.45 < x < 0.75 and 0.7 < y < 0.85):
                            if y > 0.6 + 0.3 * abs(x - 0.5):
                                return False
                                
                    return True

                # Try to find a valid position within brain outline
                attempts = 0
                max_attempts = 50
                while attempts < max_attempts:
                    if is_point_in_brain(child_x, child_y):
                        break
                        
                    # Try a new random position within the region bounds
                    child_x = random.uniform(bounds['minX'], bounds['maxX'])
                    child_y = random.uniform(bounds['minY'], bounds['maxY'])
                    attempts += 1
                
                # If still outside after attempts, adjust towards center
                if not is_point_in_brain(child_x, child_y):
                    dx = child_x - region['center']['x']
                    dy = child_y - region['center']['y']
                    dist = (dx * dx + dy * dy) ** 0.5
                    scale = region['radius'] / dist
                    child_x = region['center']['x'] + dx * scale
                    child_y = region['center']['y'] + dy * scale
                
                node_id = f"{region_name}_child_{i}"
                child_nodes.append(node_id)
                self.nodes[node_id] = {
                    'x': child_x,
                    'y': child_y,
                    'connections': [],  # Will be populated after all nodes are created
                    'is_parent': False,
                    'region': region_name
                }
            
            # Connect child nodes to each other within the same region
            for i, node_id in enumerate(child_nodes):
                # Connect to some nearby nodes
                possible_connections = child_nodes[:]
                possible_connections.remove(node_id)
                connection_count = min(3, len(possible_connections))
                connections = random.sample(possible_connections, connection_count)
                self.nodes[node_id]['connections'] = connections + [region_name]  # Also connect to parent
        
    def get_structure(self):
        return {
            'regions': self.regions,
            'nodes': self.nodes
        }
        
    def get_actions(self):
        return {
            'actions': self.actions
        }