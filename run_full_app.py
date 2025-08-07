#!/usr/bin/env python3
"""
Script untuk menjalankan backend dan frontend sekaligus
Menggunakan multiprocessing untuk menjalankan keduanya bersamaan
"""

import multiprocessing
import time
import subprocess
import sys
import os
from pathlib import Path

def run_backend():
    """Run backend server"""
    backend_dir = Path(__file__).parent / 'backend'
    os.chdir(backend_dir)
    
    print("🔧 Starting Backend...")
    
    # Use current Python executable
    cmd = [
        sys.executable, '-m', 'uvicorn', 
        'main:app', 
        '--host', '0.0.0.0', 
        '--port', '8001', 
        '--reload'
    ]
    
    try:
        subprocess.run(cmd)
    except Exception as e:
        print(f"❌ Backend error: {e}")

def run_frontend():
    """Run frontend server"""
    root_dir = Path(__file__).parent
    os.chdir(root_dir)
    
    # Give backend more time to start
    time.sleep(5)
    print("🎨 Starting Frontend...")
    
    # Try multiple ways to start frontend on Windows
    npm_commands = [
        ['npm.cmd', 'run', 'dev'],
        ['npm', 'run', 'dev'],
        ['yarn.cmd', 'dev'],
        ['yarn', 'dev'],
        ['npx.cmd', 'vite'],
        ['npx', 'vite']
    ]
    
    # Install dependencies if needed
    if not (root_dir / 'node_modules').exists():
        print("📥 Installing frontend dependencies...")
        for install_cmd in [['npm.cmd', 'install'], ['npm', 'install']]:
            try:
                subprocess.run(install_cmd, check=True, timeout=300)
                print("✅ Dependencies installed")
                break
            except (FileNotFoundError, subprocess.CalledProcessError, subprocess.TimeoutExpired):
                continue
    
    # Try to start frontend
    for cmd in npm_commands:
        try:
            print(f"🔄 Trying command: {' '.join(cmd)}")
            subprocess.run(cmd, check=False)
            break
        except FileNotFoundError:
            print(f"❌ Command not found: {cmd[0]}")
            continue
        except Exception as e:
            print(f"❌ Error with {cmd[0]}: {e}")
            continue
    
    print("❌ Could not start frontend automatically")

def main():
    print("🚀 Math Training App - Full Stack Launcher")
    print("=" * 60)
    print("🔧 Backend: http://localhost:8001")
    print("🎨 Frontend: http://localhost:5173")
    print("📖 API Docs: http://localhost:8001/docs")
    print("=" * 60)
    print("\nPress Ctrl+C to stop both servers\n")
    
    try:
        # Create processes
        backend_process = multiprocessing.Process(target=run_backend)
        frontend_process = multiprocessing.Process(target=run_frontend)
        
        # Start processes
        backend_process.start()
        frontend_process.start()
        
        # Wait for processes
        backend_process.join()
        frontend_process.join()
        
    except KeyboardInterrupt:
        print("\n🛑 Stopping servers...")
        
        # Terminate processes
        if backend_process.is_alive():
            backend_process.terminate()
        if frontend_process.is_alive():
            frontend_process.terminate()
        
        print("👋 All servers stopped")

if __name__ == "__main__":
    main()