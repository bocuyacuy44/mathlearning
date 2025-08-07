#!/usr/bin/env python3
"""
Fix bcrypt compatibility issue
"""

import subprocess
import sys

def fix_bcrypt():
    print("🔧 Fixing bcrypt compatibility issue...")
    
    try:
        # Uninstall current bcrypt
        print("📦 Uninstalling current bcrypt...")
        subprocess.run([sys.executable, '-m', 'pip', 'uninstall', 'bcrypt', '-y'], 
                      cwd='backend', check=True, capture_output=True)
        
        # Install compatible version
        print("📦 Installing bcrypt 4.1.2...")
        subprocess.run([sys.executable, '-m', 'pip', 'install', 'bcrypt==4.1.2'], 
                      cwd='backend', check=True, capture_output=True)
        
        print("✅ bcrypt fixed successfully!")
        return True
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Error fixing bcrypt: {e}")
        return False

if __name__ == "__main__":
    fix_bcrypt()