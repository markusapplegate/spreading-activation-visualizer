from flask import Flask, render_template, jsonify, send_from_directory
from brain import Brain
import os

app = Flask(__name__)
brain = Brain()

# Enable CORS for all routes
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/brain-structure')
def get_brain_structure():
    return jsonify(brain.get_structure())

@app.route('/api/actions')
def get_actions():
    return jsonify(brain.get_actions())

# Explicitly serve static files
@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory('static', filename)

if __name__ == '__main__':
    app.run(debug=True)