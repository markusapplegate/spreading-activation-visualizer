# Spreading Activation: Neural Network Visualization

An interactive visualization of brain network activation patterns that demonstrates how different activities engage various regions of the brain. Designed with a clean, high-contrast aesthetic, this application combines neuroscientific accuracy with an engaging, minimalist interface.

## Overview

This Flask-based web application provides a real-time visualization of neural activation patterns in the human brain. It showcases how different activities (like walking, reading, or problem-solving) trigger and spread activation across interconnected brain regions. The visualization employs a high-contrast color scheme with cyan activation highlights to emphasize activity flows and improve readability.

## Features

### Brain Visualization
- Anatomically-informed representation of six major brain regions
- Dynamic neural network with parent and child nodes
- Interactive region highlighting with detailed information display
- Subtle glow effects and animations designed for clarity and educational focus

### Activity Simulation
- Eight pre-defined activities (Walking, Reading, Speaking, etc.)
- Real-time spreading activation patterns
- Visual representation of neural activity intensity
- Region-specific activation based on activity type

### User Interface
- High-contrast color scheme (neon green, cyan)
- Clean, modern monospace typography using JetBrains Mono
- Minimal, informative overlay panels
- Real-time activity level monitoring

### Educational Component
- Detailed descriptions of brain regions
- Region-specific function listings
- Neural activity percentage display
- Interactive region exploration

## Technical Stack

- **Backend**: Flask (Python)
- **Frontend**: Vanilla JavaScript with Canvas API
- **Styling**: CSS with custom properties for theming
- **Typography**: JetBrains Mono font family

## Quick Start

1. **Setup Environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: .\venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Run the Application**
   ```bash
   python app.py
   ```

3. **Access the Interface**
   - Open a browser and navigate to `http://localhost:5000`
   - Select activities from the action panel to see neural activation
   - Hover over regions to view descriptions and functions
   - Monitor activity levels in real-time

## Brain Regions & Functions

The application models six major brain regions, each with specific functions:

### Frontal Lobe
- Executive function & decision-making
- Planning & motivation
- Judgment & impulse control
- Motor skills
- Personality expression

### Parietal Lobe
- Sensory processing
- Spatial awareness
- Body position sensing
- Pain perception
- Temperature detection

### Temporal Lobe
- Memory formation & recall
- Hearing & language comprehension
- Emotional processing
- Face recognition
- Auditory processing

### Occipital Lobe
- Visual processing
- Color perception
- Motion detection
- Depth perception
- Pattern recognition

### Cerebellum
- Balance & coordination
- Posture maintenance
- Movement timing
- Motor precision
- Physical coordination

### Brain Stem
- Basic life functions
- Breathing regulation
- Heart rate control
- Blood pressure management
- Sleep/wake cycles

## Available Activities

The application simulates neural activation patterns for various activities:

- Walking
- Reading
- Speaking
- Listening
- Problem Solving
- Memory Recall
- Balance
- Visual Focus

Each activity triggers specific brain regions based on their functional involvement in the task.
- **Custom digital texture effect** for visual depth (non-branded)
- **Dynamic node generation** within anatomical constraints
- **Responsive design** for various screen sizes

### Backend
- **Flask** server for API endpoints
- **Python** for brain structure modeling
- **Efficient data structures** for real-time updates
- **Anatomically accurate** region mapping

### Key Components
- `app.py`: Flask server and API endpoints
- `brain.py`: Brain structure and node generation
- `main.js`: Visualization and interaction logic
   - `styles.css`: Stylized visual design and color system

## Usage Tips

1. **Exploration**: Hover over different regions to see their functions
2. **Activation**: Click any region to initiate neural activation
3. **Observation**: Watch how activation spreads through connected regions
4. **Learning**: Read function labels that appear near active nodes

## Technical Requirements

- Python 3.7+
- Modern web browser with Canvas support
- Flask web framework
- JetBrains Mono font (auto-loaded from Google Fonts)

## Contributing

Contributions are welcome! Some areas for potential enhancement:
- Additional visualization modes
- More detailed neural pathways
- Enhanced interaction patterns
- Educational content expansion

## License

MIT License - Feel free to use and modify while maintaining attribution.

## Design Philosophy

This project embodies the principle of "minimum code, maximum value" by:
- Using simple technologies effectively
- Maintaining clean, readable code
- Focusing on user experience
- Balancing educational value with visual appeal
- Combining scientific accuracy with engaging aesthetics

## Acknowledgments

- Neuroscience research for anatomical accuracy
- Community work and visual design research for the project's visual direction
- JetBrains for the excellent mono font
- Flask community for the robust framework

---

Created by Markus Applegate