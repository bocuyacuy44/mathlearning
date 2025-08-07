#!/usr/bin/env python3
"""
Script untuk menjalankan backend FastAPI
"""

import os
import sys
import subprocess
from pathlib import Path

def main():
    # Change to backend directory
    backend_dir = Path(__file__).parent / 'backend'
    os.chdir(backend_dir)
    
    print("🚀 Starting Math Training Backend...")
    print(f"📁 Working directory: {backend_dir}")
    print("🌐 API will be available at: http://localhost:8001")
    print("📖 API Documentation: http://localhost:8001/docs")
    print("\n" + "="*50)
    
    # Check if virtual environment exists
    venv_path = backend_dir / 'venv'
    if venv_path.exists():
        if sys.platform == "win32":
            python_exec = str(venv_path / 'Scripts' / 'python.exe')
        else:
            python_exec = str(venv_path / 'bin' / 'python')
        print(f"🐍 Using Python from virtual environment: {python_exec}")
    else:
        python_exec = sys.executable
        print(f"🐍 Using system Python: {python_exec}")
    
    try:
        # Run uvicorn with auto-reload
        cmd = [
            python_exec, '-m', 'uvicorn', 
            'main:app', 
            '--host', '0.0.0.0', 
            '--port', '8001', 
            '--reload'
        ]
        subprocess.run(cmd)
    except KeyboardInterrupt:
        print("\n👋 Backend stopped by user")
    except Exception as e:
        print(f"\n❌ Error starting backend: {e}")

if __name__ == "__main__":
    main()