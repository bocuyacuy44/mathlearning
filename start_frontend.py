#!/usr/bin/env python3
"""
Script untuk menjalankan frontend React
"""

import os
import subprocess
import sys
from pathlib import Path

def main():
    # Change to root directory (where package.json is)
    root_dir = Path(__file__).parent
    os.chdir(root_dir)
    
    print("🚀 Starting Math Training Frontend...")
    print(f"📁 Working directory: {root_dir}")
    print("🌐 Frontend will be available at: http://localhost:5173")
    print("\n" + "="*50)
    
    # Check if yarn is available
    try:
        result = subprocess.run(['yarn', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            package_manager = 'yarn'
            print(f"📦 Using Yarn version: {result.stdout.strip()}")
        else:
            package_manager = 'npm'
    except FileNotFoundError:
        package_manager = 'npm'
        print("📦 Using NPM (Yarn not found)")
    
    try:
        # Install dependencies if node_modules doesn't exist
        if not (root_dir / 'node_modules').exists():
            print("📥 Installing dependencies...")
            subprocess.run([package_manager, 'install'], check=True)
        
        # Run dev server
        if package_manager == 'yarn':
            cmd = ['yarn', 'dev']
        else:
            cmd = ['npm', 'run', 'dev']
        
        subprocess.run(cmd)
    except KeyboardInterrupt:
        print("\n👋 Frontend stopped by user")
    except Exception as e:
        print(f"\n❌ Error starting frontend: {e}")

if __name__ == "__main__":
    main()